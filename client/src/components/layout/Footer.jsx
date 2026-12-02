import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand-col">
          <Link to="/" className="footer__brand">
            <img
              className="navbar__logo"
              src="/images/shopora-logo.png"
              alt="SHOPORA — Shop Smart. Live Better."
            />
          </Link>
          <p className="footer__desc">
            Your trusted Pakistani online store for electronics, fashion, home essentials, and
            everyday gear with transparent pricing in PKR and reliable Cash on Delivery.
          </p>
          <div className="footer__socials">
            <a href="#facebook" aria-label="Facebook" onClick={(e) => e.preventDefault()}>
              <Facebook size={18} />
            </a>
            <a href="#instagram" aria-label="Instagram" onClick={(e) => e.preventDefault()}>
              <Instagram size={18} />
            </a>
            <a href="#twitter" aria-label="Twitter" onClick={(e) => e.preventDefault()}>
              <Twitter size={18} />
            </a>
          </div>
        </div>

        <div className="footer__col">
          <h4>Quick Links</h4>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/shop">Shop All Products</Link>
            </li>
            <li>
              <Link to="/shop?sort=newest">New Arrivals</Link>
            </li>
            <li>
              <Link to="/cart">Shopping Cart</Link>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h4>Customer Service</h4>
          <ul>
            <li>
              <Link to="/orders">Track &amp; View Orders</Link>
            </li>
            <li>
              <Link to="/account">My Account</Link>
            </li>
            <li>
              <Link to="/shop?inStock=true">In-Stock Guarantee</Link>
            </li>
            <li>
              <a href="#privacy" onClick={(e) => e.preventDefault()}>
                Privacy Policy
              </a>
            </li>
            <li>
              <a href="#terms" onClick={(e) => e.preventDefault()}>
                Terms &amp; Conditions
              </a>
            </li>
          </ul>
        </div>

        <div className="footer__col">
          <h4>Contact Information</h4>
          <ul className="footer__contact">
            <li>
              <MapPin size={16} aria-hidden="true" />
              <span>Gulberg III, Lahore, Pakistan</span>
            </li>
            <li>
              <Phone size={16} aria-hidden="true" />
              <span>+92 300 1234567</span>
            </li>
            <li>
              <Mail size={16} aria-hidden="true" />
              <span>support@shopora.pk</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <p>&copy; {currentYear} SHOPORA. All rights reserved.</p>
          <p>Cash on Delivery Nationwide &bull; Free Shipping Above Rs. 5,000</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
