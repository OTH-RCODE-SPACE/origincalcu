/**
 * Lore Engine CLI
 *
 *   bun scripts/lore-engine.js harvest          # gather web sources -> _sources/web/
 *   bun scripts/lore-engine.js convert          # PDFs/EPUBs -> clean Markdown via MinerU
 *   bun scripts/lore-engine.js ingest           # books + web -> corpus
 *   bun scripts/lore-engine.js enrich [room]    # weave commentary notes (spine|nawals|zodiac|human-design|vedic|all)
 *   bun scripts/lore-engine.js run              # convert + harvest + ingest + enrich all
 *   bun scripts/lore-engine.js keeper           # audit the vault, weave a Keeper Report
 *   bun scripts/lore-engine.js status           # what the engine knows
 *
 * Flags: --force (re-fetch / re-convert / overwrite commentary)
 */

import fs from 'fs';
import { harvestAll } from '../core/lore-engine/harvesters.js';
import { ingest, loadCorpus, booksDir, webDir } from '../core/lore-engine/corpus.js';
import { convertBooks, converterName } from '../core/lore-engine/convert.js';
import { enrichAll, enrichSpine, enrichNawals, enrichZodiac, enrichHumanDesign, enrichVedic, enrichTrecenas, enrichPlanets } from '../core/lore-engine/enrich.js';
import { keeperReport, writeReport } from '../core/lore-engine/keeper.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const cmd = args.find(a => !a.startsWith('--')) || 'status';
const room = args.filter(a => !a.startsWith('--'))[1] || 'all';

const BOOKS_README = `# Books for the lore engine

Drop your source books here. These files are gitignored and never
leave this machine. The lore engine chunks them into the corpus with
provenance, so commentary notes can quote them with citations
(title + paragraph locator).

## Formats

- .md / .txt    — ingested directly (cleanest; best paragraph locators)
- .epub         — text extracted natively
- .pdf          — best results via MinerU (below); else \`brew install poppler\`

## MinerU (recommended for PDFs and EPUBs)

MinerU (https://github.com/opendatalab/MinerU) converts PDFs and EPUBs
into clean, structured Markdown — real reading order, tables, and OCR.
When installed, the engine auto-detects it and converts before ingest.

    uv pip install -U "mineru[all]"     # in a Python 3.10–3.12 venv
    bun scripts/lore-engine.js convert  # books -> _sources/converted/*.md

Good candidates: the Gene Keys book, Human Design source texts,
I Ching translations, Mayan calendar books (e.g. Kenneth Johnson),
astrology references. Then run:

    bun scripts/lore-engine.js convert   # if PDFs/EPUBs and MinerU installed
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

    if (cmd === 'convert' || cmd === 'run') {
        const tier = converterName();
        if (!tier) {
            console.log('🔍 No converter found — PDFs/EPUBs will use the built-in extractors.');
            console.log('   Best:  uv pip install -U "mineru[all]"  (Python 3.10–3.12 venv, ~5 GB)');
            console.log('   Light: uv venv --python 3.12 .venv-lore && uv pip install --python .venv-lore/bin/python pymupdf4llm');
        } else {
            console.log(`📄 Converting documents (tier: ${tier})…`);
            const report = convertBooks({ force });
            if (!report.length) console.log('  (no PDF/EPUB books to convert)');
            for (const [f, status] of report) console.log(`  ${status === 'converted' ? '✓' : status === 'cached' ? '·' : '⚠'} ${f} — ${status}`);
        }
    }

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
            : room === 'human-design' || room === 'hd' ? { humanDesign: enrichHumanDesign(opts) }
            : room === 'vedic' ? { vedic: enrichVedic(opts) }
            : room === 'trecenas' || room === 'trecena' ? { trecenas: enrichTrecenas(opts) }
            : room === 'planets' || room === 'planet' ? { planets: enrichPlanets(opts) }
            : null;
        if (!result) { console.error(`Unknown room: ${room}`); process.exit(1); }
        for (const [r, rep] of Object.entries(result)) {
            console.log(`  ${r}: ${rep.written} written, ${rep.exists} kept, ${rep.empty} empty`);
        }
    }

    if (cmd === 'keeper') {
        console.log('🗝  The Lore Keeper walks the vault…');
        const report = keeperReport();
        const s = report.summary;
        console.log(`  notes audited      : ${s.notesAudited}`);
        console.log(`  complete arc       : ${s.arcCompletePct}% (${s.arcGaps} gaps)`);
        console.log(`  orphaned wikilinks : ${s.orphanLinks}`);
        console.log(`  elements off-wheel : ${s.badElements} · unresolvable centers: ${s.badCenters}`);
        console.log(`  voice flags        : ${s.voiceFlags}`);
        console.log(`  polyphonic notes   : ${s.polyphonicNotes} (held, not erased)`);
        const file = writeReport(report);
        console.log(`  report woven       : ${file}`);
    }

    if (cmd === 'status') {
        const corpus = loadCorpus();
        const sources = [...new Set(corpus.map(c => c.source))];
        const webCount = fs.existsSync(webDir()) ? fs.readdirSync(webDir()).filter(f => f.endsWith('.json')).length : 0;
        const books = fs.existsSync(booksDir()) ? fs.readdirSync(booksDir()).filter(f => !f.startsWith('.') && f !== 'README.md') : [];
        const viaConverted = corpus.filter(c => c.via && c.via !== 'native').length;
        const tier = converterName();
        console.log(`converter          : ${tier || 'none (built-in extractors in use)'}${tier === 'pymupdf4llm' ? ' — MinerU upgrades this automatically when installed' : ''}`);
        console.log(`web sources cached : ${webCount}`);
        console.log(`books provided     : ${books.length}${books.length ? ' — ' + books.join(', ') : ''}`);
        console.log(`corpus             : ${corpus.length} chunks from ${sources.length} sources (${viaConverted} chunks via converted Markdown)`);
        if (!books.length) console.log(`\nProvide books in: ${booksDir()}`);
    }
}

main();
