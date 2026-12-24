export default function ApiState({ loading, error, empty, onRetry, children }) {
  if (loading) return <p>Loading...</p>;

  if (error) {
    return (
      <p>
        {error} <button onClick={onRetry}>Retry</button>
      </p>
    );
  }

  if (empty) return <p>No data found.</p>;

  return children;
}