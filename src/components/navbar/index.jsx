import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, Search, X } from "lucide-react";
import "./styles/navbar.css";
import logo from "../../assets/CineZ.svg";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/movies", label: "Movies" },
  { to: "/tv-shows", label: "Series" },
];

const SEARCH_PATH = "/search";
const TYPE_DEBOUNCE_MS = 300;

function searchUrl(query) {
  const trimmed = query.trim();
  return trimmed
    ? `${SEARCH_PATH}?query=${encodeURIComponent(trimmed)}`
    : SEARCH_PATH;
}

function isTypingTarget(el) {
  return (
    el &&
    (el.tagName === "INPUT" ||
      el.tagName === "TEXTAREA" ||
      el.tagName === "SELECT" ||
      el.isContentEditable)
  );
}

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);
  const debounceRef = useRef(0);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const onSearchPage = location.pathname === SEARCH_PATH;

  useEffect(() => {
    if (!onSearchPage) {
      setQuery("");
      return;
    }
    // While the user is typing, the input is the source of truth for the URL.
    if (document.activeElement === inputRef.current) return;
    setQuery(new URLSearchParams(location.search).get("query") || "");
  }, [onSearchPage, location.search]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey)
        return;
      if (isTypingTarget(document.activeElement)) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => () => window.clearTimeout(debounceRef.current), []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const goToSearch = (value, { replace = onSearchPage } = {}) => {
    window.clearTimeout(debounceRef.current);
    navigate(searchUrl(value), { replace });
  };

  const handleFocus = () => {
    if (!onSearchPage) goToSearch(query, { replace: false });
  };

  const handleChange = (event) => {
    const value = event.target.value;
    setQuery(value);
    window.clearTimeout(debounceRef.current);
    debounceRef.current = window.setTimeout(
      () => navigate(searchUrl(value), { replace: true }),
      TYPE_DEBOUNCE_MS,
    );
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    goToSearch(query);
  };

  const handleKeyDown = (event) => {
    if (event.key !== "Escape") return;
    if (query) {
      setQuery("");
      goToSearch("");
    } else {
      inputRef.current?.blur();
    }
  };

  const clearSearch = () => {
    setQuery("");
    goToSearch("");
    inputRef.current?.focus();
  };

  return (
    <>
      <header
        className={`site-header${scrolled || menuOpen ? " is-scrolled" : ""}`}
      >
        <nav className="site-nav" aria-label="Main">
          <Link to="/" className="site-nav__logo" aria-label="CineZ home">
            <img src={logo} alt="CineZ" />
          </Link>

          <ul className="site-nav__links">
            {LINKS.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end={link.end} className="site-nav__link">
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <form
            className={`site-search${onSearchPage ? " is-active" : ""}`}
            role="search"
            onSubmit={handleSubmit}
          >
            <Search
              className="site-search__icon"
              size={17}
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="search"
              className="site-search__input"
              placeholder="Search movies & series"
              aria-label="Search movies and series"
              autoComplete="off"
              enterKeyHint="search"
              value={query}
              onFocus={handleFocus}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
            {query ? (
              <button
                type="button"
                className="site-search__clear"
                onClick={clearSearch}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            ) : (
              <kbd className="site-search__kbd" aria-hidden="true">
                /
              </kbd>
            )}
          </form>

          <button
            type="button"
            className="site-nav__toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="site-drawer"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </nav>
      </header>

      <div
        className={`site-drawer__backdrop${menuOpen ? " is-open" : ""}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <div
        id="site-drawer"
        className={`site-drawer${menuOpen ? " is-open" : ""}`}
        inert={!menuOpen}
      >
        <ul>
          {LINKS.map((link, index) => (
            <li key={link.to} style={{ "--i": index }}>
              <NavLink
                to={link.to}
                end={link.end}
                className="site-drawer__link"
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default Navbar;
