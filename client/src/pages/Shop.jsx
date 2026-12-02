import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import SearchBar from '../components/products/SearchBar';
import ProductFilters from '../components/products/ProductFilters';
import ProductGrid from '../components/products/ProductGrid';
import SkeletonLoader from '../components/common/SkeletonLoader';
import Pagination from '../components/common/Pagination';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { getCategoriesApi, getProductsApi } from '../api/productApi';

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const [searchInput, setSearchInput] = useState(initialSearch);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeCategory = searchParams.get('category') || 'all';
  const activeSearch = searchParams.get('search') || '';
  const activeSort = searchParams.get('sort') || 'newest';
  const activeMinPrice = searchParams.get('minPrice') || '';
  const activeMaxPrice = searchParams.get('maxPrice') || '';
  const activeInStock = searchParams.get('inStock') === 'true';
  const activeFeatured = searchParams.get('featured') === 'true';
  const activePage = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  useEffect(() => {
    setSearchInput(activeSearch);
  }, [activeSearch]);

  useEffect(() => {
    getCategoriesApi()
      .then((res) => setCategories(res?.data?.categories || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page: activePage,
        limit: 12,
        sort: activeSort,
      };
      if (activeSearch) params.search = activeSearch;
      if (activeCategory && activeCategory !== 'all') params.category = activeCategory;
      if (activeMinPrice !== '') params.minPrice = activeMinPrice;
      if (activeMaxPrice !== '') params.maxPrice = activeMaxPrice;
      if (activeInStock) params.inStock = true;
      if (activeFeatured) params.featured = true;

      const res = await getProductsApi(params);
      setProducts(res?.data?.products || []);
      setPagination(res?.data?.pagination || { page: 1, limit: 12, total: 0, pages: 0 });
    } catch (err) {
      setError(err.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [
    activePage,
    activeSort,
    activeSearch,
    activeCategory,
    activeMinPrice,
    activeMaxPrice,
    activeInStock,
    activeFeatured,
  ]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const updateParams = (updates, resetPage = true) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === undefined || val === null || val === '' || val === false || val === 'all') {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (resetPage) {
      next.delete('page');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    updateParams({ search: '' });
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setSearchParams({});
    setMobileFiltersOpen(false);
  };

  return (
    <div className="container page-container">
      <div className="shop-header">
        <div>
          <h1 className="page-title">Shop Products</h1>
          <p className="page-subtitle">
            {loading
              ? 'Loading catalog...'
              : `${pagination.total} ${pagination.total === 1 ? 'product' : 'products'} found`}
          </p>
        </div>

        <div className="shop-header__controls">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onSubmit={handleSearchSubmit}
            onClear={handleClearSearch}
            placeholder="Search by name or description..."
          />

          <div className="shop-sort-row">
            <button
              type="button"
              className="btn btn-outline btn-sm shop-filter-toggle"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>

            <label htmlFor="sortSelect" className="sr-only">
              Sort products
            </label>
            <select
              id="sortSelect"
              value={activeSort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="form-control sort-select"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      <div className="shop-layout">
        <div className={`shop-sidebar ${mobileFiltersOpen ? 'shop-sidebar--open' : ''}`}>
          <div className="shop-sidebar__mobile-head">
            <h3>Filter Products</h3>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMobileFiltersOpen(false)}
              aria-label="Close filters"
            >
              <X size={20} />
            </button>
          </div>
          <ProductFilters
            categories={categories}
            selectedCategory={activeCategory}
            minPrice={activeMinPrice}
            maxPrice={activeMaxPrice}
            inStockOnly={activeInStock}
            onCategoryChange={(catSlug) => {
              updateParams({ category: catSlug });
              setMobileFiltersOpen(false);
            }}
            onPriceChange={(field, val) => updateParams({ [field]: val })}
            onInStockChange={(checked) => updateParams({ inStock: checked })}
            onReset={handleResetFilters}
          />
        </div>

        <div className="shop-results">
          {loading ? (
            <SkeletonLoader count={8} />
          ) : error ? (
            <ErrorState message={error} onRetry={fetchProducts} />
          ) : products.length === 0 ? (
            <EmptyState
              title="No matching products"
              description="Try clearing your search query or adjusting the price and category filters."
              action={
                <button type="button" className="btn btn-primary" onClick={handleResetFilters}>
                  Reset All Filters
                </button>
              }
            />
          ) : (
            <>
              <ProductGrid products={products} />
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onPageChange={(nextPage) => updateParams({ page: nextPage }, false)}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
