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
import { weaveBookOfOrigin, extractAuthoredNarrative } from './weave.js';
import { renderOdyssey, renderRelationsChapter } from '../api/interpret.js';
import { ATTESTED_QUESTIONS } from './language/attested.js';
import { originName, nameFields } from './person-name.js';
import { mintName, authorBook, resolveOracleProvider } from './language/oracle.js';
import { bookChapters, skeletonNarrative, authoredNarrative } from './language/book.js';
import { bondMemory } from './language/bond.js';
import { mythicMirrors } from './language/mythology.js';
import { relationProfile } from '../api/relation-lore.js';

// Read an existing book note's fenced authored narrative back as cloth (B2):
// a reweave keeps oracle-authored prose verbatim and never re-authors.
function readBookAuthored(bookFile) {
    try {
        const text = fs.readFileSync(bookFile, 'utf-8');
        const narrative = extractAuthoredNarrative(text);
        if (!narrative) return null;
        const f = parseFrontmatter(text);
        if (f['authored-by'] !== 'oracle') return null;   // only oracle prose is cloth; skeletons refresh
        return { narrative, authoredBy: 'oracle', model: f['authored-model'] || null };
    } catch { return null; }
}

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
    const v = coord.vedic;
    const d = coord.dasha;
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
        v?.lagna ? `| Lagna | ${v.lagna.rashi.english} (${v.lagna.rashi.name}) |` : null,
        v?.birthNakshatra ? `| Nakshatra | [[${v.birthNakshatra.name}]] pada ${v.birthNakshatra.pada} |` : null,
        d?.current?.mahadasha ? `| Dasha | ${d.current.mahadasha.lord} Mahadasha (${d.current.antardasha?.lord} Antardasha) |` : null,
        coord.moonPhase ? `| Moon phase | ${coord.moonPhase.glyph} [[${coord.moonPhase.name}]] — ${coord.moonPhase.archetype} |` : null,
        `| Sun gate | ${spineLink(b.sun.spine)} |`,
    ].filter(Boolean).join('\n');
}

function threads(coord, reading) {
    const t = coord.tzolkin;
    const v = coord.vedic;
    const lines = [];
    lines.push(`- Center: [[${t.nawal}]] · [[Tone ${t.tone}]]`);
    lines.push(`- Cross: north [[${t.cross.north.nawal}]] · west [[${t.cross.west.nawal}]] · east [[${t.cross.east.nawal}]] · south [[${t.cross.south.nawal}]]`);
    for (const body of ['sun', 'moon', 'ascendant']) {
        const bd = coord.bodies?.[body];
        if (!bd?.spine) continue;
        const label = body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1);
        lines.push(`- ${label}: ${spineLink(bd.spine)} in [[${bd.sign}]]`);
    }
    // Sidereal Lagna — the Vedic self-marker.
    if (v?.lagna) {
        lines.push(`- Lagna: [[${v.lagna.rashi.english}]] · [[${v.lagna.nakshatra.name}]] pada ${v.lagna.nakshatra.pada}`);
    }
    // Key graha placements in sidereal — nakshatra + dignity.
    if (v?.grahas) {
        for (const key of ['jupiter', 'saturn', 'venus', 'mars']) {
            const g = v.grahas[key];
            if (!g) continue;
            const name = key[0].toUpperCase() + key.slice(1);
            const dignity = g.dignity ? ` (${g.dignity})` : '';
            const vg = g.vargottama ? ' · vargottama' : '';
            lines.push(`- ${name} (Jyotish): [[${g.rashi.english}]] · [[${g.nakshatra.name}]] p${g.nakshatra.pada} · D9 [[${g.navamsa.english}]]${dignity}${vg}`);
        }
    }
    if (coord.moonPhase) {
        lines.push(`- Moon phase: ${coord.moonPhase.glyph} [[${coord.moonPhase.name}]] (${coord.moonPhase.hemisphere} · ${coord.moonPhase.illumination}% lit) — ${coord.moonPhase.archetype}`);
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

/** The relation vocabulary. Relations are always relative to Self (the keeper). */
export const RELATIONS = ['Self', 'Father', 'Mother', 'Sister', 'Brother', 'Lover', 'Friend', 'Colleague'];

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
            relation: f.relation || null,
            coord: cosmicCoordinate(f.date, f.time, f['anchor-city'], Number(f['anchor-tz'])),
        });
    }
    return out;
}

