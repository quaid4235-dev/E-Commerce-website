import { Filter, RotateCcw } from 'lucide-react';

const ProductFilters = ({
  categories = [],
  selectedCategory,
  minPrice,
  maxPrice,
  inStockOnly,
  onCategoryChange,
  onPriceChange,
  onInStockChange,
  onReset,
}) => {
  return (
    <aside className="filters-panel" aria-label="Product filters">
      <div className="filters-panel__header">
        <h3>
          <Filter size={17} aria-hidden="true" />
          Filters
        </h3>
        <button type="button" className="btn-link" onClick={onReset}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <div className="filter-group">
        <h4 className="filter-group__title">Category</h4>
        <div className="filter-options">
          <label className="filter-radio">
            <input
              type="radio"
              name="category"
              checked={!selectedCategory || selectedCategory === 'all'}
              onChange={() => onCategoryChange('all')}
            />
            <span>All Categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat._id} className="filter-radio">
              <input
                type="radio"
                name="category"
                checked={selectedCategory === cat.slug || selectedCategory === cat._id}
                onChange={() => onCategoryChange(cat.slug)}
              />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-group">
        <h4 className="filter-group__title">Price Range (PKR)</h4>
        <div className="price-inputs">
          <div>
            <label htmlFor="minPrice" className="sr-only">
              Minimum Price
            </label>
            <input
              id="minPrice"
              type="number"
              min="0"
              placeholder="Min Rs."
              value={minPrice}
              onChange={(e) => onPriceChange('minPrice', e.target.value)}
              className="form-control"
            />
          </div>
          <span className="price-inputs__sep">–</span>
          <div>
            <label htmlFor="maxPrice" className="sr-only">
              Maximum Price
            </label>
            <input
              id="maxPrice"
              type="number"
              min="0"
              placeholder="Max Rs."
              value={maxPrice}
              onChange={(e) => onPriceChange('maxPrice', e.target.value)}
              className="form-control"
            />
          </div>
        </div>
      </div>

      <div className="filter-group">
        <label className="filter-checkbox">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
          />
          <span>In-stock products only</span>
        </label>
      </div>
    </aside>
  );
};

export default ProductFilters;
