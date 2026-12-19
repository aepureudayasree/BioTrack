
import { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { QrCode, Download, Package } from "lucide-react";

function QRTracking({ records = [] }) {
  const [selectedId, setSelectedId] = useState("");

  const selected = records.find(record => record.id === selectedId);

  const downloadQR = () => {
    const canvas = document.getElementById("biotrack-qr");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${selected.id}-QR.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const qrData = selected
    ? JSON.stringify({
        platform: "BioTrack",
        batchId: selected.id,
        hospital: selected.hospital,
        department: selected.department,
        material: selected.material,
        quantity: selected.quantity,
        status: selected.status,
        destination: selected.destination,
        collection: selected.collection || {}
      })
    : "";

  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">BATCH TRACEABILITY</p>
          <h1>QR Tracking</h1>
          <p className="subtitle">
            Every batch gets a unique digital identity.
          </p>
        </div>
      </div>

      <div className="registration-layout">
        <div className="panel registration-form">
          <h3><Package size={20} /> Select Waste Batch</h3>

          <div className="form-group">
            <label>Registered Batch</label>
            <select
              value={selectedId}
              onChange={e => setSelectedId(e.target.value)}
            >
              <option value="">Select a batch</option>
              {records.map(record => (
                <option key={record.id} value={record.id}>
                  {record.id} - {record.hospital}
                </option>
              ))}
            </select>
          </div>

          {selected && (
            <>
              <p><strong>Hospital:</strong> {selected.hospital}</p>
              <p><strong>Material:</strong> {selected.material}</p>
              <p><strong>Quantity:</strong> {selected.quantity} kg</p>
              <p><strong>Status:</strong> {selected.status}</p>
            </>
          )}
        </div>

        <div className="panel" style={{ textAlign: "center" }}>
          <h3><QrCode size={20} /> Digital Batch QR</h3>

          {selected ? (
            <>
              <div style={{
                display: "inline-block",
                background: "white",
                padding: 18,
                borderRadius: 12,
                margin: "20px 0"
              }}>
                <QRCodeCanvas
                  id="biotrack-qr"
                  value={qrData}
                  size={220}
                  level="H"
                  includeMargin
                />
              </div>

              <h3>{selected.id}</h3>
              <p>Scan to access batch information.</p>

              <button className="primary-btn" onClick={downloadQR}>
                <Download size={18} /> Download QR
              </button>
            </>
          ) : (
            <div className="coming-soon">
              <QrCode size={50} />
              <p>Select a batch to generate its QR code.</p>
            </div>
          )}
        </div>
      </div>

      {records.length === 0 && (
        <div className="panel">
          No batches found. Register a waste batch first.
        </div>
      )}
    </>
  );
}

export default QRTracking;
