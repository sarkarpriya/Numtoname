const express = require("express");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 3000;

const UPSTREAM_BASE = "https://anon-num-info.vercel.app";
const UPSTREAM_KEY = "175num";

// ── Middleware ──────────────────────────────────────────────
app.use(express.json());

// CORS — allow everyone (tune as needed)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, x-api-key");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ── Optional: protect with your own API key ─────────────────
// Set MY_API_KEY env var on Render to enable auth.
// Leave it empty to keep the endpoint public.
function authMiddleware(req, res, next) {
  const myKey = process.env.MY_API_KEY;
  if (!myKey) return next(); // no key set → open access

  const provided = req.headers["x-api-key"] || req.query.key;
  if (provided !== myKey) {
    return res.status(401).json({
      success: false,
      error: "Invalid API key",
      provider: "Golu Sarkar",
    });
  }
  next();
}

// ── Helper ──────────────────────────────────────────────────
function sanitizeNumber(raw) {
  // Strip spaces, dashes, plus — keep digits only
  return String(raw).replace(/\D/g, "");
}

// ── Routes ──────────────────────────────────────────────────

// Health check
app.get("/", (req, res) => {
  res.json({
    service: "NumTrace Pro",
    provider: "Golu Sarkar",
    version: "1.0.0",
    endpoints: {
      lookup: "GET /lookup?num=<mobile_number>",
      health: "GET /health",
    },
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", provider: "Golu Sarkar", uptime: process.uptime() });
});

// Main lookup endpoint
app.get("/lookup", authMiddleware, async (req, res) => {
  const raw = req.query.num;

  if (!raw) {
    return res.status(400).json({
      success: false,
      error: "Missing required query param: num",
      example: "/lookup?num=9876543210",
      provider: "Golu Sarkar",
    });
  }

  const num = sanitizeNumber(raw);

  if (num.length < 7 || num.length > 15) {
    return res.status(400).json({
      success: false,
      error: "Invalid number length. Must be 7–15 digits.",
      provider: "Golu Sarkar",
    });
  }

  try {
    const upstreamURL = `${UPSTREAM_BASE}/name?key=${UPSTREAM_KEY}&num=${num}`;
    const upstream = await fetch(upstreamURL, { timeout: 10000 });

    if (!upstream.ok) {
      return res.status(502).json({
        success: false,
        error: `Upstream error: ${upstream.status}`,
        provider: "Golu Sarkar",
      });
    }

    const data = await upstream.json();
    const params = data?.response?.parameters;
    const results = data?.response?.data;

    if (!params?.success || !results?.length) {
      return res.status(404).json({
        success: false,
        error: "No data found for this number.",
        number: num,
        provider: "Golu Sarkar",
      });
    }

    // Clean branded response
    return res.json({
      success: true,
      provider: "Golu Sarkar",
      service: "NumTrace Pro",
      number: num,
      results: results.map((r) => ({
        name: r.name,
        priority: r.priority ?? null,
      })),
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      error: "Internal server error",
      message: err.message,
      provider: "Golu Sarkar",
    });
  }
});

// 404 fallback
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
    provider: "Golu Sarkar",
  });
});

// ── Start ───────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`NumTrace Pro (Golu Sarkar) running on port ${PORT}`);
});
