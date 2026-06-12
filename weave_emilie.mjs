import { weaveProfile } from './core/profile.js';

const result = await weaveProfile({
    name: "Émilie",
    date: "1993-06-11",
    time: "13:28",
    city: "Oxford, USA",  // Use USA so geocoder finds Oxford, Mississippi
    near: "Memphis, Tennessee",
    timezone: -5,
    systems: ['human-design', 'mayan', 'gene-keys', 'astrology', 'iching'],
    extras: {}
});

console.log("Profile:", result.profile);
console.log("Book:", result.book);
