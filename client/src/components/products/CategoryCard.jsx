import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { FALLBACK_CATEGORY_IMAGE, handleImageError, resolveImageUrl } from '../../utils/imageHelper';

const CategoryCard = ({ category }) => {
  return (
    <Link to={`/shop?category=${category.slug}`} className="category-card">
      <div className="category-card__image-wrap">
        <img
          src={resolveImageUrl(category.image, FALLBACK_CATEGORY_IMAGE)}
          alt={category.name}
          loading="lazy"
          onError={(e) => handleImageError(e, FALLBACK_CATEGORY_IMAGE)}
        />
      </div>
      <div className="category-card__body">
        <h3 className="category-card__title">{category.name}</h3>
        <span className="category-card__cta">
          Browse <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
};

export default CategoryCard;
