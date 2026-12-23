
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Dashboard() {
  const [customers, setCustomers] = useState(0);
  const [plans, setPlans] = useState(0);
  const [invoices, setInvoices] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [customerRes, planRes, invoiceRes] = await Promise.all([
          api.get("/customers"),
          api.get("/plans"),
          api.get("/invoices", { params: { page: 1, limit: 100 } })
        ]);

        setCustomers(customerRes.data.data.length);
        setPlans(planRes.data.data.length);
        setInvoices(invoiceRes.data.data);
      } catch {
        setError("Unable to load dashboard data. Check backend connection.");
      }
    };

    loadDashboard();
  }, []);

  const paid = invoices.filter(i => i.status === "paid").length;
  const pending = invoices.filter(i => i.status === "pending").length;
  const revenue = invoices
    .filter(i => i.status === "paid")
    .reduce((sum, i) => sum + Number(i.amount_minor || 0), 0);

  const stats = [
    { title: "Customers", value: customers },
    { title: "Plans", value: plans },
    { title: "Paid Invoices", value: paid },
    { title: "Pending Invoices", value: pending },
    { title: "Paid Revenue", value: `₹${(revenue / 100).toFixed(2)}` }
  ];

  return (
    <>
      <h1>Dashboard</h1>
      <p>Subscription and payments overview</p>

      {error && <p>{error}</p>}

      <div className="card-grid">
        {stats.map(item => (
          <div className="card" key={item.title}>
            <p>{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="panel" style={{ marginTop: 20 }}>
        <h3>Recent Invoices</h3>
        <table>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Plan</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {invoices.slice(0, 5).map(invoice => (
              <tr key={invoice.id}>
                <td>{invoice.invoice_number}</td>
                <td>{invoice.plan_name}</td>
                <td>{invoice.currency} {(Number(invoice.amount_minor) / 100).toFixed(2)}</td>
                <td>{invoice.status}</td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr><td colSpan="4">No invoices found</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
