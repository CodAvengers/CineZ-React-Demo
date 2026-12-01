import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Play, Volume2, VolumeX } from "lucide-react";
import { getFeaturedTrailers } from "../../api";
import {
  useInView,
  usePageVisible,
  usePrefersReducedMotion,
} from "../../hooks/useInView";
import { useTrailerPlayer } from "../../hooks/useTrailerPlayer";
import "./styles/trailer-showcase.css";

const FEATURE_LIMIT = 5;
// Advance if a trailer never starts (autoplay blocked, slow network).
const STALL_FALLBACK_MS = 12000;
// How long an item without a playable trailer shows its backdrop.
const BACKDROP_HOLD_MS = 8000;

function backdropFor(item) {
  return item.backdropUrl?.replace("/original/", "/w1280/") ?? null;
}

function TrailerShowcase({
  eyebrow = "Featured collection",
  title,
  description,
  fetchItems,
  limit = FEATURE_LIMIT,
}) {
  const navigate = useNavigate();
  const sectionRef = useRef(null);
  const mountRef = useRef(null);
  const progressRef = useRef(null);

  const nearView = useInView(sectionRef, { rootMargin: "600px 0px", once: true });
  const inView = useInView(sectionRef, { threshold: 0.35 });
  const pageVisible = usePageVisible();
  const reducedMotion = usePrefersReducedMotion();

  const [items, setItems] = useState([]);
  const [status, setStatus] = useState("idle");
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [failedKeys, setFailedKeys] = useState(() => new Set());

  useEffect(() => {
    if (!nearView || !fetchItems) return undefined;
    let cancelled = false;
    setStatus("loading");
    getFeaturedTrailers(fetchItems, { limit })
      .then((featured) => {
        if (cancelled) return;
        setItems(featured);
        setFailedKeys(new Set());
        setActiveIndex(0);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error(error);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [nearView, fetchItems, limit]);

  const count = items.length;
  const active = items[activeIndex];
  const videoKey =
    active && !failedKeys.has(active.trailerKey) ? active.trailerKey : null;
  const canPlay = inView && pageVisible && !reducedMotion && count > 0;

  const goTo = useCallback(
    (index) => {
      if (!count) return;
      setActiveIndex(((index % count) + count) % count);
    },
    [count]
  );

  const goNext = useCallback(() => {
    if (count < 2) return false;
    setActiveIndex((index) => (index + 1) % count);
    return true;
  }, [count]);

  const markFailed = useCallback((key) => {
    if (!key) return;
    setFailedKeys((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  }, []);

  const { playing, getProgress } = useTrailerPlayer({
    mountRef,
    videoKey,
    enabled: canPlay,
    muted,
    onEnded: goNext,
    onError: markFailed,
  });

  useEffect(() => {
    if (!canPlay || playing) return undefined;
    const timer = setTimeout(
      goNext,
      videoKey ? STALL_FALLBACK_MS : BACKDROP_HOLD_MS
    );
    return () => clearTimeout(timer);
  }, [canPlay, playing, activeIndex, videoKey, goNext]);

  useEffect(() => {
    const bar = progressRef.current;
    if (!bar) return undefined;
    bar.style.setProperty("--progress", "0");
    if (!canPlay || !playing) return undefined;
    const interval = setInterval(() => {
      bar.style.setProperty("--progress", String(getProgress()));
    }, 250);
    return () => clearInterval(interval);
  }, [canPlay, playing, activeIndex, getProgress]);

  if (status === "error" || (status === "ready" && count === 0)) return null;

  const loading = status !== "ready";
  const detailsPath = active ? `/${active.mediaType}/${active.id}` : null;

  return (
    <section
      ref={sectionRef}
      className={`trailer-showcase${loading ? " trailer-showcase--loading" : ""}`}
      aria-label={title}
      aria-busy={loading}
    >
      <div className="trailer-showcase__media" aria-hidden="true">
        {items.map((item, index) => (
          <img
            key={item.id}
            src={backdropFor(item)}
            alt=""
            loading="lazy"
            draggable={false}
            className={`trailer-showcase__backdrop${
              index === activeIndex ? " is-active" : ""
            }`}
          />
        ))}
        <div
          ref={mountRef}
          className={`trailer-showcase__video${playing ? " is-playing" : ""}`}
        />
        <div className="trailer-showcase__vignette" />
      </div>

      <div className="trailer-showcase__ui">
        <div className="trailer-showcase__copy">
          <span className="trailer-showcase__eyebrow">{eyebrow}</span>
          <h2 className="trailer-showcase__title">{title}</h2>
          <span className="trailer-showcase__rule" aria-hidden="true" />
          {description && (
            <p className="trailer-showcase__description">{description}</p>
          )}

          {active && (
            <p className="trailer-showcase__now" key={active.id} aria-live="polite">
              <span className="trailer-showcase__now-label">Now showing</span>
              <span className="trailer-showcase__now-title">{active.title}</span>
              {active.releaseYear && (
                <span className="trailer-showcase__now-year">
                  {active.releaseYear}
                </span>
              )}
            </p>
          )}

          <div className="trailer-showcase__actions">
            {detailsPath ? (
              <Link to={detailsPath} className="trailer-showcase__cta">
                <span className="trailer-showcase__cta-icon">
                  <Play size={14} fill="currentColor" />
                </span>
                Watch Now
              </Link>
            ) : (
              <span className="trailer-showcase__cta trailer-showcase__cta--placeholder" />
            )}
            <button
              type="button"
              className="trailer-showcase__round"
              onClick={goNext}
              disabled={count < 2}
              aria-label="Next trailer"
            >
              <ChevronRight size={18} />
            </button>
            {!reducedMotion && (
              <button
                type="button"
                className="trailer-showcase__round"
                onClick={() => setMuted((value) => !value)}
                disabled={!count}
                aria-pressed={!muted}
                aria-label={muted ? "Unmute trailer" : "Mute trailer"}
              >
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
            )}
          </div>

          {count > 1 && (
            <div className="trailer-showcase__dots">
              {items.map((item, index) => (
                <button
                  key={item.id}
                  type="button"
                  className={`trailer-showcase__dot${
                    index === activeIndex ? " is-active" : ""
                  }`}
                  onClick={() => goTo(index)}
                  aria-label={`Play trailer for ${item.title}`}
                  aria-current={index === activeIndex}
                >
                  {index === activeIndex && (
                    <span ref={progressRef} className="trailer-showcase__dot-fill" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div
          className="trailer-showcase__stack"
          style={{ "--stack-count": Math.max(count, limit) }}
          role="group"
          aria-label={`${title} trailers`}
        >
          {loading
            ? Array.from({ length: limit }, (_, depth) => (
                <div
                  key={depth}
                  className="trailer-showcase__card trailer-showcase__card--skeleton skeleton"
                  style={{ "--depth": depth }}
                  data-depth={depth}
                />
              ))
            : items.map((item, index) => {
                const depth = (index - activeIndex + count) % count;
                const isFront = depth === 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="trailer-showcase__card"
                    style={{ "--depth": depth }}
                    data-depth={depth}
                    onClick={() =>
                      isFront
                        ? navigate(`/${item.mediaType}/${item.id}`)
                        : goTo(index)
                    }
                    aria-label={
                      isFront
                        ? `${item.title}, now playing. Open details`
                        : `Play trailer for ${item.title}`
                    }
                    aria-current={isFront}
                  >
                    {item.posterUrl ? (
                      <img
                        src={item.posterUrl}
                        alt=""
                        loading="lazy"
                        draggable={false}
                      />
                    ) : (
                      <span className="trailer-showcase__card-fallback">
                        {item.title}
                      </span>
                    )}
                  </button>
                );
              })}
        </div>
      </div>
    </section>
  );
}

export default React.memo(TrailerShowcase);
