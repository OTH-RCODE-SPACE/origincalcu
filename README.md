# origin-calculator

Multi-system sacred cosmology calculator. Resolves a birth moment through six traditions into a single unified **cosmic coordinate**:

- **Human Design** — type, authority, profile, defined centers, channels, gates, variables
- **Mayan Tzolk'in / Cholq'ij** — natal kin, natal cross (5 directions), trecena
- **I Ching / Gene Keys** — hexagram + Shadow / Gift / Siddhi for every planetary body
- **Vedic** — nakshatra, panchanga (tithi, vara, yoga, karana), sidereal rashi
- **Western Astrology** — planets, signs, houses, ascendant
- **Lunar Phase** — natal moon phase, progressed lunation, next lunar return

## Install

```bash
bun add origin-calculator
```

## Library usage

```js
import { cosmicCoordinate } from 'origin-calculator';

const coord = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);

console.log(coord.humanDesign.type);          // e.g. "Projector"
console.log(coord.tzolkin.nawal);             // e.g. "Aj"
console.log(coord.bodies.sun.spine.gate);     // I Ching gate
console.log(coord.vedic.birthNakshatra.name); // Nakshatra name
```

### Reading & rendering

```js
import { readingFromCoordinate } from 'origin-calculator/reading';
import { renderShort } from 'origin-calculator/interpret';

const reading = readingFromCoordinate(coord);
console.log(renderShort(coord, reading));
```

### Pair reading (synastry / Void Bond)

```js
import { readingFromPair } from 'origin-calculator/reading';

const a = cosmicCoordinate('2001-06-15', '10:00', 'London', 0);
const b = cosmicCoordinate('1999-12-01', '09:00', 'Paris', 0);
const pair = readingFromPair(a, b, 'Friend');
```

## CLI usage

```bash
bunx origin-calculator 2001-06-15
bunx origin-calculator 2001-06-15 10 0
```

## Requirements

Requires [Bun](https://bun.sh) ≥ 1.0. Node.js is not supported.

## License

MIT
