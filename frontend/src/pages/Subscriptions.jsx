
import { useEffect, useState } from "react";
import api from "../services/api";
import ApiState from "../components/ApiState";

const isPaymentComplete = (status) =>
  ["succeeded", "failed", "refunded"].includes(
    String(status || "").toLowerCase()
  );

export default function Subscriptions() {
  const [customers, setCustomers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [planId, setPlanId] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [polling, setPolling] = useState(false);

  const loadOptions = async () => {
    try {
      setOptionsLoading(true);
      setOptionsError("");

      const [customerRes, planRes] = await Promise.all([
        api.get("/customers"),
        api.get("/plans")
      ]);

      setCustomers(customerRes.data.data || []);
      setPlans(planRes.data.data || []);
    } catch (error) {
      setOptionsError(
        error.response?.data?.message || "Unable to load customers or plans"
      );
    } finally {
      setOptionsLoading(false);
    }
  };

  useEffect(() => {
    loadOptions();
  }, []);

  // Poll invoice details every 3 seconds
  useEffect(() => {
    const invoiceId = result?.invoice?.id;

    if (!invoiceId || isPaymentComplete(result?.payment?.status)) {
      setPolling(false);
      return;
    }

    let stopped = false;
    let timer;

    const pollPaymentStatus = async () => {
      try {
        const res = await api.get(`/invoices/${invoiceId}`);
        const invoice = res.data.data;
        const paymentStatus = invoice.payment_status;

        if (stopped) return;

        setResult((previous) => ({
          ...previous,
          invoice: {
            ...previous.invoice,
            ...invoice
          },
          payment: {
            ...previous.payment,
            status: paymentStatus || previous.payment?.status
          }
        }));

        if (isPaymentComplete(paymentStatus)) {
          stopped = true;
          clearInterval(timer);
          setPolling(false);
          setMessage(`Payment ${paymentStatus}`);
        }
      } catch (error) {
        // Keep polling after a temporary request failure.
      }
    };

    setPolling(true);
    pollPaymentStatus();
    timer = setInterval(pollPaymentStatus, 3000);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [result?.invoice?.id, result?.payment?.status]);

  const createSubscription = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");
      setResult(null);

      const res = await api.post("/subscriptions", {
        customer_id: Number(customerId),
        plan_id: Number(planId)
      });

      setResult(res.data.data);
      setMessage(res.data.message);
      setCustomerId("");
      setPlanId("");
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Failed to create subscription"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h1>Subscriptions</h1>
      <p>Create a subscription for a customer</p>

      <ApiState
        loading={optionsLoading}
        error={optionsError}
        empty={false}
        onRetry={loadOptions}
      >
        <div className="panel">
          <form onSubmit={createSubscription} className="form-row">
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="">Select Customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.email})
                </option>
              ))}
            </select>

            <select
              value={planId}
              onChange={(e) => setPlanId(e.target.value)}
              required
            >
              <option value="">Select Plan</option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>

            <button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Subscription"}
            </button>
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

              {polling && <p>Waiting for payment confirmation...</p>}
            </div>
          )}
        </div>
      </ApiState>
    </>
  );
}
