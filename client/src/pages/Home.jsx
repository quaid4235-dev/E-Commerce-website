import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Award,
  RotateCcw,
  Headphones,
  Mail,
  Zap,
} from 'lucide-react';
import HeroSection from '../components/products/HeroSection';
import CategoryCard from '../components/products/CategoryCard';
import ProductGrid from '../components/products/ProductGrid';
import SkeletonLoader from '../components/common/SkeletonLoader';
import ErrorState from '../components/common/ErrorState';
import {
  getCategoriesApi,
  getProductsApi,
  subscribeNewsletterApi,
} from '../api/productApi';
import { isValidEmail } from '../utils/validators';
import { useToast } from '../hooks/useToast';

const WHY_SHOP_ITEMS = [
  {
    icon: ShieldCheck,
    title: 'Secure Shopping',
    description: 'Protected accounts, verified Cash on Delivery, and safe checkout.',
  },
  {
    icon: Award,
    title: 'Quality Products',
    description: 'Carefully inspected electronics, apparel, and lifestyle essentials.',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: 'Simple 7-day return & exchange policy on eligible undamaged items.',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    description: 'Dedicated support team ready to assist with orders and sizing.',
  },
];

const Home = () => {
  const toast = useToast();
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const loadHomepageData = async () => {
    setLoading(true);
    setError('');
    try {
      const [catRes, featRes, newRes] = await Promise.all([
        getCategoriesApi(),
        getProductsApi({ featured: true, limit: 8 }),
        getProductsApi({ sort: 'newest', limit: 4 }),
      ]);

      setCategories(catRes?.data?.categories || []);
      setFeaturedProducts(featRes?.data?.products || []);
      setNewArrivals(newRes?.data?.products || []);
    } catch (err) {
      setError(err.message || 'Failed to load storefront data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHomepageData();
  }, []);

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    const trimmed = newsletterEmail.trim();
    if (!isValidEmail(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }

    setNewsletterError('');
    setSubscribing(true);
    try {
      const res = await subscribeNewsletterApi(trimmed);
      toast.success(res.message || 'Subscribed successfully!');
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterError(err.message || 'Subscription failed.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="home-page">
      <HeroSection />

      {/* Shop by Category */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Shop by Category</h2>
              <p className="section-subtitle">Explore curated departments tailored for daily needs</p>
            </div>
            <Link to="/shop" className="btn-link">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {error ? (
            <ErrorState message={error} onRetry={loadHomepageData} />
          ) : (
            <div className="category-grid">
              {categories.map((cat) => (
                <CategoryCard key={cat._id} category={cat} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="section section--tinted">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">Top picks loved by our customers across Pakistan</p>
            </div>
            <Link to="/shop?featured=true" className="btn-link">
              Shop Featured <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <SkeletonLoader count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadHomepageData} />
          ) : (
            <ProductGrid products={featuredProducts} />
          )}
        </div>
      </section>

      {/* Promotional Banner */}
      <section className="section">
        <div className="container">
          <div className="promo-banner">
            <div className="promo-banner__content">
              <span className="promo-banner__tag">
                <Zap size={15} aria-hidden="true" />
                Nationwide Delivery Offer
              </span>
              <h2>Free Delivery on Orders Above Rs. 5,000</h2>
              <p>
                Combine your favorite tech, apparel, and lifestyle essentials in one cart and enjoy
                zero shipping charges anywhere in Pakistan.
              </p>
              <Link to="/shop" className="btn btn-white btn-lg">
                Start Shopping
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <div>
              <h2 className="section-title">New Arrivals</h2>
              <p className="section-subtitle">Freshly added items straight to our catalog</p>
            </div>
            <Link to="/shop?sort=newest" className="btn-link">
              See All New <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <SkeletonLoader count={4} />
          ) : error ? (
            <ErrorState message={error} onRetry={loadHomepageData} />
          ) : (
            <ProductGrid products={newArrivals} />
          )}
        </div>
      </section>

      {/* Why Shop With Us */}
      <section className="section section--tinted">
        <div className="container">
          <div className="section-header section-header--centered">
            <h2 className="section-title">Why Shop With Us</h2>
            <p className="section-subtitle">
              Built for reliability, transparent PKR pricing, and customer peace of mind
            </p>
          </div>

          <div className="benefits-grid">
            {WHY_SHOP_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="benefit-card">
                  <div className="benefit-card__icon">
                    <Icon size={24} aria-hidden="true" />
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="section">
        <div className="container">
          <div className="newsletter-box">
            <div className="newsletter-box__copy">
              <div className="newsletter-box__icon">
                <Mail size={24} aria-hidden="true" />
              </div>
              <div>
                <h2>Stay Updated on New Drops &amp; Offers</h2>
                <p>
                  Subscribe with your email to be notified about restocks, seasonal bundles, and new
                  arrivals.
                </p>
              </div>
            </div>

            <form className="newsletter-box__form" onSubmit={handleNewsletterSubmit} noValidate>
              <div className="newsletter-box__input-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => {
                    setNewsletterEmail(e.target.value);
                    if (newsletterError) setNewsletterError('');
                  }}
                  placeholder="Enter your email address"
                  className="form-control"
                />
                <button type="submit" className="btn btn-primary" disabled={subscribing}>
                  {subscribing ? 'Subscribing...' : 'Subscribe'}
                </button>
              </div>
              {newsletterError && <span className="form-error">{newsletterError}</span>}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
