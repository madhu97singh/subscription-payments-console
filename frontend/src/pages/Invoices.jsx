
import { useEffect, useState } from "react";
import api from "../services/api";
import ApiState from "../components/ApiState";

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    status: "",
    customerId: "",
    startDate: "",
    endDate: ""
  });
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadInvoices = async (pageNumber, currentFilters) => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/invoices", {
        params: {
          page: pageNumber,
          limit: 10,
          order: "DESC",
          sortBy: "created_at",
          ...currentFilters
        }
      });

      setInvoices(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load invoices");
    } finally {
      setLoading(false);
    }
  };

  // Initial load and pagination
  useEffect(() => {
    loadInvoices(page, filters);
  }, [page]);

  // Automatically apply filters with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      loadInvoices(1, filters);
    }, 400);

    return () => clearTimeout(timer);
  }, [filters]);

  const handleFilterChange = (field, value) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const resetFilters = () => {
    setFilters({
      status: "",
      customerId: "",
      startDate: "",
      endDate: ""
    });
    setPage(1);
  };

  const viewInvoice = async (id) => {
    try {
      const res = await api.get(`/invoices/${id}`);
      setSelected(res.data.data);
    } catch {
      setError("Unable to load invoice details");
    }
  };

  return (
    <>
      <h1>Invoices</h1>
      <p>View and filter customer invoices</p>

      <div className="panel">
        <div className="form-row">
          <select
            value={filters.status}
            onChange={e => handleFilterChange("status", e.target.value)}
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>

          <input
            type="number"
            placeholder="Customer ID"
            value={filters.customerId}
            onChange={e => handleFilterChange("customerId", e.target.value)}
          />

          <input
            type="date"
            value={filters.startDate}
            onChange={e => handleFilterChange("startDate", e.target.value)}
          />

          <input
            type="date"
            value={filters.endDate}
            onChange={e => handleFilterChange("endDate", e.target.value)}
          />

          <button type="button" onClick={resetFilters}>
            Reset
          </button>
        </div>
      </div>

      {error && !loading && <p>{error}</p>}

      <div className="panel" style={{ marginTop: 20, overflowX: "auto" }}>
        <ApiState
          loading={loading}
          error=""
          empty={invoices.length === 0}
          onRetry={() => loadInvoices(page, filters)}
        >
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Invoice Number</th>
                <th>Customer ID</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {invoices.map(invoice => (
                <tr key={invoice.id}>
                  <td>{invoice.id}</td>
                  <td>{invoice.invoice_number}</td>
                  <td>{invoice.customer_id}</td>
                  <td>{invoice.plan_name}</td>
                  <td>
                    {invoice.currency}{" "}
                    {(Number(invoice.amount_minor) / 100).toFixed(2)}
                  </td>
                  <td>{invoice.status}</td>
                  <td>
                    <button onClick={() => viewInvoice(invoice.id)}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ApiState>

        <div className="form-row">
          <button
            disabled={!pagination.hasPreviousPage || loading}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.currentPage || 1} of {pagination.totalPages || 1}
          </span>

          <button
            disabled={!pagination.hasNextPage || loading}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {selected && (
        <div
          className="modal-overlay"
          onClick={() => setSelected(null)}
        >
          <div
            className="invoice-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>Invoice Details</h2>
              <button onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="invoice-details-grid">
              <p><strong>Invoice:</strong> {selected.invoice_number}</p>
              <p><strong>Customer ID:</strong> {selected.customer_id}</p>
              <p><strong>Plan:</strong> {selected.plan_name}</p>
              <p>
                <strong>Amount:</strong>{" "}
                {selected.currency}{" "}
                {(Number(selected.amount_minor) / 100).toFixed(2)}
              </p>
              <p><strong>Status:</strong> {selected.status}</p>
              <p>
                <strong>Payment ID:</strong>{" "}
                {selected.gateway_payment_id || "-"}
              </p>
            </div>

            <hr />

            <h3>Payment Timeline</h3>

            {selected.timeline?.length > 0 ? (
              <div className="timeline">
                {selected.timeline.map((event, index) => (
                  <div className="timeline-item" key={`${event.source}-${index}`}>
                    <strong>{event.event_type}</strong>
                    <p>{event.description}</p>
                    <small>
                      {event.created_at
                        ? new Date(event.created_at).toLocaleString()
                        : ""}
                    </small>
                  </div>
                ))}
              </div>
            ) : (
              <p>No payment events available.</p>
            )}

            <button onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
