
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");

require("dotenv").config({
  path: path.join(__dirname, ".env")
});

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

if (!MONGODB_URI) {
  console.error("MONGODB_URI is missing from server/.env");
  process.exit(1);
}

// MongoDB connection
const client = new MongoClient(MONGODB_URI, {
  tls: true,
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 30000,
  socketTimeoutMS: 45000,
  maxPoolSize: 5,
  minPoolSize: 0,
  retryReads: true,
  retryWrites: true
});

let recordsCollection;

const dataFile = path.join(__dirname, "data", "records.json");

const cleanMaterials = [
  "Clean cardboard",
  "Clean paper",
  "Clean glass",
  "Clean plastic",
  "Clean metal"
];

// Find record
async function getRecord(id) {
  return recordsCollection.findOne({ id });
}

// Save record
async function saveRecord(record) {
  const { _id, ...recordData } = record;

  await recordsCollection.updateOne(
    { id: record.id },
    { $set: recordData }
  );

  return getRecord(record.id);
}

// Migrate old JSON data once
async function migrateLegacyRecords() {
  const count = await recordsCollection.countDocuments();

  if (count > 0) {
    console.log("Existing MongoDB records found. Migration skipped.");
    return;
  }

  if (!fs.existsSync(dataFile)) {
    console.log("No old JSON records found.");
    return;
  }

  const raw = fs.readFileSync(dataFile, "utf8")
    .replace(/^\uFEFF/, "");

  const oldRecords = JSON.parse(raw);

  if (!Array.isArray(oldRecords) || oldRecords.length === 0) {
    console.log("No records to migrate.");
    return;
  }

  await recordsCollection.insertMany(oldRecords);

  console.log(`Successfully migrated ${oldRecords.length} records.`);
}

// Home
app.get("/", (req, res) => {
  res.json({
    message: "BioTrack API is running!",
    database: "MongoDB Atlas"
  });
});

// Get all records
app.get("/api/records", async (req, res) => {
  const records = await recordsCollection
    .find({})
    .sort({ createdAt: -1 })
    .toArray();

  res.json(records);
});

// Register waste
app.post("/api/records", async (req, res) => {
  const {
    hospital,
    department,
    material,
    quantity,
    notes
  } = req.body;

  if (
    !hospital?.trim() ||
    !department?.trim() ||
    !material ||
    quantity === "" ||
    !Number.isFinite(Number(quantity)) ||
    Number(quantity) <= 0
  ) {
    return res.status(400).json({
      message: "Invalid registration details."
    });
  }

  const eligible = cleanMaterials.includes(material);

  const record = {
    id: `BT-${Date.now()}`,
    hospital: hospital.trim(),
    department: department.trim(),
    material,
    quantity: Number(quantity),
    notes: notes || "",

    destination: eligible
      ? "Verified recycling partner"
      : "Authorised biomedical waste facility",

    status: eligible
      ? "Eligible for recovery"
      : "Authorised handling required",

    collection: {
      collector: "",
      vehicle: "",
      pickupStatus: "Pending",
      handoverStatus: "Pending",
      assignedAt: null,
      pickedUpAt: null,
      handedOverAt: null
    },

    recovery: null,
    createdAt: new Date().toISOString()
  };

  await recordsCollection.insertOne(record);

  res.status(201).json({
    message: "Registered successfully!",
    record
  });
});

// Assign collector
app.patch("/api/records/:id/assign", async (req, res) => {
  const { collector, vehicle } = req.body;

  if (!collector?.trim() || !vehicle?.trim()) {
    return res.status(400).json({
      message: "Collector and vehicle are required."
    });
  }

  const record = await getRecord(req.params.id);

  if (!record) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  record.collection = {
    ...(record.collection || {}),
    collector: collector.trim(),
    vehicle: vehicle.trim(),
    pickupStatus: "Assigned",
    handoverStatus: "Pending",
    assignedAt: new Date().toISOString()
  };

  const updated = await saveRecord(record);

  res.json({
    message: "Collector assigned!",
    record: updated
  });
});

// Confirm pickup
app.patch("/api/records/:id/pickup", async (req, res) => {
  const record = await getRecord(req.params.id);

  if (!record) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  if (!record.collection?.collector) {
    return res.status(400).json({
      message: "Assign a collector first."
    });
  }

  record.collection.pickupStatus = "Picked Up";
  record.collection.pickedUpAt = new Date().toISOString();

  const updated = await saveRecord(record);

  res.json({
    message: "Pickup confirmed!",
    record: updated
  });
});

