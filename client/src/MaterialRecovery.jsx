
import { useEffect, useState } from "react";
import {
  Recycle,
  Scale,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  PackageCheck
} from "lucide-react";
import "./MaterialRecovery.css";

const API = `${import.meta.env.VITE_API_URL}/api/records`;

function MaterialRecovery() {
  const [records, setRecords] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [recovered, setRecovered] = useState("");
  const [residue, setResidue] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadRecords = async () => {
    try {
      const response = await fetch(API);

      if (!response.ok) {
        throw new Error("Unable to load batches.");
      }

      const data = await response.json();
      setRecords(data);
    } catch (err) {
      setError("Cannot connect to BioTrack server.");
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const eligibleRecords = records.filter(
    (record) =>
      record.status === "Eligible for recovery" &&
      record.collection?.handoverStatus === "Handed Over"
  );

  const selectedRecord = eligibleRecords.find(
    (record) => record.id === selectedId
  );

  const inputQuantity = Number(selectedRecord?.quantity || 0);
  const recoveredValue = Number(recovered || 0);
  const residueValue = Number(residue || 0);

  const totalOutput = recoveredValue + residueValue;
  const unaccounted = Math.max(0, inputQuantity - totalOutput);

  const valid =
    selectedRecord &&
    recovered !== "" &&
    residue !== "" &&
    Number.isFinite(recoveredValue) &&
    Number.isFinite(residueValue) &&
    recoveredValue >= 0 &&
    residueValue >= 0 &&
    totalOutput > 0 &&
    totalOutput <= inputQuantity;

  const balanceVerified =
    valid && Math.abs(inputQuantity - totalOutput) < 0.000001;

  const saveRecovery = async () => {
    if (!valid) {
      setError("Enter valid recovery quantities.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API}/${selectedId}/recovery`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            recoveredQuantity: recoveredValue,
            residueQuantity: residueValue
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Recovery failed.");
      }

      setMessage("Material recovery recorded successfully!");
      setRecovered("");
      setResidue("");
      await loadRecords();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="recovery-page">

      <div className="recovery-heading">
        <div>
          <h2>Material Recovery</h2>
          <p>
            Track recovered materials, record residue and
            verify material balance.
          </p>
        </div>

        <button onClick={loadRecords} className="refresh-btn">
          <RefreshCw size={17} />
          Refresh
        </button>
      </div>

      <div className="recovery-stats">
        <div className="recovery-stat">
          <PackageCheck size={25} />
          <h3>{eligibleRecords.length}</h3>
          <p>Ready for Recovery</p>
        </div>

        <div className="recovery-stat">
          <Recycle size={25} />
          <h3>
            {records.filter((r) => r.recovery).length}
          </h3>
          <p>Recovery Records</p>
        </div>

        <div className="recovery-stat">
          <ShieldCheck size={25} />
          <h3>
            {records.filter(
              (r) => r.recovery?.balanceVerified
            ).length}
          </h3>
          <p>Verified Batches</p>
        </div>
      </div>

      <div className="recovery-card">

        <div className="recovery-card-heading">
          <Recycle size={23} />
          <div>
            <h3>Record Material Recovery</h3>
            <p>
              Select a batch accepted by the recovery facility.
            </p>
          </div>
        </div>

        <label>Select Waste Batch</label>

        <select
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setRecovered("");
            setResidue("");
            setError("");
            setMessage("");
          }}
        >
          <option value="">Choose a batch</option>

          {eligibleRecords.map((record) => (
            <option key={record.id} value={record.id}>
              {record.id} - {record.material} ({record.quantity} kg)
            </option>
          ))}
        </select>

        {eligibleRecords.length === 0 && (
          <div className="recovery-warning">
            <AlertTriangle size={18} />
            No batches are ready. Register eligible clean
            material, assign a collector, confirm pickup
            and facility handover first.
          </div>
        )}

        {selectedRecord && (
          <>
            <div className="batch-details">
              <div>
                <span>Batch ID</span>
                <strong>{selectedRecord.id}</strong>
              </div>

              <div>
                <span>Hospital</span>
                <strong>{selectedRecord.hospital}</strong>
              </div>

              <div>
                <span>Material</span>
                <strong>{selectedRecord.material}</strong>
              </div>

              <div>
                <span>Input Quantity</span>
                <strong>{inputQuantity} kg</strong>
              </div>
            </div>

            <div className="recovery-inputs">
              <div>
                <label>Recovered Material (kg)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter recovered quantity"
                  value={recovered}
                  onChange={(e) => setRecovered(e.target.value)}
                />
              </div>

              <div>
                <label>Residue (kg)</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter residue quantity"
                  value={residue}
                  onChange={(e) => setResidue(e.target.value)}
                />
              </div>
            </div>

            <div className="balance-card">
              <div className="balance-title">
                <Scale size={21} />
                <h3>Material Balance Verification</h3>
              </div>

              <div className="balance-row">
                <span>Input Quantity</span>
                <strong>{inputQuantity} kg</strong>
              </div>

              <div className="balance-row">
                <span>Recovered Material</span>
                <strong>{recoveredValue || 0} kg</strong>
              </div>

              <div className="balance-row">
                <span>Residue</span>
                <strong>{residueValue || 0} kg</strong>
              </div>

              <div className="balance-row">
                <span>Unaccounted Quantity</span>
                <strong>{unaccounted.toFixed(2)} kg</strong>
              </div>

              <div className="balance-row total">
                <span>Total Output</span>
                <strong>{totalOutput.toFixed(2)} kg</strong>
              </div>

              {balanceVerified ? (
                <div className="balance-success">
                  <ShieldCheck size={19} />
                  Material Balance Verified
                </div>
              ) : (
                <div className="balance-warning">
                  <AlertTriangle size={19} />
                  {valid
                    ? "Quantity difference detected."
                    : "Enter quantities equal to the input for verification."}
                </div>
              )}
            </div>

            <button
              className="save-recovery-btn"
              onClick={saveRecovery}
              disabled={!valid || loading}
            >
              {loading ? "Saving..." : "Save Recovery Record"}
            </button>
          </>
        )}

        {message && (
          <div className="recovery-success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="recovery-error-message">
            {error}
          </div>
        )}
      </div>

      <div className="recovery-note">
        <ShieldCheck size={20} />
        <p>
          Only verified, clean and uncontaminated materials
          may enter an approved recovery process. Other
          biomedical waste must follow authorised treatment
          and disposal pathways.
        </p>
      </div>

      <div className="recovery-card">
        <h3>Previous Recovery Records</h3>

        {records.filter((r) => r.recovery).length === 0 ? (
          <p>No recovery records available yet.</p>
        ) : (
          <div className="recovery-table-wrapper">
            <table className="recovery-table">
              <thead>
                <tr>
                  <th>Batch ID</th>
                  <th>Material</th>
                  <th>Input</th>
                  <th>Recovered</th>
                  <th>Residue</th>
                  <th>Balance</th>
                </tr>
              </thead>

              <tbody>
                {records
                  .filter((r) => r.recovery)
                  .map((record) => (
                    <tr key={record.id}>
                      <td>{record.id}</td>
                      <td>{record.material}</td>
                      <td>{record.recovery.inputQuantity} kg</td>
                      <td>{record.recovery.recoveredQuantity} kg</td>
                      <td>{record.recovery.residueQuantity} kg</td>
                      <td>
                        {record.recovery.balanceVerified
                          ? "Verified"
                          : "Difference"}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

export default MaterialRecovery;

