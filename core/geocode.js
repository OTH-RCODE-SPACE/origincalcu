/**
 * Geocoder for the ORIGIN Codex
 * City name -> latitude/longitude + IANA timezone (offline, via city-timezones),
 * and historically correct UTC offsets resolved through the Intl tz database.
 */

import cityTimezones from 'city-timezones';

/**
 * Resolve a city name to coordinates and an IANA timezone.
 * Accepts "Lagos" or "Lagos, Nigeria" for disambiguation.
 * Picks the most populous match. Returns null when nothing matches.
 */
// Strip combining marks so "Zurich" matches "Zürich" and vice versa. The
// dataset is mixed-encoding: some rows store the accented form in `city`
// (Zürich), others store the plain form (Sao Paulo). Folding both sides of
// the comparison, and checking `city_ascii` too, makes matching predictable.
const fold = (s) => String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

export function geocodeCity(query) {
    if (!query || typeof query !== 'string') return null;
    const [cityPart, countryPart] = query.split(',').map(s => s.trim());
    const wantCity = fold(cityPart);
    let matches = cityTimezones.cityMapping.filter(
        m => fold(m.city) === wantCity || fold(m.city_ascii) === wantCity
    );
    if (countryPart && matches.length) {
        const want = fold(countryPart);
        const filtered = matches.filter(m =>
            fold(m.country).includes(want) || fold(m.iso2) === want || fold(m.iso3) === want
        );
        if (filtered.length) matches = filtered;
    }
    if (!matches.length) return null;
    const best = matches.reduce((a, b) => ((b.pop || 0) > (a.pop || 0) ? b : a));
    return {
        city: best.city,
        country: best.country,
        lat: best.lat,
        lon: best.lng,
        timezone: best.timezone,
    };
}

// Milliseconds the zone is ahead of UTC at the given instant.
function zoneOffsetAt(date, timeZone) {
    const dtf = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false,
    });
    const parts = Object.fromEntries(dtf.formatToParts(date).map(p => [p.type, p.value]));
    const asUTC = Date.UTC(
        Number(parts.year), Number(parts.month) - 1, Number(parts.day),
        parts.hour === '24' ? 0 : Number(parts.hour), Number(parts.minute), Number(parts.second)
    );
    return asUTC - date.getTime();
}

/**
 * Historical UTC offset (in hours) for a wall-clock moment in an IANA zone.
 * Handles DST and offset changes for any year the tz database covers.
 */
export function utcOffsetHours(timeZone, dateStr, timeStr = '12:00') {
    const [y, mo, d] = String(dateStr).split('-').map(Number);
    const [h, mi] = String(timeStr).split(':').map(Number);
    const wallAsUTC = Date.UTC(y, mo - 1, d, h || 0, mi || 0);
    // First guess assumes the wall time is UTC, then correct once more so
    // moments near a DST transition resolve against the right offset.
    const guess = zoneOffsetAt(new Date(wallAsUTC), timeZone);
    return zoneOffsetAt(new Date(wallAsUTC - guess), timeZone) / 3600000;
}

/**
 * Resolve a birth place and time into coordinates and a UTC offset.
 * A resolved city's IANA history is ground truth; the caller-supplied
 * numeric offset is the fallback when the city is unknown.
 */
export function resolveBirthPlace(dateStr, timeStr, city, timezone) {
    const numericTz = Number(timezone);
    const fallbackOffset = Number.isFinite(numericTz) ? numericTz : 0;
    const place = geocodeCity(city);
    if (!place) {
        return {
            resolved: false,
            city: city || null,
            country: null,
            lat: null,
            lon: null,
            timezone: null,
            offsetHours: fallbackOffset,
            source: 'manual offset',
        };
    }
    return {
        resolved: true,
        ...place,
        offsetHours: utcOffsetHours(place.timezone, dateStr, timeStr),
        source: 'IANA timezone history',
    };
}
