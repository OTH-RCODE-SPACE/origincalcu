import datetime

NAWAL_SEQ = [
    "Imox", "Iq'", "Aq'ab'al", "K'at", "Kan", "Kame",
    "Kej", "Q'anil", "Toj", "Tz'i'", "B'atz'", "E",
    "Aj", "Ix", "Tz'ikin", "Ajmaq", "No'j", "Tijax", "Kawoq", "Ajpu"
]

NAWAL_EN = {
    "Imox": "Crocodile", "Iq'": "Wind", "Aq'ab'al": "Dawn", "K'at": "Net",
    "Kan": "Snake", "Kame": "Death", "Kej": "Deer", "Q'anil": "Rabbit",
    "Toj": "Offering", "Tz'i'": "Dog", "B'atz'": "Monkey", "E": "Road",
    "Aj": "Cane", "Ix": "Jaguar", "Tz'ikin": "Bird", "Ajmaq": "Vulture",
    "No'j": "Earthquake", "Tijax": "Knife", "Kawoq": "Storm", "Ajpu": "Sun"
}

NAWAL_MEANING = {
    "Imox": "The deep waters of the unconscious. Dreams, intuition, chaos before creation.",
    "Iq'": "Spirit, breath, the wind that carries prayers. Communication is charged today.",
    "Aq'ab'al": "The first light of dawn. New beginnings, home, hearth.",
    "K'at": "The net that traps or releases. Abundance woven here, but so is entanglement.",
    "Kan": "Snake — shedding, wisdom, transformation. Old skin must be shed.",
    "Kame": "Death — not of the body, but of what no longer serves. Transition, ancestors.",
    "Kej": "The deer — strength, the four directions, the Maya cross. Stand firm.",
    "Q'anil": "Rabbit — fertility, abundance, gratitude. The earth is giving.",
    "Toj": "Offering, payment, justice. What you put out returns today.",
    "Tz'i'": "Dog — loyalty, the guide. You are being led. Trust your protector.",
    "B'atz'": "Monkey — the weaver of time, art, destiny. Weave your story into form.",
    "E": "The Road — journey, destiny, travel. The path opens before you.",
    "Aj": "Cane — authority, leadership, harvest. Stand tall. Lead with heart.",
    "Ix": "Jaguar — the shaman, guardian of the hearth, sees in the dark.",
    "Tz'ikin": "Bird — freedom, wealth, messenger between worlds. Let your spirit fly.",
    "Ajmaq": "Vulture — forgiveness, release, karma. Old debts are being cleared.",
    "No'j": "Earthquake — wisdom that shakes the ground. An aha moment is brewing.",
    "Tijax": "Knife — healing that cuts. Something needs to be severed for you to heal.",
    "Kawoq": "Storm — celebration, fire, passion. Full expression is the way today.",
    "Ajpu": "Sun — enlightenment, victory, the hero. You are whole."
}

NUMBER_MEANING = {
    1: "Unity — the seed, beginning, pure potential.",
    2: "Duality — relationship, balance, the space between. Poles are meeting.",
    3: "Action — creation, growth, the spark of life.",
    4: "Stability — order, foundation, the four corners. Solid ground.",
    5: "Challenge — crisis, change, the push you didn't ask for but need.",
    6: "Flow — rhythm, harmony, the easy path. Trust the current.",
    7: "Reflection — the inner world, pause, the mirror. Turn inward.",
    8: "Justice — alignment, balance, things clicking into place.",
    9: "Completion — endings, wisdom, the last chapter before a new one.",
    10: "Manifestation — what was planted is now visible. Harvest time.",
    11: "Catalyst — breakdown before breakthrough. Structure crumbles to rebuild.",
    12: "Transformation — deep, fundamental change. You are not who you were.",
    13: "Ascension — cosmic alignment, the peak, the dance with the divine."
}

REFERENCE_DATE = datetime.date(2026, 6, 3)
REFERENCE_NUM = 2
REFERENCE_NAWAL_IDX = 12

def nawal_index(name):
    try:
        return NAWAL_SEQ.index(name) + 1
    except ValueError:
        return None

def idx_to_nawal(idx):
    return NAWAL_SEQ[((idx - 1) % 20 + 20) % 20]

def cholqij_for_date(target_date):
    delta = (target_date - REFERENCE_DATE).days
    num = ((REFERENCE_NUM - 1 + delta) % 13) + 1
    idx = ((REFERENCE_NAWAL_IDX - 1 + delta) % 20)
    naw = idx_to_nawal(idx + 1)
    return num, naw

def calculate_cross(number, nawal):
    ci = nawal_index(nawal)
    ni = ((ci - 8 - 1) % 20) + 1
    si = ((ci + 8 - 1) % 20) + 1
    wi = ((ci - 6 - 1) % 20) + 1
    ei = ((ci + 6 - 1) % 20) + 1

    nn = ((number - 8 - 1) % 13) + 1
    sn = ((number + 8 - 1) % 13) + 1
    wn = ((number - 6 - 1) % 13) + 1
    en = ((number + 6 - 1) % 13) + 1

    return {
        "center": {"number": number, "nawal": nawal, "english": NAWAL_EN[nawal], "meaning": NAWAL_MEANING[nawal], "num_meaning": NUMBER_MEANING[number]},
        "north": {"number": nn, "nawal": idx_to_nawal(ni), "english": NAWAL_EN[idx_to_nawal(ni)], "meaning": NAWAL_MEANING[idx_to_nawal(ni)], "num_meaning": NUMBER_MEANING[nn]},
        "south": {"number": sn, "nawal": idx_to_nawal(si), "english": NAWAL_EN[idx_to_nawal(si)], "meaning": NAWAL_MEANING[idx_to_nawal(si)], "num_meaning": NUMBER_MEANING[sn]},
        "west": {"number": wn, "nawal": idx_to_nawal(wi), "english": NAWAL_EN[idx_to_nawal(wi)], "meaning": NAWAL_MEANING[idx_to_nawal(wi)], "num_meaning": NUMBER_MEANING[wn]},
        "east": {"number": en, "nawal": idx_to_nawal(ei), "english": NAWAL_EN[idx_to_nawal(ei)], "meaning": NAWAL_MEANING[idx_to_nawal(ei)], "num_meaning": NUMBER_MEANING[en]},
    }
