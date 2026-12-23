
import { useEffect, useState } from "react";
import api from "../services/api";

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

  const loadInvoices = async () => {
    try {
      setError("");
      const res = await api.get("/invoices", {
        params: {
          page,
          limit: 10,
          order: "DESC",
          sortBy: "created_at",
          ...filters
        }
      });

      setInvoices(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load invoices");
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [page]);

  const applyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    loadInvoices();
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
        <form onSubmit={applyFilters} className="form-row">
          <select
            value={filters.status}
            onChange={e => setFilters({ ...filters, status: e.target.value })}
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
            onChange={e => setFilters({ ...filters, customerId: e.target.value })}
          />

          <input
            type="date"
            value={filters.startDate}
            onChange={e => setFilters({ ...filters, startDate: e.target.value })}
          />

          <input
            type="date"
            value={filters.endDate}
            onChange={e => setFilters({ ...filters, endDate: e.target.value })}
          />

          <button type="submit">Apply Filters</button>
          <button type="button" onClick={() => {
            setFilters({ status: "", customerId: "", startDate: "", endDate: "" });
            setPage(1);
            api.get("/invoices", { params: { page: 1, limit: 10 } })
              .then(res => {
                setInvoices(res.data.data);
                setPagination(res.data.pagination);
              });
          }}>Reset</button>
        </form>
      </div>

      {error && <p>{error}</p>}

      <div className="panel" style={{ marginTop: 20, overflowX: "auto" }}>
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
                  {invoice.currency} {(Number(invoice.amount_minor) / 100).toFixed(2)}
                </td>
                <td>{invoice.status}</td>
                <td>
                  <button onClick={() => viewInvoice(invoice.id)}>View</button>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr><td colSpan="7">No invoices found</td></tr>
            )}
          </tbody>
        </table>

        <div className="form-row">
          <button disabled={!pagination.hasPreviousPage} onClick={() => setPage(p => p - 1)}>
            Previous
          </button>
          <span>Page {pagination.currentPage || 1} of {pagination.totalPages || 1}</span>
          <button disabled={!pagination.hasNextPage} onClick={() => setPage(p => p + 1)}>
            Next
          </button>
        </div>
      </div>

      {selected && (
        <div className="panel" style={{ marginTop: 20 }}>
          <h3>Invoice Details</h3>
          <p>Invoice: {selected.invoice_number}</p>
          <p>Plan: {selected.plan_name}</p>
          <p>Amount: {selected.currency} {(Number(selected.amount_minor) / 100).toFixed(2)}</p>
          <p>Status: {selected.status}</p>
          <button onClick={() => setSelected(null)}>Close</button>
        </div>
      )}
    </>
  );
}
