
import "dotenv/config";
import express from "express";
import cors from "cors";
import mysql from "mysql2/promise";
import { randomUUID } from "node:crypto";
import { refreshMarketPrices, getPriceReferences, calculateFinancials } from "./marketService.js";

import {
    generateAIRecommendations
} from "./aiService.js";

const app = express();

app.use(cors({
    origin:
        process.env.FRONTEND_ORIGIN ||
        "http://localhost:5173"
}));

app.use(express.json({ limit: "32kb" }));

// ========================================
// DATABASE
// ========================================

const db = mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME || "nerv-ai",
    connectionLimit: 5
});

const query = async (sql, args = []) =>
    (await db.execute(sql, args))[0];

const profile = crop =>
    typeof crop.profile === "string"
        ? JSON.parse(crop.profile)
        : crop.profile || {};

const view = crop => ({
    name: crop.crop_name,
    season: crop.season,
    overview: crop.description,
    water: crop.water_requirement,
    ...profile(crop)
});

// ========================================
// HEALTH API
// ========================================

app.get("/api/health", async (req, res) => {

    await query("SELECT 1");

    res.json({
        status: "ok",
        database: "connected",
        aiProvider: "Groq",
        aiConfigured: Boolean(process.env.GROQ_API_KEY),
        aiModel:
            process.env.GROQ_MODEL ||
            "openai/gpt-oss-120b",
        recommendationEngine: "AI decision engine"
    });
});

// ========================================
// CROPS API
// ========================================

app.get("/api/crops", async (req, res) => {

    const crops = await query(
        "SELECT * FROM crops ORDER BY crop_name"
    );

    res.json(crops.map(view));
});

// ========================================
// SOIL API
// ========================================

app.get("/api/soil", async (req, res) => {

    const soils = await query(`
        SELECT
            soil_name AS name,
            description,
            suitable_crops AS crops,
            water_retention AS water
        FROM soil
        ORDER BY soil_name
    `);

    res.json(soils);
});

// ========================================
// MARKET API
// ========================================

app.post("/api/market/refresh", async (req, res) => {
  const result = await refreshMarketPrices(db);

  res
    .status(result.status === "error" ? 502 : 200)
    .json(result);
});

app.get("/api/market", async (req, res) => {

    const prices = await query(`
        SELECT
            p.price_id,
            c.crop_name AS crop,
            m.mandi_name AS mandi,
            m.district,
            m.state,
            p.variety,
            p.grade,
            p.min_price,
            p.max_price,
            p.modal_price,
            DATE_FORMAT(p.price_date, '%Y-%m-%d') AS price_date,
            p.source
        FROM mandi_prices p
        JOIN crops c
            ON c.crop_id = p.crop_id
        JOIN mandis m
            ON m.mandi_id = p.mandi_id
        ORDER BY p.price_date DESC
        LIMIT 5000
    `);

    res.json(prices);
});

// ========================================
// AI CROP RECOMMENDATION API
// ========================================

