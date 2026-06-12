/**
 * TATA RIRI — the day-keeper, at the command line.
 *
 *   bun scripts/tata-riri.js            # draw today's cross and reading
 *   bun scripts/tata-riri.js draw [date]
 *   bun scripts/tata-riri.js weave [date]   # weave the day into the vault journal
 *
 * Dates are YYYY-MM-DD; omit for today.
 */

import { drawDay, circleToday, weaveDay } from '../core/tata-riri.js';

const args = process.argv.slice(2);
const cmd = args.find(a => !/^\d{4}-\d{2}-\d{2}$/.test(a)) || 'draw';
const date = args.find(a => /^\d{4}-\d{2}-\d{2}$/.test(a));

const c = { dim: '\x1b[2m', bold: '\x1b[1m', amber: '\x1b[33m', cyan: '\x1b[36m', reset: '\x1b[0m' };

if (cmd === 'draw' || cmd === 'weave') {
    const day = drawDay(date);
    console.log(`\n${c.amber}🕯️  ${day.opener}${c.reset}`);
    console.log(`${c.dim}${day.date} · kin ${day.kin} · trecena of ${day.trecena.nawal}, day ${day.trecena.day}/13${c.reset}\n`);
    console.log(`${c.bold}The Daily Cross${c.reset}`);
    console.log(`  Center  ${day.center.tone} ${day.center.nawal} (${day.center.english})`);
    console.log(`  ${c.dim}North${c.reset}   ${day.cross.north.tone} ${day.cross.north.nawal} ${c.dim}— conception${c.reset}`);
    console.log(`  ${c.dim}South${c.reset}   ${day.cross.south.tone} ${day.cross.south.nawal} ${c.dim}— destiny${c.reset}`);
    console.log(`  ${c.dim}East${c.reset}    ${day.cross.east.tone} ${day.cross.east.nawal} ${c.dim}— gift${c.reset}`);
    console.log(`  ${c.dim}West${c.reset}    ${day.cross.west.tone} ${day.cross.west.nawal} ${c.dim}— challenge${c.reset}\n`);
    console.log(`${c.bold}Tata's Reading${c.reset}\n  ${day.affirmation.replace(/\. /g, '.\n  ')}\n`);
    console.log(`${c.cyan}  ↳ ${day.question}${c.reset}\n`);

    const circle = circleToday(date);
    if (circle.length) {
        console.log(`${c.bold}The Circle Under Today's Sky${c.reset}`);
        for (const p of circle) console.log(`  ${p.name}${p.relation ? ` (${p.relation})` : ''} ${c.dim}— ${p.quality}${c.reset}`);
        console.log();
    }
}

if (cmd === 'weave') {
    const file = weaveDay(date, { force: args.includes('--force') });
    console.log(`${c.dim}woven → ${file}${c.reset}\n`);
}
