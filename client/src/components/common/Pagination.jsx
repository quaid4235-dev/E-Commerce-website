import { ChevronLeft, ChevronRight } from 'lucide-react';

const Pagination = ({ page = 1, pages = 1, onPageChange }) => {
  if (!pages || pages <= 1) return null;

  const pageNumbers = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(pages, page + 2);
  for (let i = start; i <= end; i += 1) {
    pageNumbers.push(i);
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      <div className="pagination__pages">
        {start > 1 && (
          <>
            <button type="button" className="pagination__num" onClick={() => onPageChange(1)}>
              1
            </button>
            {start > 2 && <span className="pagination__ellipsis">...</span>}
          </>
        )}

        {pageNumbers.map((num) => (
          <button
            key={num}
            type="button"
            className={`pagination__num ${num === page ? 'pagination__num--active' : ''}`}
            onClick={() => onPageChange(num)}
            aria-current={num === page ? 'page' : undefined}
          >
            {num}
          </button>
        ))}

        {end < pages && (
          <>
            {end < pages - 1 && <span className="pagination__ellipsis">...</span>}
            <button type="button" className="pagination__num" onClick={() => onPageChange(pages)}>
              {pages}
            </button>
          </>
        )}
      </div>

      <button
        type="button"
        className="btn btn-outline btn-sm"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRight size={16} />
      </button>
    </nav>
  );
};

export default Pagination;
