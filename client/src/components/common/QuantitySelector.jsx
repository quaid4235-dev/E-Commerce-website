import { Minus, Plus } from 'lucide-react';

const QuantitySelector = ({
  quantity,
  min = 1,
  max = 99,
  onChange,
  disabled = false,
  size = 'md',
}) => {
  const handleDecrease = () => {
    if (quantity > min) {
      onChange(quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < max) {
      onChange(quantity + 1);
    }
  };

  return (
    <div className={`qty-selector qty-selector--${size}`}>
      <button
        type="button"
        className="qty-selector__btn"
        onClick={handleDecrease}
        disabled={disabled || quantity <= min}
        aria-label="Decrease quantity"
      >
        <Minus size={14} />
      </button>
      <span className="qty-selector__value" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className="qty-selector__btn"
        onClick={handleIncrease}
        disabled={disabled || quantity >= max}
        aria-label="Increase quantity"
      >
        <Plus size={14} />
      </button>
    </div>
  );
};

export default QuantitySelector;