/**
 * The Void Bond mechanics between two coordinates — storage-agnostic, so both
 * the markdown vault and the Postgres store compute bonds the same way.
 */
export function pairBond(coord, otherCoord) {
    const s = readingFromPair(coord, otherCoord).synastry;
    return {
        quality: s.tzolkin.resonance.quality,
        em: s.channels.filter(c => c.kind === 'electromagnetic').length,
        shared: s.sharedGates.length,
        lunar: s.lunarPhase,
    };
}

/** Bond mechanics between one coordinate and everyone else in the vault. */
function bondRows(name, coord) {
    return existingPeople(name).map(({ name: otherName, relation, coord: otherCoord }) => ({
        name: otherName,
        relation,
        ...pairBond(coord, otherCoord),
    }));
}

/**
 * One relationship chapter (PLAN-THE-BINDING B3): the bond as prose — its
 * frame, its strongest accord and tension in the tongue's own voice, the
 * governor that presides over the two, the lunation between the births, the
 * lived days the keeper spent beside them, and the old story it rhymes with.
 * Assembled from readingFromPair + bondMemory + the mirror layer; no new
 * detection. Deterministic; refreshed every weave, so the circle chapter is
 * always current. ponytail: skeleton-voiced — the relation frame already
 * varies the register; oracle-authoring per bond is a later polish.
 */
function bondChapterMarkdown(selfName, coord, other) {
    const pair = readingFromPair(coord, other.coord, other.relation || null, { narrate: true });
    const prof = relationProfile(other.relation || null);
    const parts = [];
    if (prof?.frame) parts.push(prof.frame);
    const resoLine = pair.top?.resonance?.narration?.line;
    const dissLine = pair.top?.dissonance?.narration?.line;
    if (resoLine) parts.push(resoLine + '.');
    if (dissLine) parts.push(dissLine + (pair.top.dissonance.medicine ? ` — ${pair.top.dissonance.medicine}` : '') + '.');
    const gov = pair.lens?.governor;
    if (gov) parts.push(`Between you moves the governor, ${gov.tone} ${gov.nawal}${gov.element ? ` of ${gov.element}` : ''}${gov.gift ? ` — its gift is ${gov.gift}` : ''}.`);
    const lp = pair.synastry?.lunarPhase;
    if (lp) parts.push(`${lp.a.glyph} ${lp.a.name} and ${lp.b.glyph} ${lp.b.name} — ${lp.kind}: ${lp.note}.`);
    // Lived memory is the keeper's own journal only (canon: bond memory reads
    // one vault). Silent when there are no shared days.
    const mem = bondMemory(other.name);
    if (mem.count) parts.push(`You have walked ${mem.count} day${mem.count === 1 ? '' : 's'} beside ${other.name} in your journal${mem.dates[0] ? `, most recently ${mem.dates[0]}` : ''}.`);
    // The mirror, if the bond's findings rhyme with a declared myth.
    const mirror = mythicMirrors(pair)[0];
    if (mirror) parts.push(`In the old stories: “${mirror.passage}” — ${mirror.myth}${mirror.tradition ? `, ${mirror.tradition}` : ''}.`);
    const heading = `## ${other.name}${other.relation ? ` — ${other.relation}` : ''}`;
    return `${heading}\n\n${parts.join(' ')}`;
}

/** Part II of the Book — a chapter for every bond, or '' when the circle is empty. */
function buildRelationsPartII(selfName, coord) {
    const chapters = existingPeople(selfName).map(o => bondChapterMarkdown(selfName, coord, o));
    if (!chapters.length) return '';
    return `# Part II — The Circle\n\n${chapters.join('\n\n')}`;
}

/**
 * Compute a person's full blueprint from birth data — the engine-computed
 * fields the profile stores, with no filesystem side effects. Shared by
 * weaveProfile (markdown) and the Postgres store layer (core/store.js).
 */
