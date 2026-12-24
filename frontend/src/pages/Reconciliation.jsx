
import { useState } from "react";
import api from "../services/api";
import ApiState from "../components/ApiState";

export default function Reconciliation() {
  const [file, setFile] = useState(null);
  const [runId, setRunId] = useState("");
  const [mismatches, setMismatches] = useState([]);
  const [type, setType] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(false);

  const uploadFile = async (e) => {
    e.preventDefault();

    if (!file) {
      setMessage("Please select a CSV file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      const res = await api.post("/reconciliation/upload", formData);
      const id = res.data.data.runId || res.data.data.id;

      setRunId(id || "");
      setMessage(res.data.message + (id ? ` - Run ID: ${id}` : ""));
      setMismatches([]);
      setFile(null);
    } catch (error) {
      setMessage(error.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const loadMismatches = async () => {
    if (!runId) {
      setMessage("Enter a reconciliation Run ID");
      return;
    }

    try {
      setLoading(true);

      const res = await api.get("/reconciliation/mismatches", {
        params: {
          runId,
          ...(type ? { type } : {})
        }
      });

      setMismatches(res.data.data || []);
      setMessage(`${res.data.count} mismatches found`);
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to fetch mismatches"
      );
    } finally {
      setLoading(false);
    }
  };

  const resolveMismatch = async (id) => {
    if (!notes[id]?.trim()) {
      setMessage("Please enter a resolution note");
      return;
    }

    try {
      setLoading(true);

      const res = await api.patch(
        `/reconciliation/mismatches/${id}/resolve`,
        {
          note: notes[id].trim(),
          resolvedBy: "admin"
        }
      );

      setMessage(res.data.message);

      setNotes((previous) => ({
        ...previous,
        [id]: ""
      }));

      await loadMismatches();
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Resolution failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const mismatchLabels = {
    missing_on_our_side: "Missing on Our Side",
    missing_on_theirs: "Missing on Their Side",
    status_mismatch: "Status Mismatch",
    amount_mismatch: "Amount / Currency Mismatch"
  };

  // Group mismatches by their type
  const groupedMismatches = mismatches.reduce((groups, item) => {
    const key = item.mismatch_type || "other";

    if (!groups[key]) {
      groups[key] = [];
    }

    groups[key].push(item);
    return groups;
  }, {});

  return (
    <>
      <h1>Reconciliation</h1>
      <p>Upload settlement CSV and manage payment mismatches</p>

      {/* Upload CSV */}
      <div className="panel">
        <h3>Upload Settlement CSV</h3>

        <form onSubmit={uploadFile} className="form-row">
          <input
            type="file"
            accept=".csv"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Processing..." : "Upload & Reconcile"}
          </button>
        </form>

        <small>
          CSV columns: paymentId, amount, currency, status, settledOn
        </small>
      </div>

      {/* Find Mismatches */}
      <div className="panel" style={{ marginTop: 20 }}>
        <h3>Find Mismatches</h3>

        <div className="form-row">
          <input
            type="number"
            placeholder="Run ID"
            value={runId}
            onChange={(e) => setRunId(e.target.value)}
          />

          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">All Types</option>
            <option value="missing_on_our_side">
              Missing on our side
            </option>
            <option value="missing_on_theirs">
              Missing on theirs
            </option>
            <option value="status_mismatch">
              Status mismatch
            </option>
            <option value="amount_mismatch">
              Amount mismatch
            </option>
          </select>

          <button onClick={loadMismatches} disabled={loading}>
            {loading ? "Loading..." : "Load Mismatches"}
          </button>
        </div>
      </div>

      {message && <p>{message}</p>}

      {/* Grouped Mismatches */}
      <div style={{ marginTop: 20 }}>
        <h3>Total Mismatches: {mismatches.length}</h3>

        <ApiState
          loading={loading}
          error=""
          empty={mismatches.length === 0}
          onRetry={loadMismatches}
        >
          {Object.entries(groupedMismatches).map(([groupType, items]) => (
            <div
              className="panel"
              key={groupType}
              style={{ marginBottom: 20, overflowX: "auto" }}
            >
              <h3>
                {mismatchLabels[groupType] || groupType}
                {" "}({items.length})
              </h3>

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
                  {items.map((item) => (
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
                            onChange={(e) =>
                              setNotes((previous) => ({
                                ...previous,
                                [item.id]: e.target.value
                              }))
                            }
                          />
                        ) : (
                          item.resolution_note || "-"
                        )}
                      </td>

                      <td>
                        {item.resolution_status === "open" ? (
                          <button
                            onClick={() => resolveMismatch(item.id)}
                            disabled={loading || !notes[item.id]?.trim()}
                          >
                            Resolve
                          </button>
                        ) : (
                          "Resolved"
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </ApiState>
      </div>
    </>
  );
}
