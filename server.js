const express = require("express");
const cors = require("cors");
const path = require("path");
const { MongoClient } = require("mongodb");
const { MongoMemoryServer } = require("mongodb-memory-server");
const seedData = require("./seedData");
const exercises = require("./exercises");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let mongod = null;
let client = null;
let db = null;

/**
 * Initialize MongoDB connection (In-Memory or Remote URI)
 */
async function initDatabase() {
  try {
    let uri = process.env.MONGO_URI;
    if (!uri) {
      console.log("Initializing In-Memory MongoDB Server...");
      mongod = await MongoMemoryServer.create();
      uri = mongod.getUri();
      console.log("In-Memory Mongo Server running at:", uri);
    }

    client = new MongoClient(uri);
    await client.connect();
    db = client.db("aggregation_practice");
    console.log("Connected to MongoDB Database: aggregation_practice");

    await seedDatabase();
  } catch (err) {
    console.error("Failed to initialize database:", err);
  }
}

/**
 * Seed all collections with initial data
 */
async function seedDatabase() {
  if (!db) return;

  const domains = Object.keys(seedData);
  for (const domain of domains) {
    const collections = seedData[domain];
    for (const [colName, docs] of Object.entries(collections)) {
      const col = db.collection(colName);
      await col.deleteMany({});
      if (docs.length > 0) {
        await col.insertMany(docs);
      }
    }
  }
  console.log("All sample collections successfully seeded!");
}

// Helper to convert extended JSON strings/dates if needed
function parseJSONPipeline(pipelineStringOrObj) {
  let parsed = typeof pipelineStringOrObj === "string" ? JSON.parse(pipelineStringOrObj) : pipelineStringOrObj;
  
  // Recursively parse ISO date strings into Date objects
  function reviveDates(obj) {
    if (obj === null || obj === undefined) return obj;
    if (typeof obj === "string") {
      const dateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/;
      if (dateRegex.test(obj)) return new Date(obj);
      return obj;
    }
    if (Array.isArray(obj)) return obj.map(reviveDates);
    if (typeof obj === "object") {
      const copy = {};
      for (const [k, v] of Object.entries(obj)) {
        copy[k] = reviveDates(v);
      }
      return copy;
    }
    return obj;
  }

  return reviveDates(parsed);
}

// API Routes

// System Status & Info
app.get("/api/status", async (req, res) => {
  try {
    const cols = await db.listCollections().toArray();
    res.json({
      status: "online",
      database: "aggregation_practice",
      collections: cols.map((c) => c.name),
      isInMemory: !process.env.MONGO_URI
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset Database Seed
app.post("/api/reset", async (req, res) => {
  try {
    await seedDatabase();
    res.json({ message: "Database successfully reset and re-seeded." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Collection Raw Data
app.get("/api/data/:collection", async (req, res) => {
  try {
    const { collection } = req.params;
    const limit = parseInt(req.query.limit) || 100;
    const docs = await db.collection(collection).find({}).limit(limit).toArray();
    res.json({ collection, count: docs.length, data: docs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Exercises List
app.get("/api/exercises", (req, res) => {
  res.json(exercises);
});

// Execute Custom Aggregation Pipeline
app.post("/api/aggregate", async (req, res) => {
  try {
    const { collection, pipeline } = req.body;
    if (!collection) return res.status(400).json({ error: "Collection name is required." });
    if (!Array.isArray(pipeline)) return res.status(400).json({ error: "Pipeline must be an array of stages." });

    const parsedPipeline = parseJSONPipeline(pipeline);
    const startTime = Date.now();
    const result = await db.collection(collection).aggregate(parsedPipeline).toArray();
    const executionTimeMs = Date.now() - startTime;

    res.json({
      collection,
      stageCount: parsedPipeline.length,
      resultCount: result.length,
      executionTimeMs,
      data: result
    });
  } catch (err) {
    res.status(400).json({ error: "Aggregation Error: " + err.message });
  }
});

// Debug Stage-by-Stage Aggregation Pipeline
app.post("/api/aggregate/debug", async (req, res) => {
  try {
    const { collection, pipeline } = req.body;
    if (!collection) return res.status(400).json({ error: "Collection name is required." });
    if (!Array.isArray(pipeline)) return res.status(400).json({ error: "Pipeline must be an array of stages." });

    const parsedPipeline = parseJSONPipeline(pipeline);
    const stagesBreakdown = [];

    // Initial input sample
    const initialInput = await db.collection(collection).find({}).limit(10).toArray();
    stagesBreakdown.push({
      stageIndex: 0,
      stageName: "Initial Input (First 10 docs)",
      pipelineSoFar: [],
      resultCount: initialInput.length,
      data: initialInput
    });

    // Execute progressively stage by stage
    for (let i = 0; i < parsedPipeline.length; i++) {
      const subPipeline = parsedPipeline.slice(0, i + 1);
      const output = await db.collection(collection).aggregate(subPipeline).toArray();
      stagesBreakdown.push({
        stageIndex: i + 1,
        stageName: `Stage ${i + 1}: ${Object.keys(parsedPipeline[i])[0]}`,
        stageDefinition: parsedPipeline[i],
        resultCount: output.length,
        data: output
      });
    }

    res.json({
      collection,
      totalStages: parsedPipeline.length,
      stagesBreakdown
    });
  } catch (err) {
    res.status(400).json({ error: "Pipeline Debug Error: " + err.message });
  }
});

// Check Exercise Solution
app.post("/api/exercises/:id/check", async (req, res) => {
  try {
    const { id } = req.params;
    const { pipeline } = req.body;

    const ex = exercises.find((e) => e.id === id);
    if (!ex) return res.status(404).json({ error: "Exercise not found." });

    const userParsedPipeline = parseJSONPipeline(pipeline);

    // Run user pipeline
    const userResult = await db.collection(ex.collection).aggregate(userParsedPipeline).toArray();

    // Run official solution pipeline
    const expectedResult = await db.collection(ex.collection).aggregate(ex.solutionPipeline).toArray();

    // Simple JSON match comparison
    const userJson = JSON.stringify(userResult);
    const expectedJson = JSON.stringify(expectedResult);

    const isMatch = userJson === expectedJson;

    res.json({
      isCorrect: isMatch,
      userResultCount: userResult.length,
      expectedResultCount: expectedResult.length,
      userResult,
      expectedResult: isMatch ? null : expectedResult,
      message: isMatch
        ? "🎉 Outstanding! Your aggregation pipeline produced the exact expected output!"
        : "Output did not match expected solution. Compare your output with the expected output."
    });
  } catch (err) {
    res.status(400).json({ error: "Validation Error: " + err.message });
  }
});

// Start Server
app.listen(PORT, async () => {
  await initDatabase();
  console.log(`====================================================`);
  console.log(`🚀 MongoDB Aggregation Practice Server running!`);
  console.log(`🌐 Dashboard URL: http://localhost:${PORT}`);
  console.log(`====================================================`);
});
