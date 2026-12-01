import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function GridPagination({
  page,
  pageCount,
  maxPage,
  locked,
  onPageChange,
}) {
  return (
    <ul className="pagination">
      <li>
        <button
          onClick={() => onPageChange(page - 1)}
          disabled={page === 1 || locked}
          className="pagination-button prev-next"
          aria-label="Previous page"
        >
          <ChevronLeft className="pagination-icon" />
        </button>
      </li>

      {Array.from({ length: pageCount }, (_, i) => i + 1).map((number) => (
        <li key={number}>
          <button
            onClick={() => onPageChange(number)}
            disabled={locked}
            className={`pagination-button${page === number ? " active" : ""}`}
            aria-current={page === number ? "page" : undefined}
          >
            {number}
          </button>
        </li>
      ))}

      <li>
        <button
          onClick={() => onPageChange(page + 1)}
          disabled={page >= maxPage || locked}
          className="pagination-button prev-next"
          aria-label="Next page"
        >
          <ChevronRight className="pagination-icon" />
        </button>
      </li>
    </ul>
  );
}
