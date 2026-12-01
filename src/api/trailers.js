import { tmdbGet } from "./client";

const VIDEO_TYPE_RANK = { Trailer: 0, Teaser: 1, Clip: 2 };

function rankVideo(video) {
  const typeRank = VIDEO_TYPE_RANK[video.type] ?? 9;
  return typeRank * 2 + (video.official ? 0 : 1);
}

/**
 * Best YouTube trailer key for a movie/show, or null.
 * TMDB returns trailers as YouTube (or Vimeo) keys; only YouTube is embeddable here.
 */
export async function getTrailerKey(mediaType, id) {
  const data = await tmdbGet(`/${mediaType}/${id}/videos`, {
    language: "en-US",
    include_video_language: "en,null",
  });

  const best = (data.results || [])
    .filter((video) => video.site === "YouTube" && video.key)
    .sort((a, b) => rankVideo(a) - rankVideo(b))[0];

  return best?.key ?? null;
}

/**
 * Takes a list fetcher (any section API, e.g. getUpcomingMovies) and returns up to
 * `limit` items that have a backdrop and a playable trailer, keeping list order.
 */
export async function getFeaturedTrailers(fetchList, { limit = 5 } = {}) {
  const { items = [] } = await fetchList();
  const candidates = items.filter((item) => item.backdropUrl).slice(0, limit * 3);

  const featured = [];
  for (let i = 0; i < candidates.length && featured.length < limit; i += limit) {
    const batch = candidates.slice(i, i + limit);
    const keys = await Promise.all(
      batch.map((item) =>
        getTrailerKey(item.mediaType, item.id).catch(() => null)
      )
    );
    batch.forEach((item, index) => {
      if (keys[index] && featured.length < limit) {
        featured.push({ ...item, trailerKey: keys[index] });
      }
    });
  }

  return featured;
}
