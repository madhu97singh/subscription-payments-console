
import { useEffect, useState } from "react";
import api from "../services/api";

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/plans")
      .then(res => setPlans(res.data.data))
      .catch(() => setError("Unable to load plans"));
  }, []);

  return (
    <>
      <h1>Plans</h1>
      <p>Available subscription plans</p>

      {error && <p>{error}</p>}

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
    </>
  );
}
