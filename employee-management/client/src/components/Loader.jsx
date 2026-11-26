function Loader({ rows = 5 }) {
  return (
    <div className="skeleton-wrap" role="status" aria-live="polite" aria-label="Loading employees">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-row">
          <div className="skeleton-box" />
          <div className="skeleton-box skeleton-box--sm" />
          <div className="skeleton-box" />
          <div className="skeleton-box skeleton-box--sm" />
          <div className="skeleton-box skeleton-box--sm" />
        </div>
      ))}
    </div>
  );
}

export default Loader;
