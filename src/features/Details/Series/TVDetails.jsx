import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SkipBack, SkipForward } from "lucide-react";
import { getTvDetails } from "../../../api";
import {
  CastList,
  DetailsPageSkeleton,
  DetailsShell,
  EpisodePanel,
  ExpandableText,
  FactList,
  NowPlayingCard,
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
  useTvSeasonEpisodes,
} from "../shared";

const TVDetails = () => {
  const { id } = useParams();
  const { data: series, loading, error, cast } = useMediaDetails(
    id,
    getTvDetails,
    { fallbackError: "TMDB data not found" }
  );

  const seasons = series?.seasons || [];
  const [seasonOverride, setSeasonOverride] = useState(null);

  useEffect(() => {
    setSeasonOverride(null);
  }, [id]);

  const selectedSeason = seasonOverride ?? seasons[0]?.seasonNumber ?? null;

  const {
    episodes,
    selectedEpisode,
    setSelectedEpisode,
    loading: episodesLoading,
  } = useTvSeasonEpisodes(id, selectedSeason, Boolean(series && selectedSeason));

  const { providers, providerId, setProviderId, embedUrl } = usePlaybackProvider({
    mediaType: "tv",
    id,
    season: selectedSeason,
    episode: selectedEpisode,
  });
  const [theater, toggleTheater] = useTheaterMode();

  if (loading) return <DetailsPageSkeleton />;
  if (error || !series) {
    return (
      <DetailsShell>
        <div className="details-status details-status--error">
          {error ? `Error: ${error}` : "Series not found"}
        </div>
      </DetailsShell>
    );
  }

  const episode = episodes.find((ep) => ep.episodeNumber === selectedEpisode);
  const seasonIndex = seasons.findIndex((s) => s.seasonNumber === selectedSeason);
  const nextSeason = seasons[seasonIndex + 1];
  const hasPrev = selectedEpisode > 1;
  const hasNextEpisode = selectedEpisode < episodes.length;
  const hasNext = hasNextEpisode || Boolean(nextSeason);

  const goPrev = () => {
    if (hasPrev) setSelectedEpisode(selectedEpisode - 1);
  };
  const goNext = () => {
    if (hasNextEpisode) setSelectedEpisode(selectedEpisode + 1);
    else if (nextSeason) setSeasonOverride(nextSeason.seasonNumber);
  };

  const year = series.firstAirDate?.split("-")[0];
  const genres = series.genres ? series.genres.split(", ") : [];
  const seasonsLabel = series.seasonCount
    ? `${series.seasonCount} season${series.seasonCount === 1 ? "" : "s"}`
    : null;
  const episodeLabel = `S${selectedSeason} · E${selectedEpisode}`;

  return (
    <DetailsShell backdropUrl={series.backdropUrl}>
      <WatchLayout
        theater={theater}
        player={
          <PlayerStage
            src={embedUrl}
            frameKey={`${providerId}-${id}-${selectedSeason}-${selectedEpisode}`}
            title={`${series.title} Player`}
            ambientUrl={
              episode?.stillUrl || resizeTmdbImage(series.backdropUrl, "w300")
            }
            nowPlaying={series.title}
            subtitle={episode ? `${episodeLabel} — ${episode.name}` : episodeLabel}
            theater={theater}
            onToggleTheater={toggleTheater}
            actions={
              <>
                <button
                  type="button"
                  className="watch-icon-btn"
                  onClick={goPrev}
                  disabled={!hasPrev}
                  aria-label="Previous episode"
                  title="Previous episode"
                >
                  <SkipBack size={16} />
                </button>
                <button
                  type="button"
                  className="watch-icon-btn"
                  onClick={goNext}
                  disabled={!hasNext}
                  aria-label={hasNextEpisode ? "Next episode" : "Next season"}
                  title={hasNextEpisode ? "Next episode" : "Next season"}
                >
                  <SkipForward size={16} />
                </button>
              </>
            }
          />
        }
        info={
          <>
            <WatchHeader
              kind="Series"
              title={series.title}
              posterUrl={series.posterUrl}
              meta={[year, seasonsLabel]}
              rating={series.rating}
              genres={genres}
              tagline={series.tagline}
              actions={
                <ServerSwitcher
                  providers={providers}
                  value={providerId}
                  onChange={setProviderId}
                />
              }
            />
            <WatchCard title="Overview">
              <ExpandableText text={series.overview || "No overview available."} />
            </WatchCard>
            <EpisodePanel
              seasons={seasons}
              selectedSeason={selectedSeason}
              onSeasonChange={setSeasonOverride}
              episodes={episodes}
              selectedEpisode={selectedEpisode}
              onEpisodeChange={setSelectedEpisode}
              loading={episodesLoading}
            />
            <FactList
              items={[
                { label: "Created by", value: series.creator },
                { label: "First aired", value: series.firstAirDate },
                { label: "Last aired", value: series.lastAirDate },
                {
                  label: "Episode length",
                  value: series.episodeRuntime ? `${series.episodeRuntime} min` : null,
                },
                {
                  label: "Episodes",
                  value: series.episodeCount
                    ? `${series.episodeCount} across ${seasonsLabel}`
                    : null,
                },
                { label: "Status", value: series.status },
                { label: "Network", value: series.networks },
                { label: "Language", value: series.originalLanguage },
                { label: "Votes", value: series.voteCount?.toLocaleString() },
                { label: "Studio", value: series.productionCompanies },
              ]}
            />
          </>
        }
        below={
          <>
            <NowPlayingCard
              season={selectedSeason}
              episode={episode}
              hasPrev={hasPrev}
              hasNext={hasNext}
              onPrev={goPrev}
              onNext={goNext}
              nextLabel={hasNextEpisode || !nextSeason ? "Next episode" : "Next season"}
            />
            <CastList cast={cast} />
            <RelatedRow mediaType="tv" id={id} />
          </>
        }
      />
    </DetailsShell>
  );
};

export default TVDetails;
