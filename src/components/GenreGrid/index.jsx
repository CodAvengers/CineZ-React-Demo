import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { getGenrePreviews, MOVIE_GENRES, TV_GENRES } from "../../api";
import { genreRowMetrics, useFitPerRow } from "../../hooks/useFitPerRow";
import GridPagination from "../grid/GridPagination";
import { GenreRowSkeleton } from "../Skeleton";
import "../Skeleton/styles/skeleton.css";
import "./styles/genre-grid.css";

const GENRE_HUES = {
  28: 8, // Action
  12: 32, // Adventure
  35: 48, // Comedy
  878: 190, // Sci-Fi
  27: 352, // Horror
  16: 318, // Animation
  9648: 262, // Mystery
  80: 214, // Crime
  10749: 338, // Romance
  18: 282, // Drama
  10751: 142, // Family
  14: 168, // Fantasy
  37: 24, // Western
  36: 40, // History
  10402: 298, // Music
  10770: 205, // TV Movie
  53: 0, // Thriller
  10752: 78, // War
  10759: 14, // Action & Adventure
  10762: 120, // Kids
  10763: 205, // News
  10764: 54, // Reality
  10765: 182, // Sci-Fi & Fantasy
  10766: 330, // Soap
  10767: 26, // Talk
  10768: 70, // War & Politics
};

const FAN_SIZE = 3;
const TYPE_STORAGE_KEY = "cinez.genreType";
const STRIP_QUERY = "(max-width: 640px)";

function subscribeStrip(callback) {
  const media = window.matchMedia(STRIP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function useStripLayout() {
  return useSyncExternalStore(
    subscribeStrip,
    () => window.matchMedia(STRIP_QUERY).matches,
    () => false
  );
}

function readStoredType(fallback) {
  try {
    const stored = window.sessionStorage.getItem(TYPE_STORAGE_KEY);
    return stored === "movie" || stored === "tv" ? stored : fallback;
  } catch {
    return fallback;
  }
}

const TYPE_OPTIONS = [
  { value: "movie", label: "Movies" },
  { value: "tv", label: "Series" },
];

function FanPoster({ src, index }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      className={`genre-tile__card${loaded ? " is-loaded" : ""}`}
      data-fan={index}
    >
      {src && (
        <img
          src={src}
          alt=""
          loading="lazy"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
        />
      )}
    </span>
  );
}

function GenreTile({ genre, number, previews, onOpen }) {
  const posters = (previews || []).filter((item) => item.poster).slice(0, FAN_SIZE);
  const backdrop = posters[0]?.poster;
  const hue = GENRE_HUES[genre.id] ?? (genre.id * 47) % 360;

  return (
    <button
      type="button"
      className="genre-tile"
      style={{ "--hue": hue }}
      onClick={onOpen}
      aria-label={`Browse ${genre.name}`}
    >
      {backdrop && (
        <span
          className="genre-tile__wash"
          style={{ backgroundImage: `url(${backdrop})` }}
          aria-hidden="true"
        />
      )}
      <span className="genre-tile__number" aria-hidden="true">
        {String(number).padStart(2, "0")}
      </span>
      <span className="genre-tile__head">
        <span className="genre-tile__name">{genre.name}</span>
        <span className="genre-tile__cta" aria-hidden="true">
          Explore
          <ArrowRight size={14} />
        </span>
      </span>
      <span className="genre-tile__fan" aria-hidden="true">
        {[...posters].reverse().map((item, index) => (
          <FanPoster
            key={`${item.poster}-${index}`}
            src={item.poster}
            index={posters.length - 1 - index}
          />
        ))}
      </span>
    </button>
  );
}

const GenreGrid = ({ type = "movie", allowTypeSwitch = false }) => {
  const navigate = useNavigate();
  const gridRef = useRef(null);
  const strip = useStripLayout();
  const [mediaType, setMediaType] = useState(() =>
    allowTypeSwitch ? readStoredType(type) : type
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [genreItems, setGenreItems] = useState({});
  const [loading, setLoading] = useState(true);
  const genresPerPage = useFitPerRow(gridRef, genreRowMetrics);

  useEffect(() => {
    if (!allowTypeSwitch) setMediaType(type);
  }, [type, allowTypeSwitch]);

  const switchType = (next) => {
    setMediaType(next);
    try {
      window.sessionStorage.setItem(TYPE_STORAGE_KEY, next);
    } catch {
      // Storage can be unavailable (private mode); the switch still works.
    }
  };

  const genres = useMemo(
    () => (mediaType === "tv" ? TV_GENRES : MOVIE_GENRES),
    [mediaType]
  );

  const totalPages = strip ? 1 : Math.max(1, Math.ceil(genres.length / genresPerPage));
  const page = Math.min(currentPage, totalPages);
  const offset = strip ? 0 : (page - 1) * genresPerPage;
  const currentGenres = strip ? genres : genres.slice(offset, offset + genresPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [mediaType, genresPerPage]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getGenrePreviews(mediaType)
      .then(({ itemsByGenre }) => {
        if (!cancelled) setGenreItems(itemsByGenre);
      })
      .catch((error) => {
        console.error(`Error fetching ${mediaType} genres:`, error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mediaType]);

  const openGenre = (genre) => {
    navigate(`/view-all/${mediaType}-genre-${genre.id}`, {
      state: { genreName: genre.name },
    });
  };

  return (
    <section className="genre-browse">
      <div className="section-header genre-browse__head">
        <div className="genre-browse__heading">
          <span className="genre-browse__eyebrow">Explore</span>
          <h2 className="section-title">Browse by genre</h2>
        </div>

        <div className="genre-browse__controls">
          {allowTypeSwitch && (
            <div className="genre-switch" role="tablist" aria-label="Genre type">
              {TYPE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  role="tab"
                  aria-selected={mediaType === option.value}
                  className={`genre-switch__option${
                    mediaType === option.value ? " is-active" : ""
                  }`}
                  onClick={() => switchType(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
          {totalPages > 1 && (
            <GridPagination
              page={page}
              pageCount={totalPages}
              maxPage={totalPages}
              locked={loading}
              onPageChange={setCurrentPage}
            />
          )}
        </div>
      </div>

      <div className="genres-grid-measure" ref={gridRef}>
        {loading ? (
          <GenreRowSkeleton count={genresPerPage} />
        ) : (
          <div
            key={`${mediaType}-${page}`}
            className={`genres-grid${strip ? " genres-grid--strip" : ""}`}
            style={strip ? undefined : { "--items-per-row": genresPerPage }}
          >
            {currentGenres.map((genre, index) => (
              <GenreTile
                key={genre.id}
                genre={genre}
                number={offset + index + 1}
                previews={genreItems[genre.id]}
                onOpen={() => openGenre(genre)}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default GenreGrid;