app.post("/api/recommendations", async (req, res) => {

    const f = req.body || {};
    const area = Number(f.landArea);

    const required = [
        "farmerName",
        "state",
        "district",
        "soilType",
        "month",
        "irrigation",
        "waterAvailability",
        "farmingGoal"
    ];

    if (
        required.some(k =>
            typeof f[k] !== "string" ||
            !f[k].trim() ||
            f[k].length > 100
        ) ||
        !Number.isFinite(area) ||
        area <= 0 ||
        area > 100000
    ) {
        return res.status(400).json({
            error:
                "Complete farm details and enter a positive land area."
        });
    }

    if (f.state !== "Madhya Pradesh") {

        return res.status(400).json({
            error:
                "This demo supports Madhya Pradesh only."
        });
    }

    // Validate planting month.

    const months = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];

    if (!months.includes(f.month)) {

        return res.status(400).json({
            error: "Invalid planting month"
        });
    }

    // Validate soil measurements.

    for (const k of [
        "soilPH",
        "nitrogen",
        "phosphorus",
        "potassium"
    ]) {

        if (
            f[k] != null &&
            f[k] !== "" &&
            (
                !["string", "number"]
                    .includes(typeof f[k]) ||
                !Number.isFinite(Number(f[k])) ||
                Number(f[k]) < 0 ||
                (
                    k === "soilPH" &&
                    Number(f[k]) > 14
                )
            )
        ) {
            return res.status(400).json({
                error: `Invalid ${k}`
            });
        }
    }

    // Validate soil type.

    const soils = await query(
        `SELECT soil_type_id
         FROM soil
         WHERE LOWER(soil_name) = LOWER(?)`,
        [f.soilType]
    );

    if (!soils.length) {

        return res.status(400).json({
            error: "Unknown soil type"
        });
    }

    const water = {
        Low: 1,
        Moderate: 2,
        High: 3
    };

    if (!Object.hasOwn(water, f.waterAvailability)) {

        return res.status(400).json({
            error: "Invalid water availability"
        });
    }

    const budget = f.budget;
    if (typeof budget !== "number" || !Number.isSafeInteger(budget) || budget <= 0) {
        return res.status(400).json({ error: "Enter a positive whole-rupee total cultivation budget." });
    }

    // ========================================
    // LOAD COMPLETE CROP CATALOG
    // ========================================

    const crops = await query(
        "SELECT * FROM crops ORDER BY crop_id"
    );

    const references = await getPriceReferences(db, f.state, f.district);

    const catalog = crops.map(c => {

        const p = profile(c);

        const constraintIssues = [];

        const validCost =
            Number.isFinite(p.cost) &&
            p.cost >= 0;

        const totalCost =
            validCost ? p.cost * area : null;

        // These are eligibility constraints,
        // not the final recommendation ranking.

        if (
            !Array.isArray(p.months) ||
            !p.months.includes(f.month)
        ) {
            constraintIssues.push(
                "Planting month does not match catalog"
            );
        }

        if (
            !Array.isArray(p.soils) ||
            !p.soils.some(s =>
                s.toLowerCase() ===
                f.soilType.toLowerCase()
            )
        ) {
            constraintIssues.push(
                "Soil type does not match catalog"
            );
        }

        if (
            ![1, 2, 3].includes(p.waterLevel) ||
            p.waterLevel > water[f.waterAvailability]
        ) {
            constraintIssues.push(
                "Insufficient or unknown water availability"
            );
        }

        if (!validCost) {

            constraintIssues.push(
                "Cultivation cost unavailable"
            );

        } else if (totalCost > budget) {

            constraintIssues.push(
                "Estimated investment exceeds budget"
            );
        }

        const eligible =
            constraintIssues.length === 0;

        // Retain the old demo score for
        // frontend compatibility and fallback.
        // AI does not use it to determine ranking.

        const ruleScore =
            70 +
            (
                p.waterLevel === water[f.waterAvailability]
                    ? 10
                    : 5
            ) +
            (
                f.farmingGoal === "Low investment" &&
                validCost
                    ? Math.max(0, 20 - p.cost / 1000)
                    : 10
            );

        const financials = calculateFinancials(p, area, references.get(c.crop_id));

        return {
            ...view(c),
            financials,

            cropId: c.crop_id,

            eligible,

            constraintIssues,

            score:
                `${Math.round(
                    Math.min(100, ruleScore)
                )}%`,

            reason:
                "Matches demonstration planting month, soil, water and budget rules.",

            investment:
                validCost
                    ? `₹${Math.round(totalCost)
                        .toLocaleString("en-IN")} total (demo)`
                    : "Unavailable",

            profit:
                financials.marginDisplay,

            revenue:
                financials.revenueDisplay,

            selectionMethod: "rule-based"
        };
    });

    // ========================================
    // PREPARE FALLBACK RECOMMENDATIONS
    // ========================================

    const fallbackResults = catalog
        .filter(crop => crop.eligible)
        .sort(
            (a, b) => {
                if (f.farmingGoal === "Maximum profit") {
                    const x = a.financials.marginLow ?? -Infinity;
                    const y = b.financials.marginLow ?? -Infinity;
                    if (x !== y) return y - x;
                }
                return parseInt(b.score) - parseInt(a.score);
            }
        )
        .slice(0, 3)
        .map((crop, index) => ({
            ...crop,
            rank: index + 1
        }));

    console.log(
        "[NERV] Catalog size:",
        catalog.length
    );

    console.log(
        "[NERV] Eligible crops:",
        catalog.filter(c => c.eligible)
            .map(c => c.name)
    );

    console.log(
        "[NERV] Rule-based ranking:",
        fallbackResults.map(c => c.name)
    );

    // ========================================
    // AI SELECTION AND RANKING
    // ========================================

    let aiResponse;

    if (fallbackResults.length === 0) {

        // No eligible crops.
        // Avoid wasting an API request.

        aiResponse = {
            results: [],
            aiStatus: "not-needed",
            selectionMethod: "rule-based",
            summary:
                "No catalog crops meet the selected constraints."
        };

    } else {

        aiResponse = await generateAIRecommendations(
            f,
            catalog,
            fallbackResults
        );
    }

    const results = aiResponse.results;

    const aiStatus = aiResponse.aiStatus;

    const aiUsed =
        aiResponse.selectionMethod === "ai";

    console.log(
        "[NERV] Final ranking:",
        results.map(c => c.name)
    );

    // ========================================
    // SAVE RECOMMENDATIONS
    // ========================================

    const requestId = randomUUID();
    const farmerId = randomUUID();
    const farmId = randomUUID();

    const conn = await db.getConnection();

    try {

        await conn.beginTransaction();

        await conn.execute(
            `INSERT INTO farmer
                (farmer_id, full_name)
             VALUES (?, ?)`,
            [
                farmerId,
                f.farmerName
            ]
        );

        await conn.execute(
            `INSERT INTO farm
                (
                    farm_id,
                    farmer_id,
                    state,
                    district,
                    soil_type_id,
                    input_snapshot
                )
             VALUES (?, ?, ?, ?, ?, ?)`,
            [
                farmId,
                farmerId,
                f.state,
                f.district,
                soils[0].soil_type_id,
                JSON.stringify(f)
            ]
        );

        for (const r of results) {

            await conn.execute(
                `INSERT INTO recommendations
                    (
                        recommendation_id,
                        request_id,
                        farm_id,
                        crop_id,
                        suitability_score,
                        estimated_investment,
                        estimated_selling_price,
                        estimated_revenue,
                        estimated_profit,
                        risk_level,
                        recommendation_reason
                    )
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    randomUUID(),
                    requestId,
                    farmId,
                    r.cropId,
                    r.score,
                    r.investment,
                    r.financials.pricePerQuintal == null ? null : String(r.financials.pricePerQuintal),
                    r.revenue,
                    r.profit,
                    r.riskLevel || "Unknown",
                    r.reason
                ]
            );
        }

        await conn.commit();

        console.log(
            "[MySQL] Recommendations saved"
        );

    } catch (error) {

        await conn.rollback();

        throw error;

    } finally {

        conn.release();
    }

    // ========================================
    // RETURN FINAL RESULTS
    // ========================================

    res.json({
        requestId,

        results,

        aiStatus,

        selectionMethod:
            aiResponse.selectionMethod,

        aiSummary:
            aiResponse.summary,

        aiProvider:
            aiUsed ? "Groq" : null,

        aiModel:
            aiUsed
                ? (
                    process.env.GROQ_MODEL ||
                    "openai/gpt-oss-120b"
                )
                : null,

        notice:
            "AI-assisted demonstration recommendations. Financial scenarios combine recent reported mandi prices with unvalidated catalog yields and costs; not harvest forecasts. Not validated agronomic advice."
    });
});

// ========================================
// ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {

    console.error("[Server]", err.message);

    res.status(
        err.status === 400 ? 400 : 500
    ).json({
        error:
            "Request failed; check backend terminal and database setup."
    });
});

// ========================================
// START SERVER
// ========================================

const PORT = Number(process.env.PORT || 5000);

app.listen(PORT, "127.0.0.1", () => {

    console.log("================================");
    console.log("NERV AI Backend V3");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("Database: MySQL");

    console.log(
        "Groq API:",
        process.env.GROQ_API_KEY
            ? "Configured"
            : "Not configured"
    );

    console.log(
        "AI Model:",
        process.env.GROQ_MODEL ||
        "openai/gpt-oss-120b"
    );

    console.log(
        "Engine: Market-aware AI Selection and Ranking"
    );

    console.log("================================");
});
