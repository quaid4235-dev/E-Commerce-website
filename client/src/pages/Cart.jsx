import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import CartItem from '../components/cart/CartItem';
import CartSummary from '../components/cart/CartSummary';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmationModal from '../components/common/ConfirmationModal';

const Cart = () => {
  const { cart, items, cartLoading, updateItemQuantity, removeItem, clearCart } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [busyItemId, setBusyItemId] = useState(null);
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null, // 'remove' | 'clear'
    productId: null,
    productName: '',
  });
  const [modalLoading, setModalLoading] = useState(false);

  const handleQuantityChange = async (productId, nextQty) => {
    setBusyItemId(productId);
    try {
      await updateItemQuantity(productId, nextQty);
    } catch (err) {
      toast.error(err.message || 'Could not update item quantity');
    } finally {
      setBusyItemId(null);
    }
  };

  const handleConfirmAction = async () => {
    setModalLoading(true);
    try {
      if (confirmState.type === 'remove' && confirmState.productId) {
        await removeItem(confirmState.productId);
        toast.info(`Removed "${confirmState.productName}" from cart`);
      } else if (confirmState.type === 'clear') {
        await clearCart();
        toast.info('Shopping cart cleared');
      }
      setConfirmState({ open: false, type: null, productId: null, productName: '' });
    } catch (err) {
      toast.error(err.message || 'Action failed');
    } finally {
      setModalLoading(false);
    }
  };

  if (cartLoading && items.length === 0) {
    return (
      <div className="container page-container">
        <LoadingSpinner fullPage text="Loading your shopping cart..." />
      </div>
    );
  }

  return (
    <div className="container page-container">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">
            {items.length === 0
              ? 'Your cart is currently empty'
              : `${cart.itemCount} item(s) saved in your account cart`}
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() =>
              setConfirmState({
                open: true,
                type: 'clear',
                productId: null,
                productName: '',
              })
            }
          >
            <Trash2 size={15} />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your shopping cart is empty"
          description="Browse our latest products and add items to your cart to get started."
          action={
            <Link to="/shop" className="btn btn-primary">
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="cart-layout">
          <div className="cart-items-list">
            {items.map((item) => (
              <CartItem
                key={item.product._id}
                item={item}
                disabled={busyItemId === item.product._id}
                onQuantityChange={handleQuantityChange}
                onRemove={(productId, productName) =>
                  setConfirmState({
                    open: true,
                    type: 'remove',
                    productId,
                    productName,
                  })
                }
              />
            ))}
          </div>

          <CartSummary cart={cart} onCheckout={() => navigate('/checkout')} />
        </div>
      )}

      <ConfirmationModal
        isOpen={confirmState.open}
        title={confirmState.type === 'clear' ? 'Clear Shopping Cart?' : 'Remove Item?'}
        message={
          confirmState.type === 'clear'
            ? 'This will remove all products from your shopping cart.'
            : `Are you sure you want to remove "${confirmState.productName}" from your cart?`
        }
        confirmText={confirmState.type === 'clear' ? 'Clear Cart' : 'Remove'}
        loading={modalLoading}
        onConfirm={handleConfirmAction}
        onCancel={() =>
          setConfirmState({ open: false, type: null, productId: null, productName: '' })
        }
      />
    </div>
  );
};

export default Cart;
