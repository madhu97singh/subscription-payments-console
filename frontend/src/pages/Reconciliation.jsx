
import { useState } from "react";
import api from "../services/api";

export default function Reconciliation() {
  const [file, setFile] = useState(null);
  const [runId, setRunId] = useState("");
  const [mismatches, setMismatches] = useState([]);
  const [type, setType] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState({});

  const uploadFile = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await api.post("/reconciliation/upload", formData);
      const id = res.data.data.runId || res.data.data.id;

      setRunId(id || "");
      setMessage(res.data.message + (id ? ` - Run ID: ${id}` : ""));
      setMismatches([]);
    } catch (error) {
      setMessage(error.response?.data?.message || "Upload failed");
    }
  };

  const loadMismatches = async () => {
    if (!runId) {
      setMessage("Enter a reconciliation Run ID");
      return;
    }

    try {
      const res = await api.get("/reconciliation/mismatches", {
        params: { runId, ...(type ? { type } : {}) }
      });
      setMismatches(res.data.data);
      setMessage(`${res.data.count} mismatches found`);
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to fetch mismatches");
    }
  };

  const resolveMismatch = async (id) => {
    if (!notes[id]?.trim()) {
      setMessage("Please enter a resolution note");
      return;
    }

    try {
      const res = await api.patch(`/reconciliation/mismatches/${id}/resolve`, {
        note: notes[id],
        resolvedBy: "admin"
      });

      setMessage(res.data.message);
      loadMismatches();
    } catch (error) {
      setMessage(error.response?.data?.message || "Resolution failed");
    }
  };

  return (
    <>
      <h1>Reconciliation</h1>
      <p>Upload settlement CSV and manage payment mismatches</p>

      <div className="panel">
        <h3>Upload Settlement CSV</h3>
        <form onSubmit={uploadFile} className="form-row">
          <input
            type="file"
            accept=".csv"
            onChange={e => setFile(e.target.files[0])}
            required
          />
          <button type="submit">Upload & Reconcile</button>
        </form>
        <small>CSV columns: paymentId, amount, currency, status, settledOn</small>
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <h3>Find Mismatches</h3>
        <div className="form-row">
          <input
            type="number"
            placeholder="Run ID"
            value={runId}
            onChange={e => setRunId(e.target.value)}
          />

          <select value={type} onChange={e => setType(e.target.value)}>
            <option value="">All Types</option>
            <option value="missing_on_our_side">Missing on our side</option>
            <option value="missing_on_theirs">Missing on theirs</option>
            <option value="status_mismatch">Status mismatch</option>
            <option value="amount_mismatch">Amount mismatch</option>
          </select>

          <button onClick={loadMismatches}>Load Mismatches</button>
        </div>
      </div>

      {message && <p>{message}</p>}

      <div className="panel" style={{ marginTop: 20, overflowX: "auto" }}>
        <h3>Mismatches ({mismatches.length})</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Payment ID</th>
              <th>Type</th>
              <th>Status</th>
              <th>Resolution Note</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {mismatches.map(item => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.payment_id}</td>
                <td>{item.mismatch_type}</td>
                <td>{item.resolution_status}</td>
                <td>
                  {item.resolution_status === "open" ? (
                    <input
                      placeholder="Enter note"
                      value={notes[item.id] || ""}
                      onChange={e => setNotes({
                        ...notes,
                        [item.id]: e.target.value
                      })}
                    />
                  ) : item.resolution_note || "-"}
                </td>
                <td>
                  {item.resolution_status === "open" ? (
                    <button onClick={() => resolveMismatch(item.id)}>
                      Resolve
                    </button>
                  ) : "Resolved"}
                </td>
              </tr>
            ))}
            {mismatches.length === 0 && (
              <tr><td colSpan="6">No mismatches to display</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