// Confirm handover
app.patch("/api/records/:id/handover", async (req, res) => {
  const record = await getRecord(req.params.id);

  if (!record) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  if (record.collection?.pickupStatus !== "Picked Up") {
    return res.status(400).json({
      message: "Confirm pickup before handover."
    });
  }

  record.collection.handoverStatus = "Handed Over";
  record.collection.handedOverAt = new Date().toISOString();

  const updated = await saveRecord(record);

  res.json({
    message: "Handover confirmed!",
    record: updated
  });
});

// Record material recovery
app.patch("/api/records/:id/recovery", async (req, res) => {
  const { recoveredQuantity, residueQuantity } = req.body;

  const recovered = Number(recoveredQuantity);
  const residue = Number(residueQuantity);

  if (
    recoveredQuantity === "" ||
    residueQuantity === "" ||
    !Number.isFinite(recovered) ||
    !Number.isFinite(residue) ||
    recovered < 0 ||
    residue < 0
  ) {
    return res.status(400).json({
      message: "Enter valid recovery quantities."
    });
  }

  const record = await getRecord(req.params.id);

  if (!record) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  if (record.status !== "Eligible for recovery") {
    return res.status(400).json({
      message: "This batch is not eligible for recovery."
    });
  }

  if (record.collection?.handoverStatus !== "Handed Over") {
    return res.status(400).json({
      message: "Confirm facility handover before recording recovery."
    });
  }

  const input = Number(record.quantity);
  const totalOutput = recovered + residue;

  if (totalOutput <= 0 || totalOutput > input) {
    return res.status(400).json({
      message: "Total output must be greater than zero and cannot exceed input quantity."
    });
  }

  record.recovery = {
    inputQuantity: input,
    recoveredQuantity: recovered,
    residueQuantity: residue,
    unaccountedQuantity: Number(
      (input - totalOutput).toFixed(2)
    ),
    balanceVerified: Math.abs(input - totalOutput) < 0.000001,
    recordedAt: new Date().toISOString()
  };

  const updated = await saveRecord(record);

  res.json({
    message: "Recovery record saved successfully!",
    record: updated
  });
});

// Create product passport
app.post("/api/records/:id/passport", async (req, res) => {
  const {
    productName,
    productQuantity,
    processingMethod,
    recoveryPartner
  } = req.body;

  if (
    !productName?.trim() ||
    !processingMethod?.trim() ||
    !recoveryPartner?.trim() ||
    productQuantity === "" ||
    !Number.isFinite(Number(productQuantity)) ||
    Number(productQuantity) <= 0
  ) {
    return res.status(400).json({
      message: "Enter valid product details."
    });
  }

  const record = await getRecord(req.params.id);

  if (!record) {
    return res.status(404).json({
      message: "Batch not found."
    });
  }

  if (!record.recovery?.balanceVerified) {
    return res.status(400).json({
      message: "A verified recovery record is required."
    });
  }

  if (record.passport) {
    return res.status(400).json({
      message: "A passport already exists for this batch."
    });
  }

  if (
    Number(productQuantity) >
    Number(record.recovery.recoveredQuantity)
  ) {
    return res.status(400).json({
      message: "Product quantity cannot exceed recovered material."
    });
  }

  record.passport = {
    passportId: `BP-${Date.now()}`,
    productName: productName.trim(),
    productQuantity: Number(productQuantity),
    processingMethod: processingMethod.trim(),
    recoveryPartner: recoveryPartner.trim(),
    sourceBatch: record.id,
    sourceHospital: record.hospital,
    sourceMaterial: record.material,
    recoveredQuantity: record.recovery.recoveredQuantity,
    balanceVerified: record.recovery.balanceVerified,
    createdAt: new Date().toISOString()
  };

  const updated = await saveRecord(record);

  res.status(201).json({
    message: "Product passport created successfully!",
    passport: updated.passport
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("BioTrack API error:", err);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    message: "Internal server error. Please try again."
  });
});

// Connect MongoDB and start server
async function startServer() {
  try {
    console.log("Connecting to MongoDB Atlas...");

    await client.connect();

    const db = client.db("biotrack");
    recordsCollection = db.collection("records");

    await recordsCollection.createIndex(
      { id: 1 },
      { unique: true }
    );

    console.log("Connected to MongoDB Atlas!");

    await migrateLegacyRecords();

    app.listen(PORT, () => {
      console.log(`BioTrack API running at http://localhost:${PORT}`);
    });

  } catch (error) {
    console.error("Failed to start BioTrack:", error.message);

    await client.close().catch(() => {});
    process.exit(1);
  }
}

startServer();
