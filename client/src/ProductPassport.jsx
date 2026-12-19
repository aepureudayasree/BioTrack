
import { useEffect, useState } from "react";
import {
  PackageCheck,
  ShieldCheck,
  Recycle,
  Search,
  QrCode,
  Plus
} from "lucide-react";
import "./ProductPassport.css";

const API = `${import.meta.env.VITE_API_URL}/api/records`;

function ProductPassport() {
  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [productName, setProductName] = useState("");
  const [productQuantity, setProductQuantity] = useState("");
  const [processingMethod, setProcessingMethod] = useState("");
  const [recoveryPartner, setRecoveryPartner] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadRecords = async () => {
    try {
      const response = await fetch(API);
      const data = await response.json();
      setRecords(data);
    } catch {
      setMessage("Cannot connect to backend.");
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const eligibleRecords = records.filter(
    record =>
      record.recovery?.balanceVerified &&
      !record.passport
  );

  const selectedRecord = records.find(
    record => record.id === selectedId
  );

  const createPassport = async (e) => {
    e.preventDefault();

    if (!selectedId) {
      setMessage("Please select a verified recovery batch.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/${selectedId}/passport`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            productName,
            productQuantity,
            processingMethod,
            recoveryPartner
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Passport creation failed.");
      }

      setMessage("Product Passport created successfully!");
      setProductName("");
      setProductQuantity("");
      setProcessingMethod("");
      setRecoveryPartner("");
      setSelectedId("");
      await loadRecords();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const passports = records.filter(record => record.passport);

  return (
    <div className="passport-page">
      <div className="page-header">
        <div>
          <h1>Product Passports</h1>
          <p>Track recovered materials from hospital source to final product.</p>
        </div>
        <PackageCheck size={35} />
      </div>

      <div className="passport-stats">
        <div className="passport-stat">
          <PackageCheck />
          <h2>{passports.length}</h2>
          <p>Passports Created</p>
        </div>

        <div className="passport-stat">
          <ShieldCheck />
          <h2>{passports.filter(r => r.passport.balanceVerified).length}</h2>
          <p>Verified Passports</p>
        </div>

        <div className="passport-stat">
          <Recycle />
          <h2>{eligibleRecords.length}</h2>
          <p>Ready for Passport</p>
        </div>
      </div>

      <div className="passport-form-card">
        <h2><Plus size={20} /> Create Product Passport</h2>
        <p>Generate a traceable identity for a product made from verified recovered material.</p>

        <form onSubmit={createPassport}>
          <label>Select Recovery Batch</label>
          <select
            value={selectedId}
            onChange={e => setSelectedId(e.target.value)}
            required
          >
            <option value="">Choose a verified batch</option>
            {eligibleRecords.map(record => (
              <option key={record.id} value={record.id}>
                {record.id} - {record.material}
              </option>
            ))}
          </select>

          {selectedRecord && (
            <div className="passport-source">
              <p><strong>Hospital:</strong> {selectedRecord.hospital}</p>
              <p><strong>Material:</strong> {selectedRecord.material}</p>
              <p><strong>Recovered:</strong> {selectedRecord.recovery.recoveredQuantity} kg</p>
            </div>
          )}

          <label>Final Product Name</label>
          <input
            value={productName}
            onChange={e => setProductName(e.target.value)}
            placeholder="Example: Recycled Paper Notebook"
            required
          />

          <label>Product Quantity (kg)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={productQuantity}
            onChange={e => setProductQuantity(e.target.value)}
            placeholder="Enter product quantity"
            required
          />

          <label>Processing Method</label>
          <input
            value={processingMethod}
            onChange={e => setProcessingMethod(e.target.value)}
            placeholder="Example: Paper pulping and sheet formation"
            required
          />

          <label>Recovery Partner</label>
          <input
            value={recoveryPartner}
            onChange={e => setRecoveryPartner(e.target.value)}
            placeholder="Enter partner name"
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Product Passport"}
          </button>
        </form>

        {message && <p className="passport-message">{message}</p>}
      </div>

      <div className="passport-list">
        <h2><Search size={20} /> Generated Product Passports</h2>

        {passports.length === 0 ? (
          <p>No product passports created yet.</p>
        ) : (
          passports.map(record => (
            <div className="passport-record" key={record.id}>
              <div>
                <h3>{record.passport.productName}</h3>
                <p>Passport ID: {record.passport.passportId}</p>
                <p>Source Batch: {record.id}</p>
                <p>Hospital: {record.hospital}</p>
                <p>Source Material: {record.material}</p>
                <p>Product Quantity: {record.passport.productQuantity} kg</p>
                <p>Processing: {record.passport.processingMethod}</p>
                <p>Partner: {record.passport.recoveryPartner}</p>
              </div>
              <ShieldCheck size={30} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default ProductPassport;

