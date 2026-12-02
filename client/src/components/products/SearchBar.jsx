import { Search, X } from 'lucide-react';

const SearchBar = ({ value, onChange, onSubmit, onClear, placeholder = 'Search products...' }) => {
  return (
    <form className="search-bar" onSubmit={onSubmit} role="search">
      <Search size={18} className="search-bar__icon" aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="search-bar__input"
        aria-label={placeholder}
      />
      {value && (
        <button
          type="button"
          className="search-bar__clear"
          onClick={onClear}
          aria-label="Clear search"
        >
          <X size={16} />
        </button>
      )}
      <button type="submit" className="btn btn-primary btn-sm">
        Search
      </button>
    </form>
  );
};

export default SearchBar;
