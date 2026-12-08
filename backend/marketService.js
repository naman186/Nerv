
import "dotenv/config";
import { createHash } from "node:crypto";

const API_KEY = process.env.DATA_GOV_API_KEY;

const RESOURCE_ID =
  process.env.DATA_GOV_RESOURCE_ID ||
  "9ef84268-d588-465a-a308-a864a43d0070";

const BASE_URL =
  process.env.DATA_GOV_BASE_URL ||
  "https://api.data.gov.in/resource";

const STATE = "Madhya Pradesh";
const PAGE_SIZE = 500;
const MAX_PAGES = 10;
const CACHE_DURATION = 6 * 60 * 60 * 1000;

let lastSuccessfulRefresh = 0;
let pendingRefresh = null;

// Government commodity names mapped to our crop catalog.

const aliases = {
  wheat: "Wheat",
  mustard: "Mustard",
  "mustard seed": "Mustard",
  "bengal gram(gram)(whole)": "Chickpea",
  "bengal gram (gram) (whole)": "Chickpea",
  "bengal gram": "Chickpea",
  chickpea: "Chickpea",
  gram: "Chickpea",
  soybean: "Soybean",
  soyabean: "Soybean",
  maize: "Maize",
  rice: "Rice",
  cotton: "Cotton",
  "jowar(sorghum)": "Sorghum",
  "jowar (sorghum)": "Sorghum",
  jowar: "Sorghum",
  sorghum: "Sorghum",
  "bajra(pearl millet/cumbu)": "Pearl Millet",
  bajra: "Pearl Millet",
  "pearl millet": "Pearl Millet",
  "arhar (tur/red gram)(whole)": "Pigeon Pea",
  "arhar(tur/red gram)(whole)": "Pigeon Pea",
  arhar: "Pigeon Pea",
  "pigeon pea": "Pigeon Pea",
  "green gram (moong)(whole)": "Green Gram",
  "green gram": "Green Gram",
  moong: "Green Gram",
  "black gram (urd beans)(whole)": "Black Gram",
  "black gram": "Black Gram",
  urad: "Black Gram",
  groundnut: "Groundnut",
  "sesamum(sesame,gingelly,til)": "Sesame",
  sesame: "Sesame",
  "lentil (masur)(whole)": "Lentil",
  lentil: "Lentil",
  masur: "Lentil",
  "barley (jau)": "Barley",
  barley: "Barley",
  "peas(dry)": "Field Pea",
  "field pea": "Field Pea",
  linseed: "Linseed",
};

function normalize(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function clean(value) {
  return String(value ?? "").trim().slice(0, 100);
}

function makeId(prefix, ...values) {
  const hash = createHash("sha256")
    .update(JSON.stringify(values))
    .digest("hex")
    .slice(0, 40);

  return `${prefix}_${hash}`;
}

function parsePrice(value) {
  if (value === null || value === undefined) {
    return null;
  }

  const text = String(value).replace(/,/g, "").trim();

  if (!text) return null;

  const price = Number(text);

  return Number.isFinite(price) && price > 0
    ? price
    : null;
}

function parseDate(value) {
  const text = String(value ?? "").trim();

  let year;
  let month;
  let day;

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(text)) {
    [day, month, year] = text.split("/");
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    [year, month, day] = text.split("-");
  } else {
    return null;
  }

  const result = `${year}-${month}-${day}`;
  const date = new Date(`${result}T00:00:00Z`);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (date.toISOString().slice(0, 10) !== result) {
    return null;
  }

  return result;
}

function normalizeRecord(record) {
  const fields = Object.fromEntries(
    Object.entries(record).map(([key, value]) => [
      key.toLowerCase(),
      value,
    ])
  );

  const commodity = normalize(fields.commodity);
  const cropName = aliases[commodity];

  if (!cropName) return null;

  const state = clean(fields.state);
  const district = clean(fields.district);
  const market = clean(fields.market);
  const variety = clean(fields.variety) || "Unknown";
  const grade = clean(fields.grade) || "Unknown";

  const priceDate = parseDate(fields.arrival_date);
  const minPrice = parsePrice(fields.min_price);
  const maxPrice = parsePrice(fields.max_price);
  const modalPrice = parsePrice(fields.modal_price);

  if (
    normalize(state) !== normalize(STATE) ||
    !district ||
    !market ||
    !priceDate ||
    minPrice === null ||
    maxPrice === null ||
    modalPrice === null ||
    minPrice > maxPrice ||
    modalPrice < minPrice ||
    modalPrice > maxPrice
  ) {
    return null;
  }

  return {
    cropName,
    state,
    district,
    market,
    variety,
    grade,
    priceDate,
    minPrice,
    maxPrice,
    modalPrice,
  };
}

