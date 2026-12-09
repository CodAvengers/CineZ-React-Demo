import React from "react";
import { useParams } from "react-router-dom";
import { getMovieDetails } from "../../../api";
import {
  CastList,
  DetailsPageSkeleton,
  DetailsShell,
  ExpandableText,
  FactList,
  PlayerStage,
  RelatedRow,
  ServerSwitcher,
  WatchCard,
  WatchHeader,
  WatchLayout,
  resizeTmdbImage,
  useMediaDetails,
  usePlaybackProvider,
  useTheaterMode,
} from "../shared";

function formatRuntime(runtime) {
  if (!runtime) return null;
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  if (hours <= 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

function formatMoney(value) {
  return value > 0 ? `$${value.toLocaleString()}` : null;
}

const MovieDetails = () => {
  const { id } = useParams();
  const { data: movie, loading, error, cast } = useMediaDetails(
    id,
    getMovieDetails,
    { fallbackError: "Movie data not found" }
  );

  const { providers, providerId, setProviderId, embedUrl } = usePlaybackProvider({
    mediaType: "movie",
    id,
  });
  const [theater, toggleTheater] = useTheaterMode();

  if (loading) return <DetailsPageSkeleton />;
  if (error || !movie) {
    return (
      <DetailsShell>
        <div className="details-status details-status--error">
          {error ? `Error: ${error}` : "Movie not found"}
        </div>
      </DetailsShell>
    );
  }

  const year = movie.releaseDate?.split("-")[0];
  const runtime = formatRuntime(movie.runtime);
  const genres = movie.genres ? movie.genres.split(", ") : [];

  return (
    <DetailsShell backdropUrl={movie.backdropUrl}>
      <WatchLayout
        theater={theater}
        player={
          <PlayerStage
            src={embedUrl}
            frameKey={`${providerId}-${id}`}
            title={`${movie.title} Player`}
            ambientUrl={resizeTmdbImage(movie.backdropUrl, "w300")}
            nowPlaying={movie.title}
            subtitle={[year, runtime].filter(Boolean).join(" · ")}
            theater={theater}
            onToggleTheater={toggleTheater}
          />
        }
        info={
          <>
            <WatchHeader
              kind="Movie"
              title={movie.title}
              posterUrl={movie.posterUrl}
              meta={[year, runtime]}
              rating={movie.rating}
              genres={genres}
              tagline={movie.tagline}
              actions={
                <ServerSwitcher
                  providers={providers}
                  value={providerId}
                  onChange={setProviderId}
                />
              }
            />
            <WatchCard title="Overview">
              <ExpandableText text={movie.overview || "No overview available."} />
            </WatchCard>
            <FactList
              items={[
                { label: "Director", value: movie.director },
                { label: "Released", value: movie.releaseDate },
                { label: "Status", value: movie.status },
                { label: "Language", value: movie.originalLanguage },
                { label: "Votes", value: movie.voteCount?.toLocaleString() },
                { label: "Studio", value: movie.productionCompanies },
                { label: "Budget", value: formatMoney(movie.budget) },
                { label: "Revenue", value: formatMoney(movie.revenue) },
              ]}
            />
          </>
        }
        below={
          <>
            <CastList cast={cast} />
            <RelatedRow mediaType="movie" id={id} />
          </>
        }
      />
    </DetailsShell>
  );
};

export default MovieDetails;