export function computeBlueprint({ date, time, city, near, timezone, systems }) {
    const isoDate = normalizeDate(date) || date;
    const { anchor, anchored } = resolveAnchor(city, near);
    const coord = cosmicCoordinate(isoDate, time, anchor, timezone);
    // interpret:true so the Book's chapters (mythSynthesis) are available to weave.
    const reading = readingFromCoordinate(coord, { systems, interpret: true });
    const t = coord.tzolkin;
    const place = coord.moment?.place;
    return {
        isoDate, anchor, anchored, coord, reading,
        fields: {
            kin: t.kin,
            tone: t.tone,
            nawal: t.nawal,
            hd_type: coord.humanDesign.type,
            authority: coord.humanDesign.authority,
            sun_gate: coord.bodies?.sun?.spine?.gate ?? null,
            nakshatra: coord.vedic?.birthNakshatra?.name || null,
            moon_rashi: coord.vedic?.moonRashi?.english || null,
            dasha_lord: coord.dasha?.current?.mahadasha?.lord || null,
            moon_phase: coord.moonPhase?.name || null,
            anchor_tz: place?.offsetHours ?? timezone ?? 0,
            systems: reading.systems || [],
            resonances: reading.findings.filter(f => f.kind === 'resonance').length,
            dissonances: reading.findings.filter(f => f.kind === 'dissonance').length,
        },
    };
}

/** The lunation clause for the profile Bonds list (the book chapter inlines its own). */
const lunationClause = (r) =>
    r.lunar ? ` · ${r.lunar.a.glyph}${r.lunar.b.glyph} ${r.lunar.kind} lunation` : '';

/** The human-readable bond summary — shared by the markdown line and the DB store. */
export const formatBondSummary = (r) =>
    `${r.quality} kin bond · ${r.em} electromagnetic channel${r.em === 1 ? '' : 's'} · ${r.shared} shared gate${r.shared === 1 ? '' : 's'}${lunationClause(r)}`;

const bondLine = (r) =>
    `- [[${sanitize(r.name)}]]${r.relation ? ` (${r.relation})` : ''} — ${formatBondSummary(r)}`;

function bondsSection(name, coord) {
    const rows = bondRows(name, coord);
    if (!rows.length) return '_No other profiles yet — bonds appear as the circle grows._';
    return rows.map(bondLine).join('\n');
}

/**
 * Weave a person's ORIGIN PROFILE (and their Book of Origin) into the vault.
 * Returns { profile, book } file paths.
 */