async function fetchGovernmentPrices() {
  if (!API_KEY) {
    throw new Error("DATA_GOV_API_KEY is missing.");
  }

  const records = [];
  let truncated = false;

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(
      `${BASE_URL}/${RESOURCE_ID}`
    );

    url.searchParams.set("api-key", API_KEY);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", String(PAGE_SIZE));
    url.searchParams.set(
      "offset",
      String(page * PAGE_SIZE)
    );

    url.searchParams.set("filters[state]", STATE);

    console.log(
      `[Market] Fetching government data, page ${page + 1}`
    );

    let response;

    try {
      response = await fetch(url, {
        signal: AbortSignal.timeout(20000),
        headers: {
          Accept: "application/json",
        },
      });
    } catch {
      throw new Error(
        "Government API connection failed or timed out."
      );
    }

    if (!response.ok) {
      throw new Error(
        `Government API returned HTTP ${response.status}`
      );
    }

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error(
        "Government API returned an invalid JSON response."
      );
    }

    if (!Array.isArray(data.records)) {
      throw new Error(
        "Government API did not return a records array."
      );
    }

    records.push(...data.records);

    if (data.records.length < PAGE_SIZE) {
      break;
    }

    if (
      Number(data.total) > 0 &&
      records.length >= Number(data.total)
    ) {
      break;
    }

    if (page === MAX_PAGES - 1) {
      truncated = true;
    }
  }

  console.log(
    `[Market] Received ${records.length} government records`
  );

  return { records, truncated };
}

