import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Expand, Play, Star, Volume2, VolumeX, X } from "lucide-react";
import { getTrailerKey } from "../../api";
import { useTrailerPlayer } from "../../hooks/useTrailerPlayer";
import "./styles/card-preview.css";

const TYPE_LABEL = { movie: "Movie", tv: "Series" };
const trailerCache = new Map();

function fetchTrailer(item) {
  const cacheKey = `${item.mediaType}-${item.id}`;
  if (!trailerCache.has(cacheKey)) {
    trailerCache.set(
      cacheKey,
      getTrailerKey(item.mediaType || "movie", item.id).catch(() => null)
    );
  }
  return trailerCache.get(cacheKey);
}

function resize(url, size) {
  return url ? url.replace(/\/(original|w\d+)\//, `/${size}/`) : null;
}

function TrailerLightbox({ videoKey, title, start, onClose }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const el = rootRef.current;
    el?.requestFullscreen?.().catch(() => {});

    const onFullscreenChange = () => {
      if (!document.fullscreenElement) onClose();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreenChange);
      window.removeEventListener("keydown", onKeyDown);
      if (document.fullscreenElement === el) document.exitFullscreen?.().catch(() => {});
    };
  }, [onClose]);

  const params = new URLSearchParams({
    autoplay: "1",
    controls: "1",
    rel: "0",
    playsinline: "1",
    modestbranding: "1",
    start: String(Math.floor(start)),
  });

  return createPortal(
    <div
      ref={rootRef}
      className="trailer-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} trailer`}
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div className="trailer-lightbox__frame" onClick={(event) => event.stopPropagation()}>
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoKey}?${params}`}
          title={`${title} trailer`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
        />
      </div>
      <button
        type="button"
        className="trailer-lightbox__close"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        aria-label="Close trailer"
      >
        <X size={20} />
      </button>
    </div>,
    document.body
  );
}

/**
 * Expanded hover preview for a grid card: the poster docks to the side while
 * the trailer plays behind the title and overview.
 */
export default function CardPreview({ item, onOpen }) {
  const mountRef = useRef(null);
  const progressRef = useRef(null);
  const [docked, setDocked] = useState(false);
  const [videoKey, setVideoKey] = useState(undefined);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    const id = window.setTimeout(() => setDocked(true), 260);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchTrailer(item).then((key) => {
      if (!cancelled) setVideoKey(key);
    });
    return () => {
      cancelled = true;
    };
  }, [item]);

  const playable = Boolean(videoKey) && !failed;
  const { playing, getProgress, getTime } = useTrailerPlayer({
    mountRef,
    videoKey: playable ? videoKey : null,
    slideId: item.id,
    enabled: playable && docked && !lightbox,
    muted,
    onEnded: () => false,
    onError: () => setFailed(true),
  });

  useEffect(() => {
    if (!playing) return undefined;
    let frame = 0;
    const tick = () => {
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${getProgress()})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, getProgress]);

  const closeLightbox = useCallback(() => setLightbox(null), []);
  const stop = (event) => event.stopPropagation();
  const rating = item.rating ?? 0;
  const meta = [item.releaseYear, TYPE_LABEL[item.mediaType]].filter(Boolean);
  const backdrop = resize(item.backdropUrl, "w780") || item.posterUrl;

  return (
    <div
      className={`card-preview${docked ? " is-docked" : ""}${playing ? " is-playing" : ""}`}
      onClick={(event) => {
        event.stopPropagation();
        onOpen?.(item);
      }}
      onPointerDown={stop}
    >
      <div className="card-preview__media" aria-hidden="true">
        {backdrop && <img className="card-preview__backdrop" src={backdrop} alt="" />}
        <div className="card-preview__video" ref={mountRef} />
        <div className="card-preview__vignette" />
      </div>

      <div className="card-preview__poster" aria-hidden="true">
        {item.posterUrl && <img src={item.posterUrl} alt="" draggable={false} />}
      </div>

      <div className="card-preview__copy">
        <span className="card-preview__eyebrow">
          {playing ? "Now playing" : playable || videoKey === undefined ? "Trailer" : "Preview"}
        </span>
        <h3 className="card-preview__title">{item.title}</h3>
        {(rating > 0 || meta.length > 0) && (
          <div className="card-preview__meta">
            {rating > 0 && (
              <span className="card-preview__rating">
                <Star size={11} fill="currentColor" strokeWidth={0} />
                {rating.toFixed(1)}
              </span>
            )}
            {meta.map((value) => (
              <span key={value}>{value}</span>
            ))}
          </div>
        )}
        {item.overview && <p className="card-preview__overview">{item.overview}</p>}
      </div>

      <div className="card-preview__actions" onClick={stop}>
        <button
          type="button"
          className="card-preview__watch"
          onClick={() => onOpen?.(item)}
        >
          <Play size={14} fill="currentColor" strokeWidth={0} />
          Watch now
        </button>
        {playable && (
          <>
            <button
              type="button"
              className="card-preview__icon"
              onClick={() => setMuted((value) => !value)}
              aria-label={muted ? "Unmute trailer" : "Mute trailer"}
              title={muted ? "Unmute" : "Mute"}
            >
              {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
            <button
              type="button"
              className="card-preview__icon"
              onClick={() => setLightbox({ start: getTime().current })}
              aria-label="Watch trailer fullscreen"
              title="Fullscreen trailer"
            >
              <Expand size={15} />
            </button>
          </>
        )}
      </div>

      <div className="card-preview__progress" aria-hidden="true">
        <span ref={progressRef} />
      </div>

      {lightbox && (
        <TrailerLightbox
          videoKey={videoKey}
          title={item.title}
          start={lightbox.start}
          onClose={closeLightbox}
        />
      )}
    </div>
  );
}
