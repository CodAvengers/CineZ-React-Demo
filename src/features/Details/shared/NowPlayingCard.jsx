import React from "react";
import { SkipBack, SkipForward, Star } from "lucide-react";

function formatDate(value) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

const NowPlayingCard = ({
  season,
  episode,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  nextLabel = "Next episode",
}) => {
  if (!episode) return null;

  const meta = [
    formatDate(episode.airDate),
    episode.runtime ? `${episode.runtime} min` : null,
  ].filter(Boolean);

  return (
    <section className="watch-card watch-now" aria-label="Now playing episode">
      {episode.stillUrl && (
        <img className="watch-now__still" src={episode.stillUrl} alt="" />
      )}
      <div className="watch-now__body">
        <span className="watch-now__label">
          Season {season} · Episode {episode.episodeNumber}
        </span>
        <h2 className="watch-now__title">{episode.name}</h2>
        {(meta.length > 0 || episode.rating > 0) && (
          <div className="watch-now__meta">
            {episode.rating > 0 && (
              <span className="watch-rating">
                <Star size={12} fill="currentColor" />
                {episode.rating.toFixed(1)}
              </span>
            )}
            {meta.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        )}
        {episode.overview && <p>{episode.overview}</p>}
        <div className="watch-now__nav">
          <button
            type="button"
            className="watch-pill"
            onClick={onPrev}
            disabled={!hasPrev}
          >
            <SkipBack size={14} />
            Previous
          </button>
          <button
            type="button"
            className="watch-pill watch-pill--primary"
            onClick={onNext}
            disabled={!hasNext}
          >
            {nextLabel}
            <SkipForward size={14} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default NowPlayingCard;
