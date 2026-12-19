
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Hospital, Recycle, Truck, QrCode,
  Package, BarChart3, Settings, Bell, Search,
  Plus, Leaf, ShieldCheck, ArrowUpRight, ShoppingBag
} from "lucide-react";
import QRTracking from "./QRTracking";
import MaterialRecovery from "./MaterialRecovery";
import ProductPassport from "./ProductPassport";
import Analytics from "./Analytics";
import ReMarket from "./ReMarket";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL}/api/records`;

const menu = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Waste Registration", icon: Hospital },
  { name: "Safe Recovery Gate", icon: ShieldCheck },
  { name: "Collection", icon: Truck },
  { name: "QR Tracking", icon: QrCode },
  { name: "Material Recovery", icon: Recycle },
  { name: "Product Passports", icon: Package },
  { name: "Analytics", icon: BarChart3 },
  { name: "ReMarket", icon: ShoppingBag }
];

const materialOptions = [
  "Clean cardboard", "Clean paper", "Clean glass",
  "Clean plastic", "Clean metal",
  "Biomedical infectious waste", "Sharps",
  "Expired medicines", "Chemical waste"
];

function App() {
  const [active, setActive] = useState("Dashboard");
  const [records, setRecords] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    hospital: "",
    department: "",
    material: "",
    quantity: "",
    notes: ""
  });

  const loadRecords = async () => {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Could not load records");
      const data = await response.json();
      setRecords(data);
    } catch (error) {
      setMessage("Backend connection failed. Check server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const totalWaste = records.reduce(
    (sum, record) => sum + Number(record.quantity), 0
  );

  const eligibleWaste = records
    .filter(record => record.status === "Eligible for recovery")
    .reduce((sum, record) => sum + Number(record.quantity), 0);

  const updateForm = (field, value) => {
    setForm(previous => ({ ...previous, [field]: value }));
    setMessage("");
  };

  const registerWaste = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message);

      setRecords(previous => [data.record, ...previous]);

      setForm({
        hospital: "",
        department: "",
        material: "",
        quantity: "",
        notes: ""
      });

      setMessage(`Batch registered successfully: ${data.record.id}`);
    } catch (error) {
      setMessage(error.message || "Registration failed.");
    }
  };

  const selectedPage = () => {
    if (active === "Dashboard") {
      return (
        <Dashboard
          records={records}
          totalWaste={totalWaste}
          eligibleWaste={eligibleWaste}
          onRegister={() => setActive("Waste Registration")}
          onGate={() => setActive("Safe Recovery Gate")}
        />
      );
    }

    if (active === "Waste Registration") {
      return (
        <Registration
          form={form}
          updateForm={updateForm}
          registerWaste={registerWaste}
          message={message}
        />
      );
    }

    if (active === "Safe Recovery Gate") {
      return <RecoveryGate records={records} />;
    }

    if (active === "Collection") {
      return (
        <Collection
          records={records}
          onUpdate={loadRecords}
        />
      );
    }
if (active === "QR Tracking") {
  return <QRTracking records={records} />;
}
if (active === "Material Recovery") {
  return <MaterialRecovery />;
}

if (active === "Product Passports") {
  return <ProductPassport />;
}
if (active === "Analytics") {
  return <Analytics />;
}

if (active === "ReMarket") {
  return <ReMarket />;
}

return <ComingSoon page={active} />;
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Recycle size={25} /></div>
          <div>
            <h2>BioTrack</h2>
            <small>SMART RECOVERY SYSTEM</small>
          </div>
        </div>

        <p className="nav-heading">MAIN MENU</p>

        {menu.map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`nav-item ${active === item.name ? "active" : ""}`}
              onClick={() => {
                setActive(item.name);
                setMessage("");
              }}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}

        <div className="sidebar-bottom">
          <Settings size={18} />
          <span>Settings</span>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <span className="breadcrumb">BioTrack / </span>
            <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <Search size={19} />
            <Bell size={19} />
            <div className="avatar">H</div>
          </div>
        </header>

        <section className="content">
          {loading ? <p>Loading BioTrack records...</p> : selectedPage()}

          <p className="footer-note">
            BioTrack • Healthcare Material Recovery & Traceability Platform
          </p>
        </section>
      </main>
    </div>
  );
}

function Dashboard({
  records, totalWaste, eligibleWaste, onRegister, onGate
}) {
  const rate = totalWaste
    ? ((eligibleWaste / totalWaste) * 100).toFixed(1)
    : "0.0";

  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">HEALTHCARE MATERIAL RECOVERY</p>
          <h1>Good evening!</h1>
          <p className="subtitle">
            Track waste. Recover resources. Create a sustainable future.
          </p>
        </div>

        <button className="primary-btn" onClick={onRegister}>
          <Plus size={18} /> Register Waste
        </button>
      </div>

      <div className="stats">
        <Stat title="Total Registered Waste" value={`${totalWaste} kg`} note="Across registered batches" icon={Hospital} />
        <Stat title="Recovery Eligible" value={`${eligibleWaste} kg`} note="Pending verification" icon={Recycle} />
        <Stat title="Total Batches" value={records.length} note="Registered records" icon={Truck} />
        <Stat title="Eligible Share" value={`${rate}%`} note="Based on registered weight" icon={Leaf} />
      </div>

      <div className="section-title">
        <h2>Recovery Overview</h2>
        <span>LIVE DATABASE DATA</span>
      </div>

      <div className="overview-grid">
        <div className="panel">
          <h3>Material Recovery Summary</h3>

          <div className="category">
            <span className="dot green" />
            <span>Recovery-eligible materials</span>
            <strong>{eligibleWaste} kg</strong>
          </div>

          <div className="category">
            <span className="dot blue" />
            <span>Restricted waste</span>
            <strong>{totalWaste - eligibleWaste} kg</strong>
          </div>

          <div className="progress">
            <div style={{ width: `${rate}%` }} />
          </div>

          <p className="muted">Category-based preliminary classification</p>
        </div>

        <div className="panel highlight">
          <div className="highlight-icon">
            <ShieldCheck size={25} />
          </div>
          <h3>Safe Recovery Gate</h3>
          <p>Review registered material and its assigned handling pathway.</p>

          <button className="secondary-btn" onClick={onGate}>
            Check Eligibility <ArrowUpRight size={16} />
          </button>
        </div>
      </div>

      <div className="section-title">
        <h2>Recent Waste Records</h2>
        <span>{records.length} RECORDS</span>
      </div>

      <RecordsTable records={records.slice(0, 6)} />
    </>
  );
}

function Registration({ form, updateForm, registerWaste, message }) {
  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">BATCH MANAGEMENT</p>
          <h1>Waste Registration</h1>
          <p className="subtitle">
            Register hospital waste and create its digital batch record.
          </p>
        </div>
      </div>

      <div className="registration-layout">
        <form className="panel registration-form" onSubmit={registerWaste}>
          <h3><Hospital size={19} /> Hospital Waste Details</h3>

          <div className="form-group">
            <label>Hospital Name *</label>
            <input
              placeholder="Enter hospital name"
              value={form.hospital}
              onChange={e => updateForm("hospital", e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Department / Ward *</label>
            <input
              placeholder="Example: Emergency Ward"
              value={form.department}
              onChange={e => updateForm("department", e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Material Category *</label>
            <select
              value={form.material}
              onChange={e => updateForm("material", e.target.value)}
              required
            >
              <option value="">Select material</option>
              {materialOptions.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Quantity (kg) *</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter quantity"
              value={form.quantity}
              onChange={e => updateForm("quantity", e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Additional Notes</label>
            <textarea
              rows="3"
              placeholder="Enter optional details"
              value={form.notes}
              onChange={e => updateForm("notes", e.target.value)}
            />
          </div>

          {message && <div className="form-message">{message}</div>}

          <button type="submit" className="primary-btn submit-btn">
            <Plus size={18} /> Register Batch
          </button>
        </form>

        <div className="panel guidance-panel">
          <div className="highlight-icon">
            <ShieldCheck size={25} />
          </div>

          <h3>Material Safety Information</h3>
          <p>
            Registration assigns a preliminary category-based pathway.
            Actual recovery requires condition and contamination checks.
          </p>

          <div className="guidance-item">
            <span className="dot green" />
            <div>
              <strong>Potentially recoverable materials</strong>
              <p>Must be verified clean and accepted by an authorised partner.</p>
            </div>
          </div>

          <div className="guidance-item">
            <span className="dot orange" />
            <div>
              <strong>Biomedical and restricted waste</strong>
              <p>Must follow authorised handling and treatment pathways.</p>
            </div>
          </div>

          <p className="safety-note">
            Never mix contaminated waste with clean recyclable materials.
          </p>
        </div>
      </div>
    </>
  );
}

function RecoveryGate({ records }) {
  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">MATERIAL SAFETY CHECK</p>
          <h1>Safe Recovery Gate</h1>
          <p className="subtitle">
            Review the preliminary handling pathway for every batch.
          </p>
        </div>
      </div>

      <div className="panel">
        <h3><ShieldCheck size={19} /> Recovery Decisions</h3>
        <RecordsTable records={records} />
      </div>
    </>
  );
}

// COLLECTION MANAGEMENT
function Collection({ records, onUpdate }) {
  const [collector, setCollector] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = records.find(record => record.id === selectedId);

  const updateCollection = async (endpoint, body = {}) => {
    if (!selectedId || busy) return;

    setBusy(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API}/${selectedId}/${endpoint}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      setMessage(data.message);
      await onUpdate();
    } catch (error) {
      setMessage(error.message || "Could not update collection.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="welcome">
        <div>
          <p className="eyebrow">LOGISTICS MANAGEMENT</p>
          <h1>Collection Management</h1>
          <p className="subtitle">
            Assign collectors and track hospital waste handovers.
          </p>
        </div>
      </div>

      <div className="registration-layout">
        <div className="panel registration-form">
          <h3><Truck size={19} /> Assign Collection</h3>

          <div className="form-group">
            <label>Select Waste Batch *</label>
            <select
              value={selectedId}
              onChange={e => {
                setSelectedId(e.target.value);
                setMessage("");
              }}
            >
              <option value="">Select registered batch</option>
              {records.map(record => (
                <option key={record.id} value={record.id}>
                  {record.id} - {record.hospital} - {record.material}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Collector Name *</label>
            <input
              placeholder="Enter collector name"
              value={collector}
              onChange={e => setCollector(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Vehicle Number *</label>
            <input
              placeholder="Enter vehicle number"
              value={vehicle}
              onChange={e => setVehicle(e.target.value)}
            />
          </div>

          <button
            className="primary-btn submit-btn"
            disabled={!selectedId || !collector.trim() || !vehicle.trim() || busy}
            onClick={() => updateCollection("assign", { collector, vehicle })}
          >
            <Truck size={18} /> Assign Collector
          </button>

          {message && <div className="form-message">{message}</div>}
        </div>

        <div className="panel guidance-panel">
          <div className="highlight-icon">
            <ShieldCheck size={25} />
          </div>

          <h3>Collection Status</h3>

          {!selected ? (
            <p>Select a batch to view its collection progress.</p>
          ) : (
            <>
              <p><strong>Batch:</strong> {selected.id}</p>
              <p><strong>Hospital:</strong> {selected.hospital}</p>
              <p><strong>Collector:</strong> {selected.collection?.collector || "Not assigned"}</p>
              <p><strong>Vehicle:</strong> {selected.collection?.vehicle || "Not assigned"}</p>
              <p><strong>Pickup:</strong> {selected.collection?.pickupStatus || "Pending"}</p>
              <p><strong>Handover:</strong> {selected.collection?.handoverStatus || "Pending"}</p>

              <div className="guidance-item">
                <span className="dot green" />
                <div>
                  <strong>Pickup confirmation</strong>
                  <p>Confirm when the assigned collector physically collects the batch.</p>
                </div>
              </div>

              <button
                className="secondary-btn"
                disabled={
                  busy ||
                  !selected.collection?.collector ||
                  selected.collection?.pickupStatus === "Picked Up"
                }
                onClick={() => updateCollection("pickup")}
              >
                Confirm Pickup
              </button>

              <div className="guidance-item">
                <span className="dot orange" />
                <div>
                  <strong>Facility handover</strong>
                  <p>Confirm only after the receiving facility accepts the batch.</p>
                </div>
              </div>

              <button
                className="primary-btn"
                disabled={
                  busy ||
                  selected.collection?.pickupStatus !== "Picked Up" ||
                  selected.collection?.handoverStatus === "Handed Over"
                }
                onClick={() => updateCollection("handover")}
              >
                Confirm Handover
              </button>
            </>
          )}
        </div>
      </div>

      <div className="section-title">
        <h2>Registered Collection Batches</h2>
        <span>{records.length} BATCHES</span>
      </div>

      <RecordsTable records={records} />
    </>
  );
}

function RecordsTable({ records }) {
  return (
    <div className="panel table-panel">
      <table>
        <thead>
          <tr>
            <th>Batch ID</th>
            <th>Hospital</th>
            <th>Material</th>
            <th>Quantity</th>
            <th>Destination</th>
            <th>Decision</th>
          </tr>
        </thead>

        <tbody>
          {records.map(record => (
            <tr key={record.id}>
              <td>{record.id}</td>
              <td>{record.hospital}</td>
              <td>{record.material}</td>
              <td>{record.quantity} kg</td>
              <td>{record.destination}</td>
              <td>
                <span className={`status ${
                  record.status === "Eligible for recovery"
                    ? "green-status"
                    : "orange-status"
                }`}>
                  {record.status}
                </span>
              </td>
            </tr>
          ))}

          {records.length === 0 && (
            <tr>
              <td colSpan="6">No waste records available.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function ComingSoon({ page }) {
  const icons = {
    "QR Tracking": QrCode,
    "Material Recovery": Recycle,
    "Product Passports": Package,
    Analytics: BarChart3
  };

  const Icon = icons[page] || Settings;

  return (
    <div className="panel coming-soon">
      <div className="highlight-icon"><Icon size={28} /></div>
      <h2>{page}</h2>
      <p>This module is next in our BioTrack development plan.</p>
    </div>
  );
}

function Stat({ title, value, note, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{title}</span>
        <div className="stat-icon"><Icon size={20} /></div>
      </div>
      <h2>{value}</h2>
      <p>{note}</p>
    </div>
  );
}

export default App;