export async function weaveProfile({ name, title, date, time, city, near, timezone, systems, relation, extras = {} }, { ceremony = false, remint = false } = {}) {
    const { isoDate, anchor, anchored, coord, reading } = computeBlueprint({ date, time, city, near, timezone, systems });
    const rel = RELATIONS.includes(relation) ? relation : null;

    // ── The ORIGIN Name — bestowed once, kept forever ────────────────────────
    // (PLAN-MYTHOGRAPHERS-QUILL, the oracle doctrine.) An existing name is
    // cloth: re-weaving reads it back verbatim, so the oracle is never
    // consulted on a reweave. A fresh weave names by grammar always; the
    // oracle speaks only when the ceremony is explicitly held (a new person
    // woven from the UI, or an explicit re-mint), and its output is validated
    // before it is kept — a failed ceremony falls back to the grammar.
    const profilePath = path.join(peopleDir(), `${sanitize(name)}.md`);
    const oneLine = (s) => String(s || '').replace(/\s*\n\s*/g, ' ').trim();
    let named = null;
    if (!remint && fs.existsSync(profilePath)) {
        const prev = parseFrontmatter(fs.readFileSync(profilePath, 'utf-8'));
        if (prev['origin-name']) {
            named = {
                title: prev['origin-name'],
                epithet: prev['origin-name-epithet'] || '',
                essence: prev['origin-name-essence'] || '',
                namedBy: prev['named-by'] || 'grammar',
                namedOn: prev['named-on'] || '',
                model: prev['named-model'] || null,
            };
        }
    }
    if (!named) {
        // The vow of uniqueness (PLAN-THE-BINDING B1): every title already
        // borne in the circle is forbidden to the mint, and the grammar floor
        // distinguishes itself when its template collides — first by kin,
        // then by the person's own given name (identical charts share a kin).
        const sameTitle = (a, b) => String(a || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() === String(b || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
        const forbidden = [];
        try {
            for (const file of fs.readdirSync(peopleDir())) {
                if (!file.endsWith('.md') || path.join(peopleDir(), file) === profilePath) continue;
                const t = parseFrontmatter(fs.readFileSync(path.join(peopleDir(), file), 'utf-8'))['origin-name'];
                if (t) forbidden.push(t);
            }
        } catch { /* an unreadable circle forbids nothing */ }
        const minted = (ceremony || remint) ? await mintName(nameFields(coord), { forbidden }) : null;
        const grammar = originName(coord);
        if (forbidden.some(t => sameTitle(t, grammar.title))) {
            const kinned = `${grammar.title} OF KIN ${coord?.tzolkin?.kin ?? '?'}`;
            grammar.title = forbidden.some(t => sameTitle(t, kinned))
                ? `${grammar.title}, CALLED ${String(name).toUpperCase()}`
                : kinned;
        }
        named = minted
            ? { title: minted.title, epithet: minted.epithet, essence: minted.essence, namedBy: 'oracle', model: minted.model, namedOn: new Date().toISOString().slice(0, 10) }
            : { title: grammar.title, epithet: grammar.epithet, essence: grammar.essence, namedBy: 'grammar', model: null, namedOn: new Date().toISOString().slice(0, 10) };
    }

    // Weave the Book of Origin first so the profile can link to it. The
    // narrative is the Mythographer's chapters (PLAN-THE-BINDING B2), authored
    // by the oracle at a ceremony and kept as cloth — a reweave reads the
    // authored prose back rather than re-authoring. The relations chapter and
    // the reference sections always refresh, since the circle changes.
    // Part II — the comprehensive circle: a chapter per bond, refreshed every
    // weave so a person's book always shows all their relationships. The old
    // single relations summary is kept as the offline fallback's material.
    const relationsChapter = buildRelationsPartII(name, coord)
        || renderRelationsChapter({ isSelf: rel === 'Self', rows: bondRows(name, coord) });
    const bookFile = path.join(writeRoot(), 'weavings', 'books', `${sanitize(String(name).trim())} — Book of Origin.md`);
    let narrative = '', bookAuthoredBy = 'skeleton', bookModel = null;
    const priorAuthored = (!remint && fs.existsSync(bookFile)) ? readBookAuthored(bookFile) : null;
    if (priorAuthored) {
        narrative = priorAuthored.narrative;
        bookAuthoredBy = priorAuthored.authoredBy;
        bookModel = priorAuthored.model;
    } else {
        const chapters = bookChapters(reading);
        const authored = (ceremony || remint) && chapters.length ? await authorBook(chapters) : null;
        if (authored && authored.some(c => c.authored)) {
            narrative = authoredNarrative(authored);
            bookAuthoredBy = 'oracle';
            bookModel = resolveOracleProvider()?.model || null;
        } else {
            narrative = skeletonNarrative(reading) || renderOdyssey(coord, reading, { ...extras, relationsChapter });
        }
    }
    const bookPath = weaveBookOfOrigin({ name, narrative, relations: relationsChapter, coordinate: coord, reading, authoredBy: bookAuthoredBy, authoredModel: bookModel });

    const t = coord.tzolkin;
    const place = coord.moment?.place;
    const nRes = reading.findings.filter(f => f.kind === 'resonance').length;
    const nDis = reading.findings.filter(f => f.kind === 'dissonance').length;

    const frontmatter = [
        '---',
        'type: person',
        `person: ${name}`,
        title ? `title: ${title}` : null,
        rel ? `relation: ${rel}` : null,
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
        coord.vedic?.birthNakshatra ? `nakshatra: ${coord.vedic.birthNakshatra.name}` : null,
        coord.vedic?.moonRashi ? `moon-rashi: ${coord.vedic.moonRashi.english}` : null,
        coord.dasha?.current?.mahadasha ? `dasha-lord: ${coord.dasha.current.mahadasha.lord}` : null,
        coord.moonPhase ? `moon-phase: ${coord.moonPhase.name}` : null,
        `origin-name: ${oneLine(named.title)}`,
        named.epithet ? `origin-name-epithet: ${oneLine(named.epithet)}` : null,
        named.essence ? `origin-name-essence: ${oneLine(named.essence)}` : null,
        `named-by: ${named.namedBy}`,
        named.namedOn ? `named-on: ${named.namedOn}` : null,
        named.model ? `named-model: ${named.model}` : null,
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

> ✦ **${oneLine(named.title)}**${named.epithet ? ` — *${oneLine(named.epithet)}*` : ''}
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
    fs.writeFileSync(profilePath, note);
    return { profile: profilePath, book: bookPath, originName: named };
}

const booksDir = () => path.join(writeRoot(), 'weavings', 'books');

/** List the woven Books of Origin (by person name). */
export function listBooks() {
    if (!fs.existsSync(booksDir())) return [];
    return fs.readdirSync(booksDir())
        .filter(f => f.endsWith(' — Book of Origin.md'))
        .map(f => f.replace(/ — Book of Origin\.md$/, ''))
        .sort((a, b) => a.localeCompare(b));
}

/** Read one Book of Origin's markdown (relation markers stripped). */
export function readBook(name) {
    const file = path.join(booksDir(), `${sanitize(name)} — Book of Origin.md`);
    if (!fs.existsSync(file)) return null;
    return fs.readFileSync(file, 'utf-8').replace(/<!-- relations:(start|end) -->\n?/g, '');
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
            anchorCity: f['anchor-city'] || f.birthplace || null,
            anchorTz: Number(f['anchor-tz'] ?? 0),
            anchored: f['coordinates-anchored-to'] || null,
            kin: Number(f.kin),
            tone: Number(f.tone),
            nawal: f.nawal,
            hdType: f['hd-type'],
            authority: f.authority,
            sunGate: Number(f['sun-gate']),
            nakshatra: f.nakshatra || null,
            moonRashi: f['moon-rashi'] || null,
            dashaLord: f['dasha-lord'] || null,
            moonPhase: f['moon-phase'] || null,
            originName: f['origin-name'] || null,
            originEpithet: f['origin-name-epithet'] || null,
            originEssence: f['origin-name-essence'] || null,
            namedBy: f['named-by'] || null,
            relation: f.relation || null,
            groups: f.groups ? f.groups.split(',').map(s => s.trim()).filter(Boolean) : [],
            systems: f.systems ? f.systems.split(',').map(s => s.trim()).filter(Boolean) : [],
            resonances: Number(f.resonances),
            dissonances: Number(f.dissonances),
            bonds,
        });
    }
    return out.sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Assign (or clear) a person's relation to Self. Setting Self demotes any
 * previous Self to unassigned — there is one center. Returns the updated
 * relation map. Call reweaveAllBonds() after to refresh labels everywhere.
 */
export function setRelation(name, relation) {
    if (relation !== null && !RELATIONS.includes(relation)) {
        throw new Error(`Unknown relation "${relation}" — expected one of: ${RELATIONS.join(', ')}`);
    }
    const file = path.join(peopleDir(), `${sanitize(name)}.md`);
    if (!fs.existsSync(file)) throw new Error(`No profile named "${name}" in the vault`);

    const setInFile = (f, rel) => {
        let text = fs.readFileSync(f, 'utf-8');
        if (/^relation: .*$/m.test(text)) {
            text = rel
                ? text.replace(/^relation: .*$/m, `relation: ${rel}`)
                : text.replace(/^relation: .*\n/m, '');
        } else if (rel) {
            text = text.replace(/^(person: .*)$/m, `$1\nrelation: ${rel}`);
        }
        fs.writeFileSync(f, text);
    };

    if (relation === 'Self') {
        for (const other of fs.readdirSync(peopleDir())) {
            if (!other.endsWith('.md') || other === `${sanitize(name)}.md`) continue;
            const otherPath = path.join(peopleDir(), other);
            const f = parseFrontmatter(fs.readFileSync(otherPath, 'utf-8'));
            if (f.relation === 'Self') setInFile(otherPath, null);
        }
    }
    setInFile(file, relation);
    return listPeople().map(p => ({ name: p.name, relation: p.relation }));
}

/** Normalize a free-form group list: trim, drop commas/empties, dedupe (case-insensitive). */
export function normalizeGroups(groups) {
    const seen = new Set();
    const out = [];
    for (const g of (Array.isArray(groups) ? groups : [])) {
        if (g == null) continue;
        const clean = String(g).replace(/,/g, ' ').trim().replace(/\s+/g, ' ');
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(clean);
    }
    return out;
}

/**
 * Set a person's custom groups (arbitrary tags like "Band", "Work"). Rewrites
 * the `groups:` frontmatter line as a comma-separated list; an empty list drops
 * the line. Returns the cleaned groups.
 */
export function setGroups(name, groups) {
    const file = path.join(peopleDir(), `${sanitize(name)}.md`);
    if (!fs.existsSync(file)) throw new Error(`No profile named "${name}" in the vault`);
    const clean = normalizeGroups(groups);
    let text = fs.readFileSync(file, 'utf-8');
    const line = `groups: ${clean.join(', ')}`;
    if (/^groups: .*$/m.test(text)) {
        text = clean.length ? text.replace(/^groups: .*$/m, line) : text.replace(/^groups: .*\n/m, '');
    } else if (clean.length) {
        // Anchor after the relation line if present, else after person:.
        text = /^relation: .*$/m.test(text)
            ? text.replace(/^(relation: .*)$/m, `$1\n${line}`)
            : text.replace(/^(person: .*)$/m, `$1\n${line}`);
    }
    fs.writeFileSync(file, text);
    return clean;
}

/** Insert, update, or remove a single frontmatter line, anchored after `person:`
 * when the key doesn't exist yet — the same patch-in-place style as setGroups. */
function upsertFrontmatterLine(text, key, value) {
    const re = new RegExp(`^${key}: .*$`, 'm');
    if (value == null || value === '') {
        return re.test(text) ? text.replace(new RegExp(`^${key}: .*\\n`, 'm'), '') : text;
    }
    const line = `${key}: ${value}`;
    return re.test(text) ? text.replace(re, line) : text.replace(/^(person: .*)$/m, `$1\n${line}`);
}

/**
 * Set (or clear, with value = null) one attested answer on a person's profile
 * — the Weaver's Account testimony that lets a natal reading confirm or clash
 * with what someone says about themselves. Same enumerated-value contract as
 * every other claim: only a value from that question's options is accepted.
 */
export function setAttested(name, axis, value) {
    const q = ATTESTED_QUESTIONS.find(x => x.axis === axis);
    if (!q) throw new Error(`Unknown attested axis "${axis}"`);
    if (value != null && !q.options.some(o => o.value === value)) {
        throw new Error(`Unknown value "${value}" for axis "${axis}"`);
    }
    const file = path.join(peopleDir(), `${sanitize(name)}.md`);
    if (!fs.existsSync(file)) throw new Error(`No profile named "${name}" in the vault`);
    fs.writeFileSync(file, upsertFrontmatterLine(fs.readFileSync(file, 'utf-8'), q.key, value));
    return readAttested(name);
}

/** A person's currently-answered attested questions, as { axis: value }. */
export function readAttested(name) {
    const file = path.join(peopleDir(), `${sanitize(name)}.md`);
    if (!fs.existsSync(file)) return {};
    const f = parseFrontmatter(fs.readFileSync(file, 'utf-8'));
    const out = {};
    for (const q of ATTESTED_QUESTIONS) if (f[q.key]) out[q.axis] = f[q.key];
    return out;
}

/**
 * Rebuild the Bonds section of every profile, and the To All Our Relations
 * chapter of every book — call after adding someone or assigning a relation
 * so the relational map stays symmetric.
 */
export function reweaveAllBonds() {
    if (!fs.existsSync(peopleDir())) return 0;
    const people = existingPeople(null);
    const selfName = people.find(p => p.relation === 'Self')?.name || null;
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

        // Refresh — or backfill — the book's To All Our Relations chapter.
        const bookFile = path.join(writeRoot(), 'weavings', 'books', `${sanitize(f.person)} — Book of Origin.md`);
        if (fs.existsSync(bookFile)) {
            const book = fs.readFileSync(bookFile, 'utf-8');
            const chapter = renderRelationsChapter({
                isSelf: f.person === selfName,
                rows: bondRows(f.person, self.coord),
            });
            let nextBook;
            if (book.includes('<!-- relations:start -->')) {
                nextBook = book.replace(/<!-- relations:start -->[\s\S]*?<!-- relations:end -->/, chapter);
            } else {
                // Older book woven before the chapter existed: insert it where
                // the renderer places it — before the vertical axis, else the epilogue.
                const anchor = ['\n\n## 🏔️ THE VERTICAL ALIGNMENT', '\n\n## 🌀 THE CURRENT FLUX', '\n\n## 📖 EPILOGUE']
                    .find(a => book.includes(a));
                nextBook = anchor ? book.replace(anchor, `\n\n${chapter}${anchor}`) : `${book}\n\n${chapter}`;
            }
            if (nextBook !== book) fs.writeFileSync(bookFile, nextBook);
        }
    }
    return updated;
}
