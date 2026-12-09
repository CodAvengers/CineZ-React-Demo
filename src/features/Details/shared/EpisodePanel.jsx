import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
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
  const seasonsRef = useRef(null);
  const [seasonScroll, setSeasonScroll] = useState({ canPrev: false, canNext: false });

  const scrollSeasons = (direction) => {
    const el = seasonsRef.current;
    if (!el) return;
    const amount = Math.max(160, el.clientWidth * 0.7);
    el.scrollBy({ left: direction * amount, behavior: "smooth" });
  };

  useEffect(() => {
    const el = seasonsRef.current;
    if (!el) return;

    const updateSeasonScroll = () => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      setSeasonScroll({
        canPrev: el.scrollLeft > 2,
        canNext: maxScroll > 2 && el.scrollLeft < maxScroll - 2,
      });
    };

    updateSeasonScroll();
    el.addEventListener("scroll", updateSeasonScroll, { passive: true });

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateSeasonScroll)
        : null;
    resizeObserver?.observe(el);

    return () => {
      el.removeEventListener("scroll", updateSeasonScroll);
      resizeObserver?.disconnect();
    };
  }, [seasons]);

  useEffect(() => {
    const el = seasonsRef.current;
    const active = el?.querySelector(".watch-season.is-active");
    if (!el || !active) return;
    active.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
  }, [selectedSeason]);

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
        <div
          className={`watch-seasons-wrap${seasonScroll.canPrev ? " has-prev" : ""}${
            seasonScroll.canNext ? " has-next" : ""
          }`}
        >
          {seasonScroll.canPrev && (
            <button
              type="button"
              className="watch-seasons__nav watch-seasons__nav--prev"
              onClick={() => scrollSeasons(-1)}
              aria-label="Previous seasons"
            >
              <ChevronLeft size={16} />
            </button>
          )}
          <div
            className="watch-seasons"
            role="tablist"
            aria-label="Seasons"
            ref={seasonsRef}
          >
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
          {seasonScroll.canNext && (
            <button
              type="button"
              className="watch-seasons__nav watch-seasons__nav--next"
              onClick={() => scrollSeasons(1)}
              aria-label="Next seasons"
            >
              <ChevronRight size={16} />
            </button>
          )}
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
