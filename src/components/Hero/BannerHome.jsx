import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Star,
  Volume2,
  VolumeX,
} from "lucide-react";
import { getHomeBanners, getTrailerKey } from "../../api";
import {
  useInView,
  usePageVisible,
  usePrefersReducedMotion,
} from "../../hooks/useInView";
import { useTrailerPlayer } from "../../hooks/useTrailerPlayer";
import "../Skeleton/styles/skeleton.css";
import "./styles/banner.css";

const BANNER_LIMIT = 10;
const INTRO_MS = 1300;
const IMAGE_SLIDE_MS = 10000;
const STALL_FALLBACK_MS = 12000;
// Muted trailers are trimmed so the carousel keeps moving; unmuting plays to the end.
const MUTED_TRAILER_CAP_S = 45;
const STACK_VISIBLE = 5;
const SWIPE_THRESHOLD_PX = 50;

const itemKey = (item) => `${item.mediaType}-${item.id}`;
const pad = (n) => String(n).padStart(2, "0");

function HeroSkeletonContent() {
  return (
    <div className="hero__ui">
      <div className="hero__content">
        <div className="skeleton hero__skeleton-card" />
        <div className="skeleton hero__skeleton-title" />
        <div className="skeleton hero__skeleton-line" />
        <div className="skeleton hero__skeleton-line hero__skeleton-line--short" />
        <div className="skeleton hero__skeleton-button" />
      </div>
    </div>
  );
}

function stackState(depth, count) {
  if (depth === count - 1) return "current";
  if (depth >= STACK_VISIBLE) return "queued";
  return "visible";
}

