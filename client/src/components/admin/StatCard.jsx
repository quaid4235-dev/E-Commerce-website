const StatCard = ({ title, value, subtitle, icon: Icon, tone = 'primary' }) => {
  return (
    <div className="stat-card">
      <div className="stat-card__top">
        <div>
          <span className="stat-card__title">{title}</span>
          <h3 className="stat-card__value">{value}</h3>
        </div>
        {Icon && (
          <div className={`stat-card__icon stat-card__icon--${tone}`}>
            <Icon size={22} aria-hidden="true" />
          </div>
        )}
      </div>
      {subtitle && <p className="stat-card__subtitle">{subtitle}</p>}
    </div>
  );
};

export default StatCard;
