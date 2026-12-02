import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Loader2,
} from 'lucide-react';
import { getProductByIdApi } from '../api/productApi';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import QuantitySelector from '../components/common/QuantitySelector';
import SkeletonLoader from '../components/common/SkeletonLoader';
import ProductGrid from '../components/products/ProductGrid';
import NotFound from './NotFound';
import { calculateDiscountPercent, formatCurrency } from '../utils/formatCurrency';
import { FALLBACK_PRODUCT_IMAGE, handleImageError, resolveImageUrl } from '../utils/imageHelper';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submittingAction, setSubmittingAction] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setSelectedImageIdx(0);
    setQuantity(1);

    getProductByIdApi(id)
      .then((res) => {
        if (!active) return;
        setProduct(res.data.product);
        setRelatedProducts(res.data.relatedProducts || []);
      })
      .catch(() => {
        if (active) setNotFound(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container page-container">
        <SkeletonLoader type="details" />
      </div>
    );
  }

  if (notFound || !product) {
    return <NotFound message="The product you are looking for does not exist or is no longer available." />;
  }

  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : [FALLBACK_PRODUCT_IMAGE];
  const mainImage = resolveImageUrl(images[selectedImageIdx] || images[0], FALLBACK_PRODUCT_IMAGE);
  const discount = calculateDiscountPercent(product.price, product.originalPrice);
  const inStock = product.stock > 0;

  const handleAdd = async (goToCheckout = false) => {
    if (!inStock) return;

    if (!isAuthenticated) {
      toast.info('Please log in to add items to your shopping cart');
      navigate('/login', { state: { from: location } });
      return;
    }

    setSubmittingAction(goToCheckout ? 'buy' : 'add');
    try {
      const res = await addItem(product._id, quantity);
      toast.success(res.message || `"${product.name}" added to cart`);
      if (goToCheckout) {
        navigate('/checkout');
      }
    } catch (err) {
      toast.error(err.message || 'Unable to add item to cart');
    } finally {
      setSubmittingAction('');
    }
  };

  return (
    <div className="container page-container">
      <div className="breadcrumb">
        <Link to="/shop" className="btn-link">
          <ArrowLeft size={16} />
          Back to Shop
        </Link>
        {product.category && (
          <>
            <span>/</span>
            <Link to={`/shop?category=${product.category.slug}`}>{product.category.name}</Link>
          </>
        )}
      </div>

      <div className="product-details">
        <div className="product-gallery">
          <div className="product-gallery__main">
            <img
              src={mainImage}
              alt={product.name}
              onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
            />
            {discount > 0 && <span className="badge badge--discount">-{discount}%</span>}
          </div>

          {images.length > 1 && (
            <div className="product-gallery__thumbs">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  className={`gallery-thumb ${idx === selectedImageIdx ? 'gallery-thumb--active' : ''}`}
                  onClick={() => setSelectedImageIdx(idx)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img
                    src={resolveImageUrl(img, FALLBACK_PRODUCT_IMAGE)}
                    alt={`${product.name} view ${idx + 1}`}
                    onError={(e) => handleImageError(e, FALLBACK_PRODUCT_IMAGE)}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info">
          <div className="product-info__meta">
            <span className="tag-pill">{product.category?.name || 'General'}</span>
            <span className="sku-text">SKU: {product.sku}</span>
          </div>

          <h1 className="product-info__title">{product.name}</h1>

          <div className="product-info__pricing">
            <span className="product-info__price">{formatCurrency(product.price)}</span>
            {product.originalPrice > product.price && (
              <>
                <span className="product-info__original">{formatCurrency(product.originalPrice)}</span>
                <span className="save-pill">Save {discount}%</span>
              </>
            )}
          </div>

          <div className="product-info__stock">
            {inStock ? (
              <span className="stock-status stock-status--in">
                <CheckCircle2 size={17} />
                In Stock ({product.stock} available)
              </span>
            ) : (
              <span className="stock-status stock-status--out">
                <XCircle size={17} />
                Out of Stock
              </span>
            )}
          </div>

          <p className="product-info__description">{product.description}</p>

          <div className="product-info__purchase">
            <div className="purchase-qty">
              <span className="purchase-qty__label">Quantity</span>
              <QuantitySelector
                quantity={quantity}
                min={1}
                max={Math.max(1, product.stock)}
                disabled={!inStock || Boolean(submittingAction)}
                onChange={setQuantity}
              />
            </div>

            <div className="purchase-buttons">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                disabled={!inStock || Boolean(submittingAction)}
                onClick={() => handleAdd(false)}
              >
                {submittingAction === 'add' ? (
                  <>
                    <Loader2 size={18} className="spin-icon" />
                    Adding...
                  </>
                ) : (
                  <>
                    <ShoppingCart size={18} />
                    {inStock ? 'Add to Cart' : 'Out of Stock'}
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn btn-outline btn-lg"
                disabled={!inStock || Boolean(submittingAction)}
                onClick={() => handleAdd(true)}
              >
                {submittingAction === 'buy' ? (
                  <>
                    <Loader2 size={18} className="spin-icon" />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <Zap size={18} />
                    Buy Now
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="product-guarantees">
            <div>
              <Truck size={18} aria-hidden="true" />
              <span>Free shipping on orders above Rs. 5,000</span>
            </div>
            <div>
              <ShieldCheck size={18} aria-hidden="true" />
              <span>Cash on Delivery available nationwide</span>
            </div>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="section related-section">
          <div className="section-header">
            <h2 className="section-title">Related Products</h2>
          </div>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
