import { Link } from 'react-router-dom';
import { ArrowRight, Truck } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

const CartSummary = ({ cart, onCheckout, showCheckoutBtn = true }) => {
  const {
    items = [],
    itemCount = 0,
    subtotal = 0,
    shippingFee = 0,
    discount = 0,
    totalAmount = 0,
    freeShippingThreshold = 5000,
    hasUnavailableItems = false,
  } = cart;

  const isEmpty = items.length === 0;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  return (
    <div className="summary-card">
      <h2 className="summary-card__title">Order Summary</h2>

      {!isEmpty && (
        <div className="shipping-progress">
          <Truck size={16} aria-hidden="true" />
          {remainingForFreeShipping === 0 ? (
            <span>You qualify for <strong>Free Shipping</strong>!</span>
          ) : (
            <span>
              Add <strong>{formatCurrency(remainingForFreeShipping)}</strong> more for free shipping
            </span>
          )}
        </div>
      )}

      <div className="summary-rows">
        <div className="summary-row">
          <span>Items ({itemCount})</span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>Shipping Fee</span>
          <span>{shippingFee === 0 && !isEmpty ? 'Free' : formatCurrency(shippingFee)}</span>
        </div>
        {discount > 0 && (
          <div className="summary-row summary-row--discount">
            <span>Discount</span>
            <span>-{formatCurrency(discount)}</span>
          </div>
        )}
        <div className="summary-divider" />
        <div className="summary-row summary-row--total">
          <span>Grand Total</span>
          <span>{formatCurrency(totalAmount)}</span>
        </div>
      </div>

      {hasUnavailableItems && !isEmpty && (
        <p className="summary-warning">
          Please adjust or remove unavailable/over-stock items before checking out.
        </p>
      )}

      {showCheckoutBtn && (
        <div className="summary-actions">
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={isEmpty || hasUnavailableItems}
            onClick={onCheckout}
          >
            Proceed to Checkout
            <ArrowRight size={17} />
          </button>
          <Link to="/shop" className="btn btn-outline btn-block">
            Continue Shopping
          </Link>
        </div>
      )}
    </div>
  );
};

export default CartSummary;
