import React from "react";
import GenreGrid from "../components/GenreGrid";
import TrendingMovies from "../features/Home/sections/Movies/TrendingMovies";
import PopularMovies from "../features/Home/sections/Movies/PopularMovies";
import TopRatedMovies from "../features/Home/sections/Movies/TopRatedMovies";
import PopularAnimation from "../features/Home/sections/Movies/PopularAnimation";
import PopularAnime from "../features/Home/sections/Series/PopularAnime";
import NetflixOriginals from "../features/Home/sections/Originals/NetflixOriginals";
import AmazonOriginals from "../features/Home/sections/Originals/AmazonOriginals";
import DisneyPlusOriginals from "../features/Home/sections/Originals/DisneyPlusOriginals";
import AppleTVOriginals from "../features/Home/sections/Originals/AppleTVOriginals";
import CultClassics from "../features/Home/sections/Movies/CultClassics";

function MoviesPage() {
  return (
    <div className="home-movies-container">
      <header className="page-intro">
        <span className="page-intro__eyebrow">Browse</span>
        <h1 className="page-intro__title">Movies</h1>
        <p className="page-intro__text">
          Blockbusters, cult classics and everything between — pick a genre or dive into a row.
        </p>
      </header>
      <GenreGrid />
      <PopularMovies />
      <TrendingMovies />
      <TopRatedMovies />
      <CultClassics />
      <PopularAnimation />
      <NetflixOriginals mediaType="movie"/>
      <AmazonOriginals mediaType="movie"/>
      <DisneyPlusOriginals mediaType="movie"/>
      <AppleTVOriginals mediaType="movie"/>
      <PopularAnime />
    </div>
  );
}

export default MoviesPage;
