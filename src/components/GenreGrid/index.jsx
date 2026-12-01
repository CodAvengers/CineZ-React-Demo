import React, { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/genre-grid.css";
import { ArrowForward } from "@mui/icons-material";
import { getGenrePreviews, MOVIE_GENRES, TV_GENRES } from "../../api";
import { genreRowMetrics, useFitPerRow } from "../../hooks/useFitPerRow";
import GridPagination from "../grid/GridPagination";
import { GenreRowSkeleton } from "../Skeleton";
import "../Skeleton/styles/skeleton.css";

function CollageTile({ item, genreName, index }) {
  const [loaded, setLoaded] = useState(!item.poster);

  useEffect(() => {
    if (!item.poster) {
      setLoaded(true);
      return undefined;
    }

    setLoaded(false);
    const img = new Image();
    img.onload = () => setLoaded(true);
    img.onerror = () => setLoaded(true);
    img.src = item.poster;
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [item.poster]);

  return (
    <div
      className={`collage-img collage-img-${index + 1}${
        loaded ? " is-loaded" : ""
      }`}
      style={{
        backgroundImage: item.poster
          ? `url(${item.poster})`
          : "linear-gradient(to bottom, #333, #555)",
      }}
    >
      {!loaded && <div className="skeleton skeleton--fill" />}
      {!item.poster && (
        <div className="poster-placeholder">
          {item.title.substring(0, 2).toUpperCase() ||
            genreName.substring(0, 2)}
        </div>
      )}
    </div>
  );
}

const GenreGrid = ({ type = "movie" }) => {
  const navigate = useNavigate();
  const gridRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [genreItems, setGenreItems] = useState({});
  const [loading, setLoading] = useState(true);
  const genresPerPage = useFitPerRow(gridRef, genreRowMetrics);

  const filteredGenres = useMemo(
    () => (type === "tv" ? TV_GENRES : MOVIE_GENRES),
    [type]
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredGenres.length / genresPerPage)
  );
  const currentGenres = filteredGenres.slice(
    (currentPage - 1) * genresPerPage,
    currentPage * genresPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [type, genresPerPage]);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  useEffect(() => {
    const fetchGenreItems = async () => {
      setLoading(true);
      try {
        const { itemsByGenre } = await getGenrePreviews(type);
        setGenreItems(itemsByGenre);
      } catch (error) {
        console.error(`Error fetching ${type} genres:`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchGenreItems();
  }, [type]);

  const handleGenreClick = (genreId, genreName) => {
    navigate(`/view-all/${type}-genre-${genreId}`, {
      state: { genreName },
    });
  };

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="genres-container">
      <div className="section-header">
        <h2 className="section-title">Browse by Genre</h2>
        {totalPages > 1 && (
          <GridPagination
            page={currentPage}
            pageCount={totalPages}
            maxPage={totalPages}
            locked={loading}
            onPageChange={paginate}
          />
        )}
      </div>

      <div className="genres-grid-measure" ref={gridRef}>
        {loading ? (
          <GenreRowSkeleton count={Math.max(genresPerPage, 6)} />
        ) : (
          <div
            className="genres-grid"
            style={{
              "--items-per-row": genresPerPage,
            }}
          >
            {currentGenres.map((genre) => (
              <div key={genre.id} className="genre-card">
                <div className="genre-collage">
                  {genreItems[genre.id]?.map((item, index) => (
                    <CollageTile
                      key={index}
                      item={item}
                      genreName={genre.name}
                      index={index}
                    />
                  ))}
                </div>
                <div className="genre-info">
                  <div className="genre-title-row">
                    <h3
                      onClick={() => {
                        if (window.innerWidth <= 1366) {
                          handleGenreClick(genre.id, genre.name);
                        }
                      }}
                      style={{ cursor: "pointer" }}
                      aria-label={`View ${genre.name} ${type}s`}
                    >
                      {genre.name}
                    </h3>
                    <button
                      className="genre-arrow-button"
                      onClick={() => handleGenreClick(genre.id, genre.name)}
                      aria-label={`View ${genre.name} ${type}s`}
                    >
                      <ArrowForward style={{ fontSize: "25px" }} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default GenreGrid;
