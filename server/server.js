
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const dataFolder = path.join(__dirname, "data");
const dataFile = path.join(dataFolder, "records.json");

if (!fs.existsSync(dataFolder)) {
  fs.mkdirSync(dataFolder, { recursive: true });
}

if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, "[]");
}

const readRecords = () =>
  JSON.parse(fs.readFileSync(dataFile, "utf8").replace(/^\uFEFF/, ""));

const saveRecords = (records) =>
  fs.writeFileSync(dataFile, JSON.stringify(records, null, 2));

const cleanMaterials = [
  "Clean cardboard",
  "Clean paper",
  "Clean glass",
  "Clean plastic",
  "Clean metal"
];

app.get("/", (req, res) => {
  res.json({ message: "BioTrack API is running!" });
});

// GET ALL RECORDS
app.get("/api/records", (req, res) => {
  res.json(readRecords());
});

// REGISTER WASTE
app.post("/api/records", (req, res) => {
  const { hospital, department, material, quantity, notes } = req.body;

  if (
    !hospital?.trim() ||
    !department?.trim() ||
    !material ||
    !Number.isFinite(Number(quantity)) ||
    Number(quantity) <= 0
  ) {
    return res.status(400).json({
      message: "Invalid registration details."
    });
  }

  const eligible = cleanMaterials.includes(material);
  const records = readRecords();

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

  records.unshift(record);
  saveRecords(records);

  res.status(201).json({
    message: "Registered successfully!",
    record
  });
});

// ASSIGN COLLECTOR
app.patch("/api/records/:id/assign", (req, res) => {
  const { collector, vehicle } = req.body;

  if (!collector?.trim() || !vehicle?.trim()) {
    return res.status(400).json({
      message: "Collector and vehicle are required."
    });
  }

  const records = readRecords();
  const record = records.find(item => item.id === req.params.id);

  if (!record) {
    return res.status(404).json({ message: "Batch not found." });
  }

  record.collection = {
    ...(record.collection || {}),
    collector: collector.trim(),
    vehicle: vehicle.trim(),
    pickupStatus: "Assigned",
    handoverStatus: "Pending",
    assignedAt: new Date().toISOString()
  };

  saveRecords(records);

  res.json({
    message: "Collector assigned!",
    record
  });
});

// UPDATE PICKUP STATUS
app.patch("/api/records/:id/pickup", (req, res) => {
  const records = readRecords();
  const record = records.find(item => item.id === req.params.id);

  if (!record) {
    return res.status(404).json({ message: "Batch not found." });
  }

  if (!record.collection?.collector) {
    return res.status(400).json({
      message: "Assign a collector first."
    });
  }

  record.collection.pickupStatus = "Picked Up";
  record.collection.pickedUpAt = new Date().toISOString();

  saveRecords(records);

  res.json({
    message: "Pickup confirmed!",
    record
  });
});

// CONFIRM HANDOVER
app.patch("/api/records/:id/handover", (req, res) => {
  const records = readRecords();
  const record = records.find(item => item.id === req.params.id);

  if (!record) {
    return res.status(404).json({ message: "Batch not found." });
  }

  if (record.collection?.pickupStatus !== "Picked Up") {
    return res.status(400).json({
      message: "Confirm pickup before handover."
    });
  }

  record.collection.handoverStatus = "Handed Over";
  record.collection.handedOverAt = new Date().toISOString();

  saveRecords(records);

  res.json({
    message: "Handover confirmed!",
    record
  });
});


// MATERIAL RECOVERY
app.patch("/api/records/:id/recovery", (req, res) => {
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

  const records = readRecords();
  const record = records.find(item => item.id === req.params.id);

  if (!record) {
    return res.status(404).json({ message: "Batch not found." });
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
    unaccountedQuantity: Number((input - totalOutput).toFixed(2)),
    balanceVerified: Math.abs(input - totalOutput) < 0.000001,
    recordedAt: new Date().toISOString()
  };

  saveRecords(records);

  res.json({
    message: "Recovery record saved successfully!",
    record
  });
});

// CREATE PRODUCT PASSPORT
app.post("/api/records/:id/passport", (req, res) => {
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

  const records = readRecords();
  const record = records.find(item => item.id === req.params.id);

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

  saveRecords(records);

  res.status(201).json({
    message: "Product passport created successfully!",
    passport: record.passport
  });
});

// START SERVER
app.listen(PORT, () => {
  console.log(`BioTrack API running at http://localhost:${PORT}`);
});
