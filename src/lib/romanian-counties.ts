/**
 * Romanian Counties (Județe) & Auto-Detection Utilities
 * Ensures couriers (FAN Courier, Sameday, Cargus, Poșta Română) receive valid county/province and postal code.
 */

export const ROMANIAN_COUNTIES: Record<string, string> = {
  "alba": "Alba",
  "arad": "Arad",
  "arges": "Argeș",
  "bacau": "Bacău",
  "bihor": "Bihor",
  "bistrita-nasaud": "Bistrița-Năsăud",
  "bistrita nasaud": "Bistrița-Năsăud",
  "bistrita": "Bistrița-Năsăud",
  "botosani": "Botoșani",
  "braila": "Brăila",
  "brasov": "Brașov",
  "bucuresti": "București",
  "sector 1": "București",
  "sector 2": "București",
  "sector 3": "București",
  "sector 4": "București",
  "sector 5": "București",
  "sector 6": "București",
  "sectorul 1": "București",
  "sectorul 2": "București",
  "sectorul 3": "București",
  "sectorul 4": "București",
  "sectorul 5": "București",
  "sectorul 6": "București",
  "buzau": "Buzău",
  "calarasi": "Călărași",
  "caras-severin": "Caraș-Severin",
  "caras severin": "Caraș-Severin",
  "cluj": "Cluj",
  "constanta": "Constanța",
  "covasna": "Covasna",
  "dambovita": "Dâmbovița",
  "dolj": "Dolj",
  "galati": "Galați",
  "giurgiu": "Giurgiu",
  "gorj": "Gorj",
  "harghita": "Harghita",
  "hunedoara": "Hunedoara",
  "ialomita": "Ialomița",
  "iasi": "Iași",
  "ilfov": "Ilfov",
  "maramures": "Maramureș",
  "mehedinti": "Mehedinți",
  "mures": "Mureș",
  "neamt": "Neamț",
  "olt": "Olt",
  "prahova": "Prahova",
  "salaj": "Sălaj",
  "satu mare": "Satu Mare",
  "sibiu": "Sibiu",
  "suceava": "Suceava",
  "teleorman": "Teleorman",
  "timis": "Timiș",
  "tulcea": "Tulcea",
  "valcea": "Vâlcea",
  "vaslui": "Vaslui",
  "vrancea": "Vrancea"
};

/**
 * Key Romanian cities mapped to county & standard postal code
 */
