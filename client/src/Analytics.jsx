
import { useEffect, useState } from "react";
import {
  BarChart3,
  Package,
  Recycle,
  ShieldCheck,
  Truck,
  AlertTriangle
} from "lucide-react";
import "./Analytics.css";

const API = `${import.meta.env.VITE_API_URL}/api/records`;

function Analytics() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch(API);
        if (!response.ok) throw new Error("Could not load analytics.");
        const data = await response.json();
        setRecords(data);
      } catch (err) {
        setError(err.message);
      }
    };

    loadData();
  }, []);

  const totalBatches = records.length;

  const totalWaste = records.reduce(
    (sum, item) => sum + Number(item.quantity || 0), 0
  );

  const totalRecovered = records.reduce(
    (sum, item) => sum + Number(item.recovery?.recoveredQuantity || 0), 0
  );

  const totalResidue = records.reduce(
    (sum, item) => sum + Number(item.recovery?.residueQuantity || 0), 0
  );

  const verifiedBatches = records.filter(
    item => item.recovery?.balanceVerified
  ).length;

  const passportCount = records.filter(
    item => item.passport
  ).length;

  const collectedBatches = records.filter(
    item => item.collection?.pickupStatus === "Picked Up"
  ).length;

  const pendingBatches = records.filter(
    item => item.collection?.pickupStatus === "Pending"
  ).length;

  const recoveryRate = totalWaste > 0
    ? ((totalRecovered / totalWaste) * 100).toFixed(1)
    : 0;

  const materialSummary = records.reduce((summary, item) => {
    const material = item.material || "Other";
    summary[material] = (summary[material] || 0) + Number(item.quantity || 0);
    return summary;
  }, {});

  const materials = Object.entries(materialSummary);
  const maxMaterial = Math.max(...materials.map(item => item[1]), 1);

  return (
    <div className="analytics-page">

      <div className="analytics-header">
        <div>
          <h1>BioTrack Analytics</h1>
          <p>Live insights into waste movement, material recovery and product creation.</p>
        </div>
        <BarChart3 size={36} />
      </div>

      {error && <p className="analytics-error">{error}</p>}

      <div className="analytics-grid">

        <div className="analytics-card">
          <Package />
          <p>Total Waste Registered</p>
          <h2>{totalWaste.toFixed(2)} kg</h2>
          <span>{totalBatches} batches registered</span>
        </div>

        <div className="analytics-card">
          <Recycle />
          <p>Material Recovered</p>
          <h2>{totalRecovered.toFixed(2)} kg</h2>
          <span>{recoveryRate}% recovery rate</span>
        </div>

        <div className="analytics-card">
          <ShieldCheck />
          <p>Verified Batches</p>
          <h2>{verifiedBatches}</h2>
          <span>Material balance checked</span>
        </div>

        <div className="analytics-card">
          <Truck />
          <p>Collected Batches</p>
          <h2>{collectedBatches}</h2>
          <span>{pendingBatches} awaiting pickup</span>
        </div>

        <div className="analytics-card">
          <Package />
          <p>Product Passports</p>
          <h2>{passportCount}</h2>
          <span>Traceable product records</span>
        </div>

        <div className="analytics-card">
          <AlertTriangle />
          <p>Recorded Residue</p>
          <h2>{totalResidue.toFixed(2)} kg</h2>
          <span>Requires appropriate handling</span>
        </div>

      </div>

      <div className="analytics-panels">

        <div className="analytics-panel">
          <h2>Material Distribution</h2>
          <p>Registered waste quantity by material.</p>

          {materials.length === 0 ? (
            <p>No material records available yet.</p>
          ) : (
            materials.map(([name, quantity]) => (
              <div className="material-bar" key={name}>
                <div className="material-bar-info">
                  <span>{name}</span>
                  <strong>{quantity.toFixed(2)} kg</strong>
                </div>
                <div className="bar-background">
                  <div
                    className="bar-fill"
                    style={{
                      width: `${(quantity / maxMaterial) * 100}%`
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="analytics-panel">
          <h2>Recovery Overview</h2>
          <p>Material balance across recorded recovery batches.</p>

          <div className="recovery-number">
            <span>Input Waste</span>
            <strong>{totalWaste.toFixed(2)} kg</strong>
          </div>

          <div className="recovery-number">
            <span>Recovered Material</span>
            <strong>{totalRecovered.toFixed(2)} kg</strong>
          </div>

          <div className="recovery-number">
            <span>Recorded Residue</span>
            <strong>{totalResidue.toFixed(2)} kg</strong>
          </div>

          <div className="recovery-number">
            <span>Unaccounted Quantity</span>
            <strong>
              {records.reduce(
                (sum, item) =>
                  sum + Number(item.recovery?.unaccountedQuantity || 0),
                0
              ).toFixed(2)} kg
            </strong>
          </div>
        </div>

      </div>

      <div className="analytics-panel analytics-table-panel">
        <h2>Batch Performance</h2>

        <div className="analytics-table-wrap">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Material</th>
                <th>Input (kg)</th>
                <th>Recovered (kg)</th>
                <th>Collection</th>
                <th>Passport</th>
              </tr>
            </thead>

            <tbody>
              {records.map(record => (
                <tr key={record.id}>
                  <td>{record.id}</td>
                  <td>{record.material}</td>
                  <td>{Number(record.quantity || 0).toFixed(2)}</td>
                  <td>
                    {Number(record.recovery?.recoveredQuantity || 0).toFixed(2)}
                  </td>
                  <td>{record.collection?.pickupStatus || "Pending"}</td>
                  <td>{record.passport ? "Created" : "Not created"}</td>
                </tr>
              ))}

              {records.length === 0 && (
                <tr>
                  <td colSpan="6">No batch records available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

export default Analytics;

