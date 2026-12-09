import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Star } from "lucide-react";
import { resizeTmdbImage } from "./image";
import "./DetailsShell.css";

const DetailsShell = ({ backdropUrl, children }) => {
  return (
    <div className="details-shell">
      {backdropUrl && (
        <div className="details-ambient" aria-hidden="true">
          <img src={resizeTmdbImage(backdropUrl, "w780")} alt="" />
        </div>
      )}

      <div className="details-shell__content page-rail">{children}</div>
    </div>
  );
};

/**
 * YouTube-style watch page: info column on the left, player on the right,
 * secondary content under the player. Theater mode puts the player on top.
 */
export function WatchLayout({ theater = false, info, player, below }) {
  return (
    <div className={`watch-layout${theater ? " watch-layout--theater" : ""}`}>
      <div className="watch-layout__player">{player}</div>
      <aside className="watch-layout__info">{info}</aside>
      {below && <div className="watch-layout__below">{below}</div>}
    </div>
  );
}

export function WatchHeader({
  kind,
  title,
  posterUrl,
  meta = [],
  rating,
  genres = [],
  tagline,
  actions = null,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const items = meta.filter(Boolean);

  const goBack = () => {
    // "default" means this page was the first entry, so there's nothing in-app to go back to.
    if (location.key === "default") navigate("/");
    else navigate(-1);
  };

  return (
    <header className="watch-header">
      <div className="watch-header__top">
        <button type="button" className="watch-back" onClick={goBack}>
          <ArrowLeft size={15} />
          Back
        </button>
        {actions}
      </div>

      <div className="watch-header__main">
        {posterUrl && (
          <img
            className="watch-header__poster"
            src={resizeTmdbImage(posterUrl, "w342")}
            alt={`${title} poster`}
          />
        )}
        <div className="watch-header__text">
          {kind && <span className="watch-header__kind">{kind}</span>}
          <h1 className="watch-header__title">{title}</h1>
          {(items.length > 0 || rating > 0) && (
            <div className="watch-header__meta">
              {rating > 0 && (
                <span className="watch-rating">
                  <Star size={13} fill="currentColor" />
                  {rating.toFixed(1)}
                </span>
              )}
              {items.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          )}
          {genres.length > 0 && (
            <ul className="watch-chips" aria-label="Genres">
              {genres.map((genre) => (
                <li key={genre}>{genre}</li>
              ))}
            </ul>
          )}
          {tagline && <p className="watch-tagline">“{tagline}”</p>}
        </div>
      </div>
    </header>
  );
}

export function WatchCard({ title, hint, className = "", children }) {
  return (
    <section className={`watch-card ${className}`.trim()}>
      {(title || hint) && (
        <div className="watch-card__head">
          {title && <h2>{title}</h2>}
          {hint && <span className="watch-card__hint">{hint}</span>}
        </div>
      )}
      {children}
    </section>
  );
}

export function FactList({ title = "Details", items = [] }) {
  const facts = items.filter((item) => item.value);
  if (!facts.length) return null;

  return (
    <WatchCard title={title}>
      <dl className="watch-facts">
        {facts.map((item) => (
          <React.Fragment key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </React.Fragment>
        ))}
      </dl>
    </WatchCard>
  );
}

export default DetailsShell;
