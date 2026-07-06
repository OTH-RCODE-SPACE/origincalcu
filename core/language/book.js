/**
 * The Book's chapters — the story-led skeleton (PLAN-THE-BINDING B2).
 *
 * The Mythographer already composes the reading into chapters (mythSynthesis:
 * the Confirmed Self, the Forge, the Instrument, the Omens, the Tide), each a
 * paragraph of honest, lore-quoted prose with an optional myth mirror. This
 * turns those blocks into the Book of Origin's narrative — continuous chapters,
 * not an info dump. It is both the deterministic book (no oracle needed) and
 * the raw material the oracle authors on top of. No new lore, no new claims.
 */

// A chapter as the oracle's honest ingredient: theme + the exact prose the
// engine composed (block prose plus the mirror's own words). The oracle may
// re-voice only what is here; the validator is built from this text.
export function bookChapters(reading) {
    const blocks = reading?.interpretation || [];
    return blocks.map(b => {
        const parts = [b.prose];
        if (b.mirror?.passage) parts.push(`In the old stories: “${b.mirror.passage}” — ${b.mirror.myth}${b.mirror.tradition ? `, ${b.mirror.tradition}` : ''}.`);
        return { theme: b.theme, text: parts.join(' ') };
    });
}

/** The deterministic chapters as Book markdown — the fallback and the floor. */
export function skeletonNarrative(reading) {
    const chapters = bookChapters(reading);
    if (!chapters.length) return '';
    return chapters.map(c => `## ${c.theme}\n\n${c.text}`).join('\n\n');
}

/** Authored chapters (theme+prose) as Book markdown — same shape, better music. */
export function authoredNarrative(authored) {
    if (!authored?.length) return '';
    return authored.map(c => `## ${c.theme}\n\n${c.prose}`).join('\n\n');
}
