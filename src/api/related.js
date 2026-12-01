import { tmdbGet } from "./client";
import { mapPagedResults } from "./mappers";

/** TMDB "more like this" for a movie or series. */
export async function getRecommendations(mediaType, id, { page = 1 } = {}) {
  const data = await tmdbGet(`/${mediaType}/${id}/recommendations`, {
    language: "en-US",
    page,
  });
  return mapPagedResults(data, mediaType);
}
