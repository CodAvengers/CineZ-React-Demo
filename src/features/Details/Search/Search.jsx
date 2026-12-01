import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, SearchX, Sparkles } from "lucide-react";
import Grid from "../../../components/grid";
import { getTrendingThisWeek, searchMulti } from "../../../api";
import "./styles/Search.css";

function usePagedFetch(fetcher, page) {
  const [state, setState] = useState({
    items: [],
    totalPages: 1,
    totalResults: 0,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    fetcher(page)
      .then((data) => {
        if (cancelled) return;
        setState({
          items: data.items || [],
          totalPages: data.totalPages || 1,
          totalResults: data.totalResults ?? data.items?.length ?? 0,
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Search error:", err);
        setState((prev) => ({ ...prev, loading: false, error: "Something went wrong. Try again." }));
      });

    return () => {
      cancelled = true;
    };
  }, [fetcher, page]);

  return state;
}

function Pager({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="search-pager" aria-label="Search pages">
      <button
        type="button"
        className="pagination-button prev-next"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Previous page"
      >
        <ChevronLeft className="pagination-icon" />
      </button>
      <span className="search-pager__label">
        Page <strong>{page}</strong> of {totalPages}
      </span>
      <button
        type="button"
        className="pagination-button prev-next"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Next page"
      >
        <ChevronRight className="pagination-icon" />
      </button>
    </nav>
  );
}

const MAX_TMDB_PAGE = 500;

function SearchResults({ query, page, onPageChange, onItemClick }) {
  const [fetcher] = useState(() => (pageNum) => searchMulti({ query, page: pageNum }));
  const { items, totalPages, totalResults, loading, error } = usePagedFetch(fetcher, page);
  const pageCount = Math.min(totalPages, MAX_TMDB_PAGE);

  return (
    <>
      <header className="search-page__head">
        <span className="search-page__eyebrow">Search</span>
        <h1 className="search-page__title">
          Results for <em>“{query}”</em>
        </h1>
        {!loading && !error && items.length > 0 && (
          <p className="search-page__count">
            {totalResults.toLocaleString()} title{totalResults === 1 ? "" : "s"} found
          </p>
        )}
      </header>

      {error ? (
        <div className="search-empty" role="alert">
          <SearchX size={40} />
          <p>{error}</p>
        </div>
      ) : !loading && items.length === 0 ? (
        <div className="search-empty">
          <SearchX size={40} />
          <h2>No matches for “{query}”</h2>
          <p>Check the spelling or try a different title.</p>
        </div>
      ) : (
        <>
          <Grid
            data={items}
            loading={loading}
            onItemClick={onItemClick}
            mediaType="mixed"
            showViewAll={false}
            showPagination={false}
            singleRow={false}
          />
          <Pager page={page} totalPages={pageCount} onChange={onPageChange} />
        </>
      )}
    </>
  );
}

const fetchTrending = (page) => getTrendingThisWeek({ page });

function TrendingSuggestions({ onItemClick }) {
  const { items, loading, error } = usePagedFetch(fetchTrending, 1);

  return (
    <>
      <header className="search-page__head">
        <span className="search-page__eyebrow">Search</span>
        <h1 className="search-page__title">What are we watching?</h1>
        <p className="search-page__count">
          Start typing in the search bar — results update as you type.
        </p>
      </header>
      {!error && (
        <section className="search-trending">
          <h2 className="search-trending__title">
            <Sparkles size={16} />
            Trending this week
          </h2>
          <Grid
            data={items.slice(0, 18)}
            loading={loading}
            onItemClick={onItemClick}
            mediaType="mixed"
            showViewAll={false}
            showPagination={false}
            singleRow={false}
          />
        </section>
      )}
    </>
  );
}

const Search = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const query = (params.get("query") || "").trim();
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);

  const changePage = (next) => {
    const nextParams = new URLSearchParams({ query });
    if (next > 1) nextParams.set("page", String(next));
    navigate(`/search?${nextParams}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleItemClick = (item) => {
    navigate(`/${item.mediaType}/${item.id}`);
  };

  return (
    <div className="search-page page-rail">
      {query ? (
        <SearchResults
          key={query}
          query={query}
          page={page}
          onPageChange={changePage}
          onItemClick={handleItemClick}
        />
      ) : (
        <TrendingSuggestions onItemClick={handleItemClick} />
      )}
    </div>
  );
};

export default Search;
