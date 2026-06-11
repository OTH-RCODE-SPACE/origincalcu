/**
 * Lore Engine CLI
 *
 *   bun scripts/lore-engine.js harvest          # gather web sources -> _sources/web/
 *   bun scripts/lore-engine.js ingest           # books + web -> corpus
 *   bun scripts/lore-engine.js enrich [room]    # weave commentary notes (spine|nawals|zodiac|all)
 *   bun scripts/lore-engine.js run              # harvest + ingest + enrich all
 *   bun scripts/lore-engine.js status           # what the engine knows
 *
 * Flags: --force (re-fetch / overwrite commentary)
 */

import fs from 'fs';
import { harvestAll } from '../core/lore-engine/harvesters.js';
import { ingest, loadCorpus, booksDir, webDir } from '../core/lore-engine/corpus.js';
import { enrichAll, enrichSpine, enrichNawals, enrichZodiac } from '../core/lore-engine/enrich.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const cmd = args.find(a => !a.startsWith('--')) || 'status';
const room = args.filter(a => !a.startsWith('--'))[1] || 'all';

const BOOKS_README = `# Books for the lore engine

Drop your source books here — .txt, .md, .epub work natively;
.pdf needs \`brew install poppler\` (pdftotext).

These files are gitignored and never leave this machine. The lore
engine chunks them into the corpus with provenance, so commentary
notes can quote them with citations (title + paragraph locator).

Good candidates: the Gene Keys book, Human Design source texts,
I Ching translations, Mayan calendar books (e.g. Kenneth Johnson),
astrology references. Then run:

    bun scripts/lore-engine.js ingest
    bun scripts/lore-engine.js enrich --force
`;

function ensureBooksDir() {
    fs.mkdirSync(booksDir(), { recursive: true });
    const readme = `${booksDir()}/README.md`;
    if (!fs.existsSync(readme)) fs.writeFileSync(readme, BOOKS_README);
}

async function main() {
    ensureBooksDir();

    if (cmd === 'harvest' || cmd === 'run') {
        console.log('🌐 Harvesting web sources…');
        const report = await harvestAll({ force });
        for (const [what, result] of report) console.log(`  ${result === 'fetched' ? '✓' : result === 'cached' ? '·' : '⚠'} ${what} — ${result}`);
    }

    if (cmd === 'ingest' || cmd === 'run') {
        console.log('📦 Ingesting corpus…');
        const chunks = ingest();
        console.log(`  corpus: ${chunks.length} chunks from ${new Set(chunks.map(c => c.source)).size} sources`);
    }

    if (cmd === 'enrich' || cmd === 'run') {
        console.log('🕸  Weaving commentary…');
        const opts = { force };
        const result = cmd === 'run' || room === 'all' ? enrichAll(opts)
            : room === 'spine' ? { spine: enrichSpine(opts) }
            : room === 'nawals' ? { nawals: enrichNawals(opts) }
            : room === 'zodiac' ? { zodiac: enrichZodiac(opts) }
            : null;
        if (!result) { console.error(`Unknown room: ${room}`); process.exit(1); }
        for (const [r, rep] of Object.entries(result)) {
            console.log(`  ${r}: ${rep.written} written, ${rep.exists} kept, ${rep.empty} empty`);
        }
    }

    if (cmd === 'status') {
        const corpus = loadCorpus();
        const sources = [...new Set(corpus.map(c => c.source))];
        const webCount = fs.existsSync(webDir()) ? fs.readdirSync(webDir()).filter(f => f.endsWith('.json')).length : 0;
        const books = fs.existsSync(booksDir()) ? fs.readdirSync(booksDir()).filter(f => !f.startsWith('.') && f !== 'README.md') : [];
        console.log(`web sources cached : ${webCount}`);
        console.log(`books provided     : ${books.length}${books.length ? ' — ' + books.join(', ') : ''}`);
        console.log(`corpus             : ${corpus.length} chunks from ${sources.length} sources`);
        if (!books.length) console.log(`\nProvide books in: ${booksDir()}`);
    }
}

main();
