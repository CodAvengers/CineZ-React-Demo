import React, { useEffect, useRef } from "react";
import { WatchCard } from "./DetailsShell";

function EpisodeSkeletons() {
  return Array.from({ length: 4 }, (_, index) => (
    <li key={index} className="watch-episode watch-episode--skeleton" aria-hidden="true">
      <span className="watch-episode__thumb skeleton" />
      <span className="watch-episode__info">
        <span className="skeleton" style={{ height: 12, width: "80%" }} />
        <span className="skeleton" style={{ height: 10, width: "45%" }} />
      </span>
    </li>
  ));
}

const EpisodePanel = ({
  seasons = [],
  selectedSeason,
  onSeasonChange,
  episodes = [],
  selectedEpisode,
  onEpisodeChange,
  loading = false,
}) => {
  const listRef = useRef(null);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector('[aria-current="true"]');
    if (!list || !item) return;
    const top = item.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: top - 8, behavior: "smooth" });
    }
  }, [selectedEpisode, episodes]);

  return (
    <WatchCard
      title="Episodes"
      hint={episodes.length ? `${episodes.length} in season ${selectedSeason}` : null}
      className="watch-episodes"
    >
      {seasons.length > 1 && (
        <div className="watch-seasons" role="tablist" aria-label="Seasons">
          {seasons.map((season) => {
            const isActive = season.seasonNumber === selectedSeason;
            return (
              <button
                key={season.seasonNumber}
                type="button"
                role="tab"
                aria-selected={isActive}
                title={season.name}
                className={`watch-season${isActive ? " is-active" : ""}`}
                onClick={() => onSeasonChange(season.seasonNumber)}
              >
                Season {season.seasonNumber}
              </button>
            );
          })}
        </div>
      )}

      <ol className="watch-episodes__list" ref={listRef}>
        {loading && !episodes.length ? (
          <EpisodeSkeletons />
        ) : (
          episodes.map((ep) => {
            const isActive = ep.episodeNumber === selectedEpisode;
            return (
              <li key={ep.episodeNumber}>
                <button
                  type="button"
                  className={`watch-episode${isActive ? " is-active" : ""}`}
                  onClick={() => onEpisodeChange(ep.episodeNumber)}
                  aria-current={isActive}
                >
                  <span className="watch-episode__thumb">
                    {ep.stillUrl && <img src={ep.stillUrl} alt="" loading="lazy" />}
                    <span className="watch-episode__num">E{ep.episodeNumber}</span>
                    {isActive && (
                      <span className="watch-episode__playing">
                        <span className="watch-eq" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        Playing
                      </span>
                    )}
                  </span>
                  <span className="watch-episode__info">
                    <strong>{ep.name}</strong>
                    {(ep.runtime || ep.airDate) && (
                      <span className="watch-episode__meta">
                        {[ep.runtime ? `${ep.runtime}m` : null, ep.airDate]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                    {ep.overview && (
                      <span className="watch-episode__overview">{ep.overview}</span>
                    )}
                  </span>
                </button>
              </li>
            );
          })
        )}
      </ol>
    </WatchCard>
  );
};

export default EpisodePanel;
