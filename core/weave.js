/**
 * The weave-back half: generated readings land in the ORIGIN-LORE vault
 * as weaving notes whose wikilinks tie each person into the lore graph.
 * Open the graph view and the circle gathers around its shared archetypes.
 */

import fs from 'fs';
import path from 'path';
import { writeRoot } from './vault.js';

const sanitize = (s) => String(s).replace(/[\\/:*?"<>|]/g, '');
const slug = (s) => String(s || 'unnamed').trim();

const spineLink = (spine) => `[[${spine.gate} ${sanitize(spine.hexagram.name)}]]`;

function threads(coordinate, reading) {
    const t = coordinate.tzolkin;
    const hd = coordinate.humanDesign;
    const lines = [];
    lines.push(`- Center: [[${t.nawal}]] · [[Tone ${t.tone}]] · kin ${t.kin}`);
    lines.push(`- Cross: north [[${t.cross.north.nawal}]] · west [[${t.cross.west.nawal}]] · east [[${t.cross.east.nawal}]] · south [[${t.cross.south.nawal}]]`);
    for (const body of ['sun', 'moon', 'ascendant']) {
        const b = coordinate.bodies?.[body];
        if (!b?.spine) continue;
        const label = body === 'ascendant' ? 'Rising' : body[0].toUpperCase() + body.slice(1);
        lines.push(`- ${label}: ${spineLink(b.spine)} in [[${b.sign}]]`);
    }
    lines.push(`- Design: [[${hd.type}]] · [[${hd.authority}]] · [[Profile ${String(hd.profile?.numbers || '').replace('/', '-')}]]`);
    for (const ch of hd.channels || []) {
        lines.push(`- Channel: [[Channel ${ch.gates.join('-')} ${sanitize(ch.name)}]]`);
    }
    for (const f of reading?.findings || []) {
        if (f.kind === 'resonance' && f.axis === 'element') {
            lines.push(`- Resonance: [[${f.value}]] from ${f.claims.length} independent directions`);
        }
        if (f.kind === 'dissonance' && f.axis === 'element') {
            lines.push(`- Tension: [[${f.poles[0]}]] against [[${f.poles[1]}]]`);
        }
    }
    return lines.join('\n');
}

/** Write a Book of Origin into the vault. Returns the note's path. */
export function weaveBookOfOrigin({ name, narrative, coordinate, reading, dir }) {
    const t = coordinate.tzolkin;
    const place = coordinate.moment?.place;
    const nRes = (reading?.findings || []).filter(f => f.kind === 'resonance').length;
    const nDis = (reading?.findings || []).filter(f => f.kind === 'dissonance').length;

    const frontmatter = [
        '---',
        'type: weaving',
        'weave: book-of-origin',
        `person: ${slug(name)}`,
        `birth: ${coordinate.moment.date} ${coordinate.moment.decimalHour}`,
        place?.resolved ? `place: ${place.city}, ${place.country}` : null,
        `kin: ${t.kin}`,
        `tone: ${t.tone}`,
        `nawal: ${t.nawal}`,
        `hd-type: ${coordinate.humanDesign.type}`,
        `sun-gate: ${coordinate.bodies?.sun?.spine?.gate}`,
        `resonances: ${nRes}`,
        `dissonances: ${nDis}`,
        `woven: ${new Date().toISOString().slice(0, 10)}`,
        '---',
    ].filter(Boolean).join('\n');

    const note = `${frontmatter}\n# Book of Origin — ${slug(name)}\n\n${narrative}\n\n## Threads\n\n${threads(coordinate, reading)}\n`;

    const outDir = dir || path.join(writeRoot(), 'weavings', 'books');
    fs.mkdirSync(outDir, { recursive: true });
    const file = path.join(outDir, `${sanitize(slug(name))} — Book of Origin.md`);
    fs.writeFileSync(file, note);
    return file;
}
