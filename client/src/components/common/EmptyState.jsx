import { PackageOpen } from 'lucide-react';

const EmptyState = ({
  icon: Icon = PackageOpen,
  title = 'Nothing found',
  description = 'There are no items to display right now.',
  action = null,
}) => {
  return (
    <div className="state-box">
      <div className="state-box__icon">
        <Icon size={34} aria-hidden="true" />
      </div>
      <h3 className="state-box__title">{title}</h3>
      <p className="state-box__description">{description}</p>
      {action && <div className="state-box__action">{action}</div>}
    </div>
  );
};

export default EmptyState;
