import {
  getCultClassics,
  getPlatformMovies,
  getPopularAnimation,
  getPopularAnime,
  getTopRatedMovies,
  getTrendingTv,
  getUpcomingMovies,
} from "../../../../api";

/**
 * Trailer banners shown between home rows, in order (one after every
 * ROWS_PER_SHOWCASE rows). `fetchItems` can be any section API; the banner keeps
 * the first few results that have a YouTube trailer on TMDB.
 */
export const ROWS_PER_SHOWCASE = 2;

export const HOME_SHOWCASES = [
  {
    id: "coming-soon",
    eyebrow: "Coming soon",
    title: "First Look Premieres",
    description:
      "Get ahead of the crowd with trailers for the most anticipated releases heading to theaters.",
    fetchItems: () => getUpcomingMovies(),
  },
  {
    id: "critics-picks",
    eyebrow: "Critics' picks",
    title: "Timeless Masterpieces",
    description:
      "The highest rated films of all time, from sweeping epics to quiet character studies.",
    fetchItems: () => getTopRatedMovies(),
  },
  {
    id: "animated",
    eyebrow: "Featured collection",
    title: "Animated Worlds",
    description:
      "Hand-drawn, stop-motion and CGI adventures that prove animation is for everyone.",
    fetchItems: () => getPopularAnimation(),
  },
  {
    id: "streaming-originals",
    eyebrow: "Streaming now",
    title: "Netflix Spotlight",
    description:
      "Blockbusters and hidden gems trending on Netflix this week, ready to stream tonight.",
    fetchItems: () => getPlatformMovies("netflix"),
  },
  {
    id: "binge-worthy",
    eyebrow: "Binge-worthy",
    title: "Series Everyone's Talking About",
    description:
      "Catch up on the shows dominating the conversation before the next episode drops.",
    fetchItems: () => getTrendingTv({ window: "week" }),
  },
  {
    id: "cult-classics",
    eyebrow: "From the vault",
    title: "Cult Classics",
    description:
      "Midnight-movie favourites and genre-defining gems that only got better with age.",
    fetchItems: () => getCultClassics(),
  },
  {
    id: "anime",
    eyebrow: "Anime spotlight",
    title: "Legends of Anime",
    description:
      "Epic battles, heartfelt journeys and the series that built a global fandom.",
    fetchItems: () => getPopularAnime(),
  },
];
