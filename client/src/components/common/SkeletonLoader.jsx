const SkeletonCard = () => (
  <div className="product-card skeleton-card" aria-hidden="true">
    <div className="skeleton-box skeleton-image" />
    <div className="product-card__body">
      <div className="skeleton-box skeleton-line skeleton-line--sm" />
      <div className="skeleton-box skeleton-line skeleton-line--lg" />
      <div className="skeleton-box skeleton-line skeleton-line--md" />
      <div className="skeleton-box skeleton-btn" />
    </div>
  </div>
);

const SkeletonLoader = ({ count = 8, type = 'cards' }) => {
  if (type === 'details') {
    return (
      <div className="skeleton-details" aria-hidden="true">
        <div className="skeleton-box skeleton-details__img" />
        <div className="skeleton-details__info">
          <div className="skeleton-box skeleton-line skeleton-line--sm" />
          <div className="skeleton-box skeleton-line skeleton-line--lg" />
          <div className="skeleton-box skeleton-line skeleton-line--md" />
          <div className="skeleton-box skeleton-para" />
          <div className="skeleton-box skeleton-btn" />
        </div>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
};

export default SkeletonLoader;
