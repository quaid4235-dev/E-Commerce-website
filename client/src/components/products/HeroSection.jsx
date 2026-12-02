import { Link } from 'react-router-dom';
import { ArrowRight, ShieldCheck, Truck } from 'lucide-react';

const HERO_TILES = [
  { src: 'https://images.unsplash.com/photo-1553774661-0651f14b2da4?auto=format&fit=crop&w=900&q=70', alt: 'Wireless headphones' },
  { src: 'https://images.unsplash.com/photo-1585803114088-cd027272106a?auto=format&fit=crop&w=900&q=70', alt: 'Living room furniture' },
  { src: 'https://img.magnific.com/free-photo/woman-activewear-drinks-water-feels-thirsty-after-fitness-training-uses-headphones-listening-music-poses-cityscrapers-takes-break-workout-healthy-lifestyle_273609-54108.jpg?semt=ais_hybrid&w=740&q=80', alt: 'Woman taking a water break after a fitness workout' },
  { src: 'https://images.unsplash.com/photo-1602457472135-c982ce128150?auto=format&fit=crop&w=900&q=70', alt: 'Shopping bag' },
];

const HeroSection = () => {
  return (
    <section className="hero">
      <div className="hero__bg" aria-hidden="true">
        {HERO_TILES.map((tile) => (
          <img
            key={tile.src}
            className="hero__bg-tile"
            src={tile.src}
            alt=""
            aria-hidden="true"
          />
        ))}
      </div>
      <div className="hero__scrim" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__content">
          <p className="hero__eyebrow">SHOPORA &mdash; Shop Smart. Live Better.</p>
          <h1 className="hero__title">
            Discover products you&apos;ll love
          </h1>
          <p className="hero__subtitle">
            Upgrade your everyday lifestyle with hand-picked electronics, apparel, home essentials,
            and carry gear — delivered across Pakistan with Cash on Delivery.
          </p>
          <div className="hero__actions">
            <Link to="/shop" className="btn btn-primary btn-lg">
              Shop Now
              <ArrowRight size={18} />
            </Link>
            <Link to="/shop?featured=true" className="btn btn-outline btn-lg">
              Explore Featured
            </Link>
          </div>
          <div className="hero__trust">
            <span>
              <Truck size={16} aria-hidden="true" />
              Free shipping above Rs. 5,000
            </span>
            <span>
              <ShieldCheck size={16} aria-hidden="true" />
              Verified Quality &amp; COD
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