export const CITY_TO_COUNTY_MAP: Record<string, { county: string; defaultZip: string }> = {
  // Bihor
  "oradea": { county: "Bihor", defaultZip: "410001" },
  "salonta": { county: "Bihor", defaultZip: "415500" },
  "marghita": { county: "Bihor", defaultZip: "415300" },
  "beius": { county: "Bihor", defaultZip: "415200" },
  "alesd": { county: "Bihor", defaultZip: "415100" },

  // București & Ilfov
  "bucuresti": { county: "București", defaultZip: "010011" },
  "popesti leordeni": { county: "Ilfov", defaultZip: "077160" },
  "popesti-leordeni": { county: "Ilfov", defaultZip: "077160" },
  "voluntari": { county: "Ilfov", defaultZip: "077190" },
  "otopeni": { county: "Ilfov", defaultZip: "075100" },
  "chiajna": { county: "Ilfov", defaultZip: "077040" },
  "bragadiru": { county: "Ilfov", defaultZip: "077025" },
  "magurele": { county: "Ilfov", defaultZip: "077125" },
  "pantelimon": { county: "Ilfov", defaultZip: "077145" },
  "buftea": { county: "Ilfov", defaultZip: "070000" },
  "chitila": { county: "Ilfov", defaultZip: "077045" },
  "corbeanca": { county: "Ilfov", defaultZip: "077065" },
  "snagov": { county: "Ilfov", defaultZip: "077165" },
  "mogosoaia": { county: "Ilfov", defaultZip: "077135" },
  "afumati": { county: "Ilfov", defaultZip: "077010" },

  // Cluj
  "cluj-napoca": { county: "Cluj", defaultZip: "400001" },
  "cluj napoca": { county: "Cluj", defaultZip: "400001" },
  "cluj": { county: "Cluj", defaultZip: "400001" },
  "turda": { county: "Cluj", defaultZip: "401100" },
  "floresti": { county: "Cluj", defaultZip: "407280" },
  "dej": { county: "Cluj", defaultZip: "405200" },
  "campia turzii": { county: "Cluj", defaultZip: "405100" },

  // Timiș
  "timisoara": { county: "Timiș", defaultZip: "300001" },
  "lugoj": { county: "Timiș", defaultZip: "305500" },
  "giroc": { county: "Timiș", defaultZip: "307221" },
  "dumbravita": { county: "Timiș", defaultZip: "307160" },

  // Iași
  "iasi": { county: "Iași", defaultZip: "700001" },
  "pascani": { county: "Iași", defaultZip: "705200" },
  "miroslava": { county: "Iași", defaultZip: "707305" },

  // Constanța
  "constanta": { county: "Constanța", defaultZip: "900001" },
  "mangalia": { county: "Constanța", defaultZip: "905500" },
  "navodari": { county: "Constanța", defaultZip: "905900" },
  "medgidia": { county: "Constanța", defaultZip: "905600" },
  "mamaia": { county: "Constanța", defaultZip: "900001" },

  // Brașov
  "brasov": { county: "Brașov", defaultZip: "500001" },
  "fagaras": { county: "Brașov", defaultZip: "505200" },
  "sacele": { county: "Brașov", defaultZip: "505600" },
  "rasnov": { county: "Brașov", defaultZip: "505400" },

  // Prahova
  "ploiesti": { county: "Prahova", defaultZip: "100001" },
  "campina": { county: "Prahova", defaultZip: "105600" },
  "sinaia": { county: "Prahova", defaultZip: "106100" },

  // Dolj
  "craiova": { county: "Dolj", defaultZip: "200001" },
  "bailesti": { county: "Dolj", defaultZip: "205100" },

  // Galați
  "galati": { county: "Galați", defaultZip: "800001" },
  "tecuci": { county: "Galați", defaultZip: "805300" },

  // Brăila
  "braila": { county: "Brăila", defaultZip: "810001" },

  // Argeș
  "pitesti": { county: "Argeș", defaultZip: "110001" },
  "mioveni": { county: "Argeș", defaultZip: "115400" },
  "curtea de arges": { county: "Argeș", defaultZip: "115300" },

  // Sibiu
  "sibiu": { county: "Sibiu", defaultZip: "550001" },
  "medias": { county: "Sibiu", defaultZip: "551001" },
  "selimbar": { county: "Sibiu", defaultZip: "557260" },

  // Bacău
  "bacau": { county: "Bacău", defaultZip: "600001" },
  "onesti": { county: "Bacău", defaultZip: "601001" },

  // Mureș
  "targu mures": { county: "Mureș", defaultZip: "540001" },
  "sighisoara": { county: "Mureș", defaultZip: "545400" },
  "reghin": { county: "Mureș", defaultZip: "545300" },

  // Maramureș
  "baia mare": { county: "Maramureș", defaultZip: "430001" },
  "sighetu marmatiei": { county: "Maramureș", defaultZip: "435500" },

  // Suceava
  "suceava": { county: "Suceava", defaultZip: "720001" },
  "radauti": { county: "Suceava", defaultZip: "725400" },
  "falticeni": { county: "Suceava", defaultZip: "725200" },

  // Arad
  "arad": { county: "Arad", defaultZip: "310001" },

  // Buzău
  "buzau": { county: "Buzău", defaultZip: "120001" },

  // Botoșani
  "botosani": { county: "Botoșani", defaultZip: "710001" },

  // Satu Mare
  "satu mare": { county: "Satu Mare", defaultZip: "440001" },

  // Vâlcea
  "ramnicu valcea": { county: "Vâlcea", defaultZip: "240001" },

  // Dâmbovița
  "targoviste": { county: "Dâmbovița", defaultZip: "130001" },

  // Vrancea
  "focsani": { county: "Vrancea", defaultZip: "620001" },

  // Neamț
  "piatra neamt": { county: "Neamț", defaultZip: "610001" },
  "roman": { county: "Neamț", defaultZip: "611001" },

  // Gorj
  "targu jiu": { county: "Gorj", defaultZip: "210001" },

  // Mehedinți
  "drobeta-turnu severin": { county: "Mehedinți", defaultZip: "220001" },
  "drobeta turnu severin": { county: "Mehedinți", defaultZip: "220001" },

  // Caraș-Severin
  "resita": { county: "Caraș-Severin", defaultZip: "320001" },

  // Hunedoara
  "deva": { county: "Hunedoara", defaultZip: "330001" },
  "hunedoara": { county: "Hunedoara", defaultZip: "331001" },
  "petrosani": { county: "Hunedoara", defaultZip: "332001" },

  // Alba
  "alba iulia": { county: "Alba", defaultZip: "510001" },
  "sebes": { county: "Alba", defaultZip: "515800" },

  // Sălaj
  "zalau": { county: "Sălaj", defaultZip: "450001" },

  // Olt
  "slatina": { county: "Olt", defaultZip: "230001" },

  // Bistrița-Năsăud
  "bistrita": { county: "Bistrița-Năsăud", defaultZip: "420001" },

  // Călărași
  "calarasi": { county: "Călărași", defaultZip: "910001" },

  // Giurgiu
  "giurgiu": { county: "Giurgiu", defaultZip: "080001" },

  // Ialomița
  "slobozia": { county: "Ialomița", defaultZip: "920001" },

  // Vaslui
  "vaslui": { county: "Vaslui", defaultZip: "730001" },
  "barlad": { county: "Vaslui", defaultZip: "731001" },

  // Teleorman
  "alexandria": { county: "Teleorman", defaultZip: "140001" },

  // Tulcea
  "tulcea": { county: "Tulcea", defaultZip: "820001" },

  // Covasna
  "sfantu gheorghe": { county: "Covasna", defaultZip: "520001" },

  // Harghita
  "miercurea ciuc": { county: "Harghita", defaultZip: "530001" },
  "odorheiu secuiesc": { county: "Harghita", defaultZip: "535600" },
};

