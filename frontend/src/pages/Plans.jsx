
import { useEffect, useState } from "react";
import api from "../services/api";
import ApiState from "../components/ApiState";

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPlans = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/plans");
      setPlans(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load plans");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  return (
    <>
      <h1>Plans</h1>
      <p>Available subscription plans</p>

      <ApiState
        loading={loading}
        error={error}
        empty={plans.length === 0}
        onRetry={loadPlans}
      >
        <div className="card-grid">
          {plans.map(plan => (
            <div className="card" key={plan.id}>
              <h3>{plan.name}</h3>
              <h2>
                {plan.currency} {(Number(plan.price_minor) / 100).toFixed(2)}
              </h2>
              <p>Plan ID: {plan.id}</p>
              <strong>Commodities</strong>
              <ul>
                {(Array.isArray(plan.commodities)
                  ? plan.commodities
                  : JSON.parse(plan.commodities || "[]")
                ).map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </ApiState>
    </>
  );
}
