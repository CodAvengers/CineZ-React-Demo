import React, { forwardRef } from "react";
import { Play, Star } from "lucide-react";
import { usePosterImage } from "../../hooks/usePosterImage";
import { getRatingClass } from "../../utils/grid";
import CardPreview from "./CardPreview";

const TYPE_LABEL = { movie: "Movie", tv: "Series" };

const MovieCard = forwardRef(function MovieCard(
  { item, onItemClick, preview = false, onPointerEnter, onPointerLeave },
  ref
) {
  const {
    imageError,
    currentImage,
    imgRef,
    imageLoaded,
    markLoaded,
    handleImageError,
    titleText,
    initials,
    rating,
  } = usePosterImage(item);

  const meta = [item.releaseYear, TYPE_LABEL[item.mediaType]].filter(Boolean);
  const interactive = Boolean(onItemClick);

  return (
    <div
      ref={ref}
      className={`movie-card${preview ? " movie-card--previewing" : ""}`}
      role={interactive ? "link" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? titleText : undefined}
      onClick={() => onItemClick?.(item)}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      onKeyDown={(event) => {
        if (interactive && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onItemClick(item);
        }
      }}
    >
      <div className="movie-poster">
        {!imageError && currentImage ? (
          <>
            {!imageLoaded && <div className="skeleton skeleton--fill" />}
            <img
              ref={imgRef}
              src={currentImage}
              alt=""
              className={`media-fade${imageLoaded ? " is-loaded" : ""}`}
              onLoad={markLoaded}
              onError={handleImageError}
              loading="lazy"
              draggable={false}
            />
          </>
        ) : (
          <div className="poster-placeholder">{initials}</div>
        )}

        {rating > 0 && (
          <span className={`movie-rating ${getRatingClass(rating)}`}>
            <Star size={11} fill="currentColor" strokeWidth={0} />
            {rating.toFixed(1)}
          </span>
        )}

        <div className="movie-reveal" aria-hidden="true">
          <span className="movie-reveal__play">
            <Play size={16} fill="currentColor" strokeWidth={0} />
          </span>
          {item.overview && <p className="movie-reveal__overview">{item.overview}</p>}
        </div>
      </div>

      <div className="movie-info">
        <div className="movie-title" title={titleText}>
          {titleText}
        </div>
        {meta.length > 0 && <div className="movie-meta">{meta.join(" · ")}</div>}
      </div>

      {preview && <CardPreview item={item} onOpen={onItemClick} />}
    </div>
  );
});

export default MovieCard;
