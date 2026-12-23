
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Subscriptions() {
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [planId, setPlanId] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/customers").then(res => setCustomers(res.data.data));
    api.get("/plans").then(res => setPlans(res.data.data));
  }, []);

  const createSubscription = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/subscriptions", {
        customer_id: Number(customerId),
        plan_id: Number(planId)
      });

      setResult(res.data.data);
      setMessage(res.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to create subscription");
      setResult(null);
    }
  };

  return (
    <>
      <h1>Subscriptions</h1>
      <p>Create a subscription for a customer</p>

      <div className="panel">
        <form onSubmit={createSubscription} className="form-row">
          <select value={customerId} onChange={e => setCustomerId(e.target.value)} required>
            <option value="">Select Customer</option>
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.email})</option>
            ))}
          </select>

          <select value={planId} onChange={e => setPlanId(e.target.value)} required>
            <option value="">Select Plan</option>
            {plans.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>

          <button type="submit">Create Subscription</button>
        </form>

        {message && <p>{message}</p>}

        {result && (
          <div>
            <h3>Subscription Created</h3>
            <p>Subscription ID: {result.subscription?.id}</p>
            <p>Invoice: {result.invoice?.invoice_number}</p>
            <p>Invoice Status: {result.invoice?.status}</p>
            <p>Payment ID: {result.payment?.gateway_payment_id}</p>
            <p>Payment Status: {result.payment?.status}</p>
          </div>
        )}
      </div>
    </>
  );
}