function normalizeString(str: string): string {
  return (str || '')
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/^(orasul|oras|municipiul|comuna|sat|satul)\s+/i, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Resolves county name and postal code for Romania.
 * Returns valid county string matching courier expectations.
 */
export function resolveRomanianAddress(params: {
  city?: string;
  county?: string;
  addrLine1?: string;
  addrLine2?: string;
  zip?: string;
}): { county: string; zip: string; street: string; houseNumber: string } {
  const normCity = normalizeString(params.city || '');
  const normCounty = normalizeString(params.county || '');
  const normLine2 = normalizeString(params.addrLine2 || '');
  const normLine1 = normalizeString(params.addrLine1 || '');

  let resolvedCounty = '';
  let resolvedZip = (params.zip || '').trim().replace(/[^0-9]/g, '');

  // 1. Direct county match in known counties
  if (normCounty && ROMANIAN_COUNTIES[normCounty]) {
    resolvedCounty = ROMANIAN_COUNTIES[normCounty];
  }

  // 2. County mentioned in line2 or line1
  if (!resolvedCounty && normLine2) {
    for (const [key, val] of Object.entries(ROMANIAN_COUNTIES)) {
      if (normLine2.includes(key)) {
        resolvedCounty = val;
        break;
      }
    }
  }

  // 3. City lookup
  if (!resolvedCounty || !resolvedZip) {
    const cityData = CITY_TO_COUNTY_MAP[normCity];
    if (cityData) {
      if (!resolvedCounty) resolvedCounty = cityData.county;
      if (!resolvedZip || resolvedZip.length < 5) resolvedZip = cityData.defaultZip;
    }
  }

  // 4. Check if city name is actually a county name (e.g. "Cluj", "Brasov", "Sibiu", "Arad")
  if (!resolvedCounty && ROMANIAN_COUNTIES[normCity]) {
    resolvedCounty = ROMANIAN_COUNTIES[normCity];
  }

  // 5. Check if address line 1 has county
  if (!resolvedCounty) {
    for (const [key, val] of Object.entries(ROMANIAN_COUNTIES)) {
      if (normLine1.includes(key)) {
        resolvedCounty = val;
        break;
      }
    }
  }

  // Fallback county
  if (!resolvedCounty) {
    resolvedCounty = params.city ? params.city.trim() : "București";
  }

  // Fallback zip for Romania (6 digits, courier requires valid zip)
  if (!resolvedZip || resolvedZip.length < 4) {
    if (resolvedCounty.toLowerCase().includes("bucure")) resolvedZip = "010011";
    else if (resolvedCounty.toLowerCase().includes("bihor")) resolvedZip = "410001";
    else if (resolvedCounty.toLowerCase().includes("cluj")) resolvedZip = "400001";
    else resolvedZip = "010000";
  }

  // Separate street and houseNumber if possible
  const rawLine1 = (params.addrLine1 || '').trim();
  let street = rawLine1;
  let houseNumber = '';

  const nrMatch = rawLine1.match(/^(.*?)(?:,\s*|\s+)(?:nr\.?|numar\.?|no\.?|#)\s*([0-9a-zA-Z\s\/-]+)$/i) ||
                  rawLine1.match(/^(.*?)(?:,\s*|\s+)([0-9]+[a-zA-Z]?)$/);
  if (nrMatch) {
    street = nrMatch[1].trim();
    houseNumber = nrMatch[2].trim();
  }

  return {
    county: resolvedCounty,
    zip: resolvedZip,
    street: street || rawLine1,
    houseNumber: houseNumber || (params.addrLine2 || '').trim()
  };
}
