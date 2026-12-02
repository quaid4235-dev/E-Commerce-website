import { Link } from 'react-router-dom';
import { Trash2, AlertTriangle } from 'lucide-react';
import QuantitySelector from '../common/QuantitySelector';
import { formatCurrency } from '../../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../../utils/imageHelper';

const CartItem = ({ item, onQuantityChange, onRemove, disabled = false }) => {
  const { product, quantity, subtotal, isAvailable, exceedsStock } = item;
  const imageSrc = resolveImageUrl(product?.images?.[0], FALLBACK_PRODUCT_IMAGE);

  return (
    <div className={`cart-item ${!isAvailable || exceedsStock ? 'cart-item--warning' : ''}`}>
      <Link to={`/product/${product._id}`} className="cart-item__image">
        <img
          src={imageSrc}
          alt={product.name}
          onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
        />
      </Link>

      <div className="cart-item__details">
        <Link to={`/product/${product._id}`} className="cart-item__title">
          {product.name}
        </Link>
        <p className="cart-item__unit-price">{formatCurrency(product.price)} each</p>

        {!isAvailable && (
          <p className="cart-item__alert">
            <AlertTriangle size={14} /> This product is currently out of stock or unavailable.
          </p>
        )}
        {isAvailable && exceedsStock && (
          <p className="cart-item__alert">
            <AlertTriangle size={14} /> Only {product.stock} unit(s) left in stock. Please reduce
            quantity.
          </p>
        )}
      </div>

      <div className="cart-item__controls">
        <QuantitySelector
          quantity={quantity}
          min={1}
          max={Math.max(1, product.stock || 1)}
          disabled={disabled || !isAvailable}
          onChange={(nextQty) => onQuantityChange(product._id, nextQty)}
          size="sm"
        />
      </div>

      <div className="cart-item__subtotal">
        <span>{formatCurrency(subtotal)}</span>
      </div>

      <button
        type="button"
        className="icon-btn icon-btn--danger"
        onClick={() => onRemove(product._id, product.name)}
        disabled={disabled}
        aria-label={`Remove ${product.name} from cart`}
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};

export default CartItem;
