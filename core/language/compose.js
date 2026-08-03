/**
 * The Origin composer — storage-agnostic. Everything a weave needs to become
 * an ORIGIN Name, an authored Book, and a Part II circle chapter, with zero
 * filesystem or database calls. core/profile.js (the markdown vault) and
 * core/store.js (the Postgres vault) both call this; only how each backend
 * reads "what did I already have" (cloth) and writes the result differs.
 *
 * Before this module existed, the two backends had two separate
 * implementations of the product: the markdown vault composed the ORIGIN Name
 * ceremony, oracle-authored chapters, and a Part II chapter per bond; the
 * Postgres vault rendered the old pre-ceremony narrative from api/interpret.js
 * and had no circle chapters at all. Signed-in (shipped) users got a
 * materially worse product than local users. This is the shared floor both
 * now stand on.
 */

import { readingFromPair } from '../reading.js';
import { relationProfile } from '../../api/relation-lore.js';
import { mythicMirrors } from './mythology.js';
import { bookChapters, skeletonNarrative, authoredNarrative } from './book.js';
import { mintName, authorBook, resolveOracleProvider } from './oracle.js';
import { originName, nameFields } from '../person-name.js';

const sameTitle = (a, b) =>
    String(a || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() ===
    String(b || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/**
 * Mint (or hold) the ORIGIN Name — bestowed once, kept forever. The caller
 * supplies whatever titles are already taken in the circle (`forbiddenTitles`)
 * so the vow of uniqueness holds regardless of where the circle is stored.
 * The oracle is only consulted when `ceremony` or `remint` is true; a fresh
 * grammar name is always available as the floor.
 */
export async function mintOriginName({ name, coord, forbiddenTitles = [], ceremony = false, remint = false } = {}) {
    const minted = (ceremony || remint) ? await mintName(nameFields(coord), { forbidden: forbiddenTitles }) : null;
    const grammar = originName(coord);
    if (forbiddenTitles.some(t => sameTitle(t, grammar.title))) {
        const kinned = `${grammar.title} OF KIN ${coord?.tzolkin?.kin ?? '?'}`;
        grammar.title = forbiddenTitles.some(t => sameTitle(t, kinned))
            ? `${grammar.title}, CALLED ${String(name).toUpperCase()}`
            : kinned;
    }
    const namedOn = new Date().toISOString().slice(0, 10);
    return minted
        ? { title: minted.title, epithet: minted.epithet, essence: minted.essence, namedBy: 'oracle', model: minted.model, namedOn }
        : { title: grammar.title, epithet: grammar.epithet, essence: grammar.essence, namedBy: 'grammar', model: null, namedOn };
}

/**
 * The Book's narrative chapters. `priorNarrative` is cloth — pass
 * `{ narrative, authoredBy: 'oracle', model }` to keep an already-authored
 * book verbatim (zero oracle calls). A skeleton narrative is never cloth: it
 * is cheap, deterministic, and re-attempts oracle authoring on every weave
 * until one succeeds and becomes cloth. Returns `narrative: ''` in the (rare)
 * case a reading yields no chapters at all — the caller decides the floor.
 */
export async function composeBookNarrative({ reading, ceremony = false, remint = false, priorNarrative = null } = {}) {
    if (priorNarrative) {
        return { narrative: priorNarrative.narrative, authoredBy: priorNarrative.authoredBy, model: priorNarrative.model || null };
    }
    const chapters = bookChapters(reading);
    const authored = (ceremony || remint) && chapters.length ? await authorBook(chapters) : null;
    if (authored && authored.some(c => c.authored)) {
        return { narrative: authoredNarrative(authored), authoredBy: 'oracle', model: resolveOracleProvider()?.model || null };
    }
    return { narrative: skeletonNarrative(reading), authoredBy: 'skeleton', model: null };
}

/**
 * One relationship chapter — the bond as prose. `other` is
 * `{ name, relation, coord, memory }`, where `memory` is the keeper's own
 * lived history with that person (`{ count, dates }`, silent/zeroed when
 * unavailable — e.g. the account-mode journal doesn't record per-person
 * mentions yet). No filesystem reads: the caller resolves memory.
 */
export function bondChapterMarkdown(coord, other) {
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
    const mem = other.memory;
    if (mem?.count) parts.push(`You have walked ${mem.count} day${mem.count === 1 ? '' : 's'} beside ${other.name} in your journal${mem.dates?.[0] ? `, most recently ${mem.dates[0]}` : ''}.`);
    const mirror = mythicMirrors(pair)[0];
    if (mirror) parts.push(`In the old stories: “${mirror.passage}” — ${mirror.myth}${mirror.tradition ? `, ${mirror.tradition}` : ''}.`);
    const heading = `## ${other.name}${other.relation ? ` — ${other.relation}` : ''}`;
    return `${heading}\n\n${parts.join(' ')}`;
}

/**
 * Part II of the Book — a chapter for every bond, or '' when the circle is
 * empty. `circle` is `[{ name, relation, coord, memory }]`. Deterministic,
 * always recomputed fresh (never cloth) so a person's book always shows every
 * current bond.
 */
export function buildRelationsPartII(coord, circle) {
    if (!circle.length) return '';
    return `# Part II — The Circle\n\n${circle.map(o => bondChapterMarkdown(coord, o)).join('\n\n')}`;
}
