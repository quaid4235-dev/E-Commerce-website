import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingCart, Eye, Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useCart } from '../../hooks/useCart';
import { useToast } from '../../hooks/useToast';
import { calculateDiscountPercent, formatCurrency } from '../../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../../utils/imageHelper';

const ProductCard = ({ product }) => {
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [adding, setAdding] = useState(false);

  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const inStock = product.stock > 0;
  const primaryImage = resolveImageUrl(product.images?.[0], FALLBACK_PRODUCT_IMAGE);

  const handleAddToCart = async () => {
    if (!inStock) return;

    if (!isAuthenticated) {
      toast.info('Please log in to add items to your cart');
      navigate('/login', { state: { from: location } });
      return;
    }

    setAdding(true);
    try {
      const res = await addItem(product._id, 1);
      toast.success(res.message || `"${product.name}" added to cart`);
    } catch (error) {
      toast.error(error.message || 'Could not add product to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product._id}`} className="product-card__image-wrap">
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
        />
        {discount > 0 && <span className="badge badge--discount">-{discount}%</span>}
        {!inStock && <span className="badge badge--out">Out of Stock</span>}
      </Link>

      <div className="product-card__body">
        <div className="product-card__meta">
          <span className="product-card__category">
            {product.category?.name || 'General'}
          </span>
          <span className={`stock-pill ${inStock ? 'stock-pill--in' : 'stock-pill--out'}`}>
            {inStock ? `${product.stock} in stock` : 'Sold out'}
          </span>
        </div>

        <Link to={`/product/${product._id}`} className="product-card__title">
          {product.name}
        </Link>

        <div className="product-card__pricing">
          <span className="price-current">{formatCurrency(product.price)}</span>
          {product.originalPrice > product.price && (
            <span className="price-original">{formatCurrency(product.originalPrice)}</span>
          )}
        </div>

        <div className="product-card__actions">
          <button
            type="button"
            className="btn btn-primary btn-sm product-card__add-btn"
            disabled={!inStock || adding}
            onClick={handleAddToCart}
          >
            {adding ? (
              <>
                <Loader2 size={15} className="spin-icon" />
                Adding...
              </>
            ) : (
              <>
                <ShoppingCart size={15} />
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </>
            )}
          </button>
          <Link
            to={`/product/${product._id}`}
            className="btn btn-outline btn-sm"
            aria-label={`View details for ${product.name}`}
          >
            <Eye size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
