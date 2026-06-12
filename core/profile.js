/**
 * ORIGIN PROFILE — the person hub in the ORIGIN-LORE vault.
 *
 * One note per person: birth data, the engine-computed blueprint, a link
 * to their Book of Origin, threads into the lore graph, and a Bonds
 * section of computed Void Bonds with everyone else in people/.
 *
 * Profiles are computed, never copied from legacy cards — the engine is
 * the source of truth. Frontmatter stores enough (date, time, anchor
 * city, tz) to recompute coordinates and re-weave bonds at any time.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot, parseFrontmatter } from './vault.js';
import { geocodeCity } from './geocode.js';
import { cosmicCoordinate } from './coordinate.js';
import { readingFromCoordinate, readingFromPair } from './reading.js';
import { weaveBookOfOrigin } from './weave.js';
import { renderOdyssey } from '../api/interpret.js';

const peopleDir = () => path.join(writeRoot(), 'people');
const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');
const spineLink = (spine) => `[[${spine.gate} ${sanitize(spine.hexagram.name)}]]`;

/** Normalize "January 1, 2000" or "2000-01-01" to an ISO date. */
export function normalizeDate(input) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) return input;
    const d = new Date(`${input} UTC`);
    return Number.isNaN(+d) ? null : d.toISOString().slice(0, 10);
}

/**
 * Decide which place string the ephemeris should use. The true birthplace
 * is for display; if it doesn't geocode, fall back to a nearby anchor city.
 */
function resolveAnchor(city, near) {
    if (city && geocodeCity(city)) return { anchor: city, anchored: false };
    if (near && geocodeCity(near)) return { anchor: near, anchored: true };
    return { anchor: city, anchored: false };
}

function blueprint(coord) {
    const hd = coord.humanDesign;
    const t = coord.tzolkin;
    const b = coord.bodies;
    const big3 = ['sun', 'moon', 'ascendant']
        .map(k => b[k]?.sign ? `${k === 'ascendant' ? 'Rising' : k[0].toUpperCase() + k.slice(1)} ${b[k].sign}` : null)
        .filter(Boolean).join(' · ');
    return [
        `| field | value |`,
        `| --- | --- |`,
        `| Type | [[${hd.type}]] |`,
        `| Authority | [[${hd.authority}]] |`,
        `| Profile | [[Profile ${String(hd.profile?.numbers || '').replace('/', '-')}]] — ${hd.profile?.name || ''} |`,
        `| Cholq'ij | ${t.tone} [[${t.nawal}]] · kin ${t.kin} |`,
        `| Astrology | ${big3} |`,
        `| Sun gate | ${spineLink(b.sun.spine)} |`,
    ].join('\n');
}

function threads(coord, reading) {
    const t = coord.tzolkin;
    const lines = [];
    lines.push(`- Center: [[${t.nawal}]] · [[Tone ${t.tone}]]`);
    lines.push(`- Cross: north [[${t.cross.north.nawal}]] · west [[${t.cross.west.nawal}]] · east [[${t.cross.east.nawal}]] · south [[${t.cross.south.nawal}]]`);
    for (const body of ['sun', 'moon', 'ascendant']) {
        const bd = coord.bodies?.[body];
        if (!bd?.spine) continue;
        const label = body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1);
        lines.push(`- ${label}: ${spineLink(bd.spine)} in [[${bd.sign}]]`);
    }
    for (const ch of coord.humanDesign.channels || []) {
        lines.push(`- Channel: [[Channel ${ch.gates.join('-')} ${sanitize(ch.name)}]]`);
    }
    for (const f of reading.findings) {
        if (f.kind === 'resonance' && f.axis === 'element') lines.push(`- Resonance: [[${f.value}]] (${f.claims.length} independent)`);
        if (f.kind === 'dissonance' && f.axis === 'element') lines.push(`- Tension: [[${f.poles[0]}]] against [[${f.poles[1]}]]`);
    }
    return lines.join('\n');
}

/** Read every other person note and recompute their coordinate for bonding. */
function existingPeople(excludeName) {
    if (!fs.existsSync(peopleDir())) return [];
    const out = [];
    for (const file of fs.readdirSync(peopleDir())) {
        if (!file.endsWith('.md')) continue;
        const f = parseFrontmatter(fs.readFileSync(path.join(peopleDir(), file), 'utf-8'));
        if (f.type !== 'person' || !f.date || f.person === excludeName) continue;
        out.push({
            name: f.person,
            coord: cosmicCoordinate(f.date, f.time, f['anchor-city'], Number(f['anchor-tz'])),
        });
    }
    return out;
}

function bondsSection(name, coord) {
    const others = existingPeople(name);
    if (!others.length) return '_No other profiles yet — bonds appear as the circle grows._';
    const rows = others.map(({ name: otherName, coord: otherCoord }) => {
        const pair = readingFromPair(coord, otherCoord);
        const s = pair.synastry;
        const em = s.channels.filter(c => c.kind === 'electromagnetic').length;
        const shared = s.sharedGates.length;
        return `- [[${sanitize(otherName)}]] — ${s.tzolkin.resonance.quality} kin bond · ${em} electromagnetic channel${em === 1 ? '' : 's'} · ${shared} shared gate${shared === 1 ? '' : 's'}`;
    });
    return rows.join('\n');
}

