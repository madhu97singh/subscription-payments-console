
import { useEffect, useState } from "react";
import api from "../services/api";
import ApiState from "../components/ApiState";

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/customers");
      setCustomers(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editId) {
        await api.put(`/customers/${editId}`, form);
        setMessage("Customer updated");
      } else {
        await api.post("/customers", form);
        setMessage("Customer created");
      }

      setForm({ name: "", email: "", phone: "" });
      setEditId(null);
      await loadCustomers();
    } catch (err) {
      setMessage(err.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (customer) => {
    setEditId(customer.id);
    setForm({
      name: customer.name || "",
      email: customer.email || "",
      phone: customer.phone || ""
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this customer?")) return;

    try {
      await api.delete(`/customers/${id}`);
      setMessage("Customer deleted");
      await loadCustomers();
    } catch (err) {
      setMessage(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <>
      <h1>Customers</h1>
      <p>Manage your customers</p>

      <div className="panel">
        <h3>{editId ? "Update Customer" : "Add Customer"}</h3>

        <form onSubmit={handleSubmit} className="form-row">
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) =>
              setForm({ ...form, name: e.target.value })
            }
            required
          />

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) =>
              setForm({ ...form, email: e.target.value })
            }
            required
          />

          <input
            placeholder="Phone"
            value={form.phone}
            onChange={(e) =>
              setForm({ ...form, phone: e.target.value })
            }
          />

          <button type="submit">
            {editId ? "Update" : "Create"}
          </button>

          {editId && (
            <button
              type="button"
              onClick={() => {
                setEditId(null);
                setForm({ name: "", email: "", phone: "" });
              }}
            >
              Cancel
            </button>
          )}
        </form>

        {message && <p>{message}</p>}
      </div>

      <div className="panel" style={{ marginTop: 20, overflowX: "auto" }}>
        <h3>Customer List ({customers.length})</h3>

        <ApiState
          loading={loading}
          error={error}
          empty={customers.length === 0}
          onRetry={loadCustomers}
        >
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.id}</td>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone || "-"}</td>
                  <td>
                    <button onClick={() => handleEdit(customer)}>
                      Edit
                    </button>{" "}
                    <button onClick={() => handleDelete(customer.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ApiState>
      </div>
    </>
  );
}