const BannerHome = () => {
  const heroRef = useRef(null);
  const contentRef = useRef(null);
  const slotRef = useRef(null);
  const mountRef = useRef(null);
  const progressRef = useRef(null);
  const swipeRef = useRef(null);

  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dockedId, setDockedId] = useState(null);
  const [frame, setFrame] = useState(null);
  const [trailerKeys, setTrailerKeys] = useState({});
  const [failedKeys, setFailedKeys] = useState(() => new Set());
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);

  const inView = useInView(heroRef, { threshold: 0.3 });
  const pageVisible = usePageVisible();
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    let cancelled = false;
    getHomeBanners({ limit: BANNER_LIMIT })
      .then((data) => {
        if (!cancelled) setBanners(data);
      })
      .catch((error) => console.error("Failed to load banner data:", error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!banners.length) return undefined;
    let cancelled = false;
    banners.forEach((banner) => {
      getTrailerKey(banner.mediaType, banner.id)
        .catch(() => null)
        .then((key) => {
          if (cancelled) return;
          setTrailerKeys((prev) => ({ ...prev, [itemKey(banner)]: key }));
        });
    });
    return () => {
      cancelled = true;
    };
  }, [banners]);

  const count = banners.length;
  const current = banners[currentIndex];
  const currentId = current ? itemKey(current) : null;
  const trailerKey = currentId ? trailerKeys[currentId] : null;
  const videoKey =
    !reducedMotion && trailerKey && !failedKeys.has(trailerKey)
      ? trailerKey
      : null;

  const goTo = useCallback(
    (index) => {
      if (!count) return;
      setCurrentIndex(((index % count) + count) % count);
    },
    [count],
  );

  const goNext = useCallback(() => {
    if (count < 2) return false;
    setCurrentIndex((index) => (index + 1) % count);
    return true;
  }, [count]);

  const goPrev = useCallback(() => {
    if (count < 2) return;
    setCurrentIndex((index) => (index - 1 + count) % count);
  }, [count]);

  const markFailed = useCallback((key) => {
    if (!key) return;
    setFailedKeys((prev) => (prev.has(key) ? prev : new Set(prev).add(key)));
  }, []);

  const { playing, getTime } = useTrailerPlayer({
    mountRef,
    videoKey,
    slideId: currentId,
    enabled: inView && pageVisible && !paused && !reducedMotion,
    muted,
    onEnded: goNext,
    onError: markFailed,
  });

  // Each slide opens on its full-bleed still, then docks it into the mini card.
  useEffect(() => {
    if (!currentId || reducedMotion) return undefined;
    const timer = setTimeout(() => setDockedId(currentId), INTRO_MS);
    return () => clearTimeout(timer);
  }, [currentId, reducedMotion]);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const slot = slotRef.current;
    const content = contentRef.current;
    if (!hero || !slot || !content) return undefined;

    const measure = () => {
      const heroRect = hero.getBoundingClientRect();
      const slotRect = slot.getBoundingClientRect();
      setFrame({
        width: heroRect.width,
        height: heroRect.height,
        slot: {
          top: slotRect.top - heroRect.top,
          left: slotRect.left - heroRect.left,
          width: slotRect.width,
          height: slotRect.height,
        },
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(hero);
    observer.observe(content);
    return () => observer.disconnect();
  }, [count, currentId]);

  // Drives the progress segment and auto-advance for both trailer and image slides.
  useEffect(() => {
    const bar = progressRef.current;
    if (!count || !inView || !pageVisible || paused) return undefined;

    const startedAt = performance.now();
    const tick = () => {
      const elapsed = performance.now() - startedAt;
      let progress;

      if (videoKey) {
        if (!playing) {
          if (elapsed > STALL_FALLBACK_MS) goNext();
          return;
        }
        const { current: time, duration } = getTime();
        const cap = muted ? MUTED_TRAILER_CAP_S : Infinity;
        const length = Math.min(duration || cap, cap);
        if (time >= cap) {
          goNext();
          return;
        }
        progress = Number.isFinite(length) && length > 0 ? time / length : 0;
      } else {
        progress = elapsed / IMAGE_SLIDE_MS;
        if (progress >= 1) {
          goNext();
          return;
        }
      }

      bar?.style.setProperty("--progress", String(Math.min(1, progress)));
    };

    const interval = setInterval(tick, 200);
    return () => clearInterval(interval);
  }, [
    count,
    inView,
    pageVisible,
    paused,
    videoKey,
    playing,
    muted,
    currentIndex,
    getTime,
    goNext,
  ]);

  const onKeyDown = (event) => {
    if (event.key === "ArrowRight") goNext();
    else if (event.key === "ArrowLeft") goPrev();
  };

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse") return;
    swipeRef.current = { x: event.clientX, y: event.clientY };
  };

  const onPointerUp = (event) => {
    const start = swipeRef.current;
    swipeRef.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD_PX || Math.abs(dx) < Math.abs(dy))
      return;
    if (dx < 0) goNext();
    else goPrev();
  };

  if (!loading && !count) return null;

  const docked = reducedMotion || dockedId === currentId;
  const phase = docked ? "docked" : "intro";
  const videoVisible = Boolean(videoKey) && playing && docked;
  const nextItem = count ? banners[(currentIndex + 1) % count] : null;
  const detailsPath = current ? `/${current.mediaType}/${current.id}` : "/";
  const titleWords = (current?.title || "").split(" ");

  const stillStyle =
    docked && frame
      ? frame.slot
      : {
          top: 0,
          left: 0,
          width: frame?.width ?? "100%",
          height: frame?.height ?? "100%",
        };

  return (
    <section
      ref={heroRef}
      className={
        loading
          ? "hero hero--skeleton"
          : `hero hero--${phase}${videoVisible ? " hero--playing" : ""}`
      }
      aria-busy={loading}
      aria-roledescription="carousel"
      aria-label="Trending now"
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        swipeRef.current = null;
      }}
    >
      {loading ? (
        <HeroSkeletonContent />
      ) : (
        <>
          <div className="hero__media" aria-hidden="true">
            {banners.map((banner, index) => (
              <img
                key={itemKey(banner)}
                src={banner.stillUrl || banner.backdropUrl}
                alt=""
                draggable={false}
                className={`hero__backdrop${index === currentIndex ? " is-active" : ""}`}
              />
            ))}
            <div
              ref={mountRef}
              className={`hero__video${videoVisible ? " is-visible" : ""}`}
            />
          </div>
          <div className="hero__vignette" aria-hidden="true" />

          <div
            key={currentId}
            className={`hero__still${docked ? " is-docked" : ""}`}
            style={stillStyle}
            aria-hidden="true"
          >
            <img
              src={current.stillUrl || current.backdropUrl}
              alt=""
              draggable={false}
            />
          </div>

          <div className="hero__grain" aria-hidden="true" />

          <div className="hero__ui">
            <div ref={contentRef} className="hero__content">
              <div ref={slotRef} className="hero__slot">
                {docked && (
                  <span className="hero__slot-badge" key={currentId}>
                    {videoVisible ? (
                      <>
                        <span className="hero__eq" aria-hidden="true">
                          <i />
                          <i />
                          <i />
                        </span>
                        Trailer
                      </>
                    ) : (
                      "Featured"
                    )}
                  </span>
                )}
              </div>

              <span className="hero__eyebrow" key={`eyebrow-${currentId}`}>
                #{currentIndex + 1} Trending this week
                <span className="hero__eyebrow-type">
                  {current.mediaType === "tv" ? "Series" : "Movie"}
                </span>
              </span>

              <h2
                className="hero__title"
                key={`title-${currentId}`}
                aria-label={current.title}
              >
                {titleWords.map((word, index) => (
                  <span
                    className="hero__word"
                    key={`${word}-${index}`}
                    aria-hidden="true"
                  >
                    <span style={{ "--i": index }}>{word}</span>
                  </span>
                ))}
              </h2>

              <div className="hero__meta" key={`meta-${currentId}`}>
                {current.rating > 0 && (
                  <span className="hero__rating">
                    <Star size={13} fill="currentColor" />
                    {current.rating.toFixed(1)}
                  </span>
                )}
                {current.releaseYear && <span>{current.releaseYear}</span>}
                {current.genres?.length > 0 && (
                  <span>{current.genres.join(" · ")}</span>
                )}
              </div>

              <p className="hero__overview" key={`overview-${currentId}`}>
                {current.overview}
              </p>

              <div className="hero__actions">
                <Link to={detailsPath} className="hero__cta">
                  <span className="hero__cta-icon">
                    <Play size={15} fill="currentColor" />
                  </span>
                  Watch Now
                </Link>
                {!reducedMotion && (
                  <button
                    type="button"
                    className="hero__round"
                    onClick={() => setMuted((value) => !value)}
                    disabled={!videoKey}
                    aria-pressed={!muted}
                    aria-label={muted ? "Unmute trailer" : "Mute trailer"}
                  >
                    {muted ? <VolumeX size={17} /> : <Volume2 size={17} />}
                  </button>
                )}
                <button
                  type="button"
                  className="hero__round"
                  onClick={() => setPaused((value) => !value)}
                  aria-pressed={paused}
                  aria-label={paused ? "Resume carousel" : "Pause carousel"}
                >
                  {paused ? <Play size={16} /> : <Pause size={16} />}
                </button>
              </div>

              {count > 1 && (
                <div
                  className="hero__segments"
                  role="tablist"
                  aria-label="Choose slide"
                >
                  {banners.map((banner, index) => (
                    <button
                      key={itemKey(banner)}
                      type="button"
                      role="tab"
                      aria-selected={index === currentIndex}
                      aria-label={banner.title}
                      className={`hero__segment${index < currentIndex ? " is-done" : ""}`}
                      onClick={() => goTo(index)}
                    >
                      {index === currentIndex && (
                        <span
                          ref={progressRef}
                          className="hero__segment-fill"
                        />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {count > 1 && (
              <div className="hero__deck">
                <div className="hero__deck-label">
                  <span>Up next</span>
                  <strong>{nextItem.title}</strong>
                </div>
                <div
                  className="hero__stack"
                  style={{
                    "--stack-count": Math.min(STACK_VISIBLE, count - 1),
                  }}
                >
                  {banners.map((banner, index) => {
                    const depth = (index - currentIndex - 1 + count) % count;
                    const state = stackState(depth, count);
                    const interactive = state === "visible";
                    return (
                      <button
                        key={itemKey(banner)}
                        type="button"
                        className="hero__stack-card"
                        data-state={state}
                        data-depth={depth}
                        style={{ "--depth": Math.min(depth, STACK_VISIBLE) }}
                        onClick={() => goTo(index)}
                        tabIndex={interactive ? 0 : -1}
                        aria-hidden={!interactive}
                        aria-label={`Play ${banner.title}`}
                      >
                        {banner.posterUrl ? (
                          <img
                            src={banner.posterUrl}
                            alt=""
                            draggable={false}
                          />
                        ) : (
                          <span>{banner.title}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="hero__deck-nav">
                  <button
                    type="button"
                    className="hero__round hero__round--small"
                    onClick={goPrev}
                    aria-label="Previous slide"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <span className="hero__counter">
                    <strong>{pad(currentIndex + 1)}</strong> / {pad(count)}
                  </span>
                  <button
                    type="button"
                    className="hero__round hero__round--small"
                    onClick={() => goNext()}
                    aria-label="Next slide"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default BannerHome;