/**
 * Weave a person's ORIGIN PROFILE (and their Book of Origin) into the vault.
 * Returns { profile, book } file paths.
 */
export function weaveProfile({ name, title, date, time, city, near, timezone, systems, extras = {} }) {
    const isoDate = normalizeDate(date) || date;
    const { anchor, anchored } = resolveAnchor(city, near);
    const coord = cosmicCoordinate(isoDate, time, anchor, timezone);
    const reading = readingFromCoordinate(coord, { systems });

    // Weave the Book of Origin first so the profile can link to it.
    const narrative = renderOdyssey(coord, reading, extras);
    const bookPath = weaveBookOfOrigin({ name, narrative, coordinate: coord, reading });

    const t = coord.tzolkin;
    const place = coord.moment?.place;
    const nRes = reading.findings.filter(f => f.kind === 'resonance').length;
    const nDis = reading.findings.filter(f => f.kind === 'dissonance').length;

    const frontmatter = [
        '---',
        'type: person',
        `person: ${name}`,
        title ? `title: ${title}` : null,
        `date: ${isoDate}`,
        `time: ${time || ''}`,
        `birthplace: ${city || 'unknown'}`,
        `anchor-city: ${anchor || ''}`,
        `anchor-tz: ${place?.offsetHours ?? timezone ?? 0}`,
        anchored ? `coordinates-anchored-to: ${anchor}` : null,
        `kin: ${t.kin}`,
        `tone: ${t.tone}`,
        `nawal: ${t.nawal}`,
        `hd-type: ${coord.humanDesign.type}`,
        `authority: ${coord.humanDesign.authority}`,
        `sun-gate: ${coord.bodies?.sun?.spine?.gate}`,
        `systems: ${(reading.systems || []).join(', ')}`,
        `resonances: ${nRes}`,
        `dissonances: ${nDis}`,
        `woven: ${new Date().toISOString().slice(0, 10)}`,
        '---',
    ].filter(Boolean).join('\n');

    const anchorNote = anchored
        ? `\n> [!note] Coordinates anchored to ${anchor} — ${city} is not in the offline gazetteer, so the ascendant is approximate (same timezone).\n`
        : '';

    const note = `${frontmatter}
# ${name}${title ? ` — *${title}*` : ''}
${anchorNote}
**Born** ${isoDate}${time ? ` at ${time}` : ''} · ${city || 'unknown'}

## Blueprint

${blueprint(coord)}

## Book of Origin

[[${sanitize(name)} — Book of Origin|Read the full Book of Origin]]

## Threads

${threads(coord, reading)}

## Bonds

${bondsSection(name, coord)}
`;

    fs.mkdirSync(peopleDir(), { recursive: true });
    const profilePath = path.join(peopleDir(), `${sanitize(name)}.md`);
    fs.writeFileSync(profilePath, note);
    return { profile: profilePath, book: bookPath };
}

/** Every ORIGIN PROFILE in the vault, with parsed bonds — for the UI. */
export function listPeople() {
    if (!fs.existsSync(peopleDir())) return [];
    const out = [];
    for (const file of fs.readdirSync(peopleDir())) {
        if (!file.endsWith('.md')) continue;
        const text = fs.readFileSync(path.join(peopleDir(), file), 'utf-8');
        const f = parseFrontmatter(text);
        if (f.type !== 'person') continue;
        const bonds = [...text.matchAll(/^- \[\[([^\]]+)\]\] — (.+)$/gm)]
            .map(m => ({ with: m[1], summary: m[2] }));
        out.push({
            name: f.person,
            title: f.title || null,
            date: f.date,
            time: f.time,
            birthplace: f.birthplace,
            anchored: f['coordinates-anchored-to'] || null,
            kin: Number(f.kin),
            tone: Number(f.tone),
            nawal: f.nawal,
            hdType: f['hd-type'],
            authority: f.authority,
            sunGate: Number(f['sun-gate']),
            systems: f.systems ? f.systems.split(',').map(s => s.trim()).filter(Boolean) : [],
            resonances: Number(f.resonances),
            dissonances: Number(f.dissonances),
            bonds,
        });
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Rebuild the Bonds section of every existing profile — call after adding
 * someone so the relational map stays symmetric.
 */
export function reweaveAllBonds() {
    if (!fs.existsSync(peopleDir())) return 0;
    const people = existingPeople(null);
    let updated = 0;
    for (const file of fs.readdirSync(peopleDir())) {
        if (!file.endsWith('.md')) continue;
        const full = path.join(peopleDir(), file);
        const text = fs.readFileSync(full, 'utf-8');
        const f = parseFrontmatter(text);
        if (f.type !== 'person') continue;
        const self = people.find(p => p.name === f.person);
        if (!self) continue;
        const rebuilt = bondsSection(f.person, self.coord);
        const next = text.replace(/## Bonds\n\n[\s\S]*$/, `## Bonds\n\n${rebuilt}\n`);
        if (next !== text) { fs.writeFileSync(full, next); updated++; }
    }
    return updated;
}