async function saveMarketPrices(db, records) {
  const [crops] = await db.execute(
    "SELECT crop_id, crop_name FROM crops"
  );

  const cropMap = new Map(
    crops.map((crop) => [
      normalize(crop.crop_name),
      crop.crop_id,
    ])
  );

  const conn = await db.getConnection();

  let saved = 0;
  let skipped = 0;

  try {
    await conn.beginTransaction();

    for (const rawRecord of records) {
      const record = normalizeRecord(rawRecord);

      if (!record) {
        skipped++;
        continue;
      }

      const cropId = cropMap.get(
        normalize(record.cropName)
      );

      if (!cropId) {
        skipped++;
        continue;
      }

      const mandiId = makeId(
        "mandi",
        normalize(record.state),
        normalize(record.district),
        normalize(record.market)
      );

      const priceId = makeId(
        "price",
        mandiId,
        cropId,
        normalize(record.variety),
        normalize(record.grade),
        record.priceDate
      );

      await conn.execute(
        `
        INSERT INTO mandis
          (mandi_id, mandi_name, state, district)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          mandi_name = VALUES(mandi_name),
          district = VALUES(district)
        `,
        [
          mandiId,
          record.market,
          record.state,
          record.district,
        ]
      );

      await conn.execute(
        `
        INSERT INTO mandi_prices
        (
          price_id,
          mandi_id,
          crop_id,
          variety,
          grade,
          min_price,
          max_price,
          modal_price,
          price_date,
          source
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          min_price = VALUES(min_price),
          max_price = VALUES(max_price),
          modal_price = VALUES(modal_price),
          source = VALUES(source)
        `,
        [
          priceId,
          mandiId,
          cropId,
          record.variety,
          record.grade,
          record.minPrice,
          record.maxPrice,
          record.modalPrice,
          record.priceDate,
          "AGMARKNET / data.gov.in",
        ]
      );

      saved++;
    }

    await conn.commit();

    console.log(`[Market] Processed: ${saved}`);
    console.log(`[Market] Skipped: ${skipped}`);

    return { saved, skipped };
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

export async function refreshMarketPrices(
  db,
  force = false
) {
  if (pendingRefresh) {
    return pendingRefresh;
  }

  if (
    !force &&
    Date.now() - lastSuccessfulRefresh <
      CACHE_DURATION
  ) {
    return {
      status: "cached",
      message: "Using recently refreshed market data.",
    };
  }

  pendingRefresh = (async () => {
    try {
      const { records, truncated } =
        await fetchGovernmentPrices();

      if (!records.length) {
        return {
          status: "empty",
          message: "No market records were returned.",
          saved: 0,
        };
      }

      const result = await saveMarketPrices(
        db,
        records
      );

      if (result.saved === 0) {
        return {
          status: "empty",
          message: "No valid matching crop records.",
          ...result,
        };
      }

      lastSuccessfulRefresh = Date.now();

      return {
        status: "success",
        fetched: records.length,
        truncated,
        ...result,
        refreshedAt: new Date().toISOString(),
      };
    } catch (error) {
      // Avoid logging request URLs containing the API key.

      const message = String(error.message)
        .split(API_KEY || "__NO_KEY__")
        .join("[REDACTED]");

      console.error("[Market] Refresh failed:", message);

      return {
        status: "error",
        message:
          "Market refresh failed. Previously stored prices are preserved.",
      };
    }
  })();

  try {
    return await pendingRefresh;
  } finally {
    pendingRefresh = null;
  }
}


// Recent price references: latest available day per crop and geographic scope.
export async function getPriceReferences(db, state, district) {
  const [rows] = await db.execute(`
    SELECT p.crop_id, m.district, p.mandi_id,
           DATE_FORMAT(p.price_date, '%Y-%m-%d') AS day,
           p.modal_price
    FROM mandi_prices p JOIN mandis m ON m.mandi_id = p.mandi_id
    WHERE LOWER(m.state) = LOWER(?)
      AND p.source = 'AGMARKNET / data.gov.in'
      AND p.price_date BETWEEN DATE_SUB(DATE(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30')), INTERVAL 7 DAY)
                           AND DATE(CONVERT_TZ(UTC_TIMESTAMP(), '+00:00', '+05:30'))
      AND p.modal_price > 0
    ORDER BY p.price_date DESC, p.price_id
  `, [state]);
  const median = values => {
    const sorted = [...values].sort((a,b) => a-b);
    const i = Math.floor(sorted.length / 2);
    return sorted.length % 2 ? sorted[i] : (sorted[i-1] + sorted[i])/2;
  };
  const groups = new Map();
  for (const row of rows) {
    if (!groups.has(row.crop_id)) groups.set(row.crop_id, []);
    groups.get(row.crop_id).push(row);
  }
  const result = new Map();
  for (const [id, group] of groups) {
    const local = group.filter(r => normalize(r.district) === normalize(district));
    const pool = local.length ? local : group;
    const date = pool[0].day;
    const recent = pool.filter(r => r.day === date);
    const markets = new Map();
    for (const row of recent) {
      const price = Number(row.modal_price);
      if (!Number.isFinite(price) || price <= 0) continue;
      if (!markets.has(row.mandi_id)) markets.set(row.mandi_id, []);
      markets.get(row.mandi_id).push(price);
    }
    if (!markets.size) continue;
    result.set(id, {
      pricePerQuintal: Math.round(median([...markets.values()].map(median))),
      scope: local.length ? 'district' : 'state',
      location: local.length ? district : state,
      date, marketCount: markets.size, observationCount: recent.length,
      source: 'AGMARKNET / data.gov.in', method: 'median of mandi medians'
    });
  }
  return result;
}

export function calculateFinancials(profile, area, reference) {
  const unavailable = { ...(reference || {}), revenueDisplay: 'Unavailable', marginDisplay: 'Unavailable', marginLow: null, status: 'unavailable' };
  const match = String(profile.yield || '').match(/^(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)\s*quintals?\s*\/\s*acre\b/i);
  if (!reference || !match || !Number.isFinite(profile.cost) || profile.cost < 0) return unavailable;
  const low = Number(match[1]), high = Number(match[2]);
  if (low <= 0 || high < low) return unavailable;
  const cost = profile.cost * area;
  const revenueLow = Math.round(low * area * reference.pricePerQuintal);
  const revenueHigh = Math.round(high * area * reference.pricePerQuintal);
  const marginLow = Math.round(revenueLow - cost), marginHigh = Math.round(revenueHigh - cost);
  const money = n => (n < 0 ? '-₹' : '₹') + Math.abs(n).toLocaleString('en-IN');
  const range = (a,b) => `${money(a)} – ${money(b)} (demo)`;
  return { ...reference, status: 'scenario', totalCost: cost, revenueLow, revenueHigh, marginLow, marginHigh,
    revenueDisplay: range(revenueLow,revenueHigh), marginDisplay: range(marginLow,marginHigh),
    notice: 'Synthetic yield and cost; current wholesale reference, not harvest forecast or net profit.' };
}
