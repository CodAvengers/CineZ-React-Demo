import React, { Fragment } from "react";
import "./Home.css";
import GenreGrid from "../../components/GenreGrid";
import BannerHome from "../../components/Hero/BannerHome";
import TrailerShowcase from "../../components/TrailerShowcase";
import TrendingMovies from "./sections/Movies/TrendingMovies";
import PopularMovies from "./sections/Movies/PopularMovies";
import TopRatedMovies from "./sections/Movies/TopRatedMovies";
import PopularSeries from "./sections/Series/PopularSeries";
import TrendingSeries from "./sections/Series/TrendingSeries";
import TopRatedSeries from "./sections/Series/TopRatedSeries";
import AiringTodaySeries from "./sections/Series/AiringTodaySeries";
import PopularAnimation from "./sections/Movies/PopularAnimation";
import PopularAnime from "./sections/Series/PopularAnime";
import NetflixOriginals from "./sections/Originals/NetflixOriginals";
import AmazonOriginals from "./sections/Originals/AmazonOriginals";
import HBOOriginals from "./sections/Originals/HBOOriginals";
import DisneyPlusOriginals from "./sections/Originals/DisneyPlusOriginals";
import AppleTVOriginals from "./sections/Originals/AppleTVOriginals";
import CultClassics from "./sections/Movies/CultClassics";
import {
  HOME_SHOWCASES,
  ROWS_PER_SHOWCASE,
} from "./sections/Showcases/showcases";

const ROWS = [
  PopularMovies,
  TrendingSeries,
  TopRatedMovies,
  TopRatedSeries,
  TrendingMovies,
  PopularAnimation,
  NetflixOriginals,
  AmazonOriginals,
  HBOOriginals,
  DisneyPlusOriginals,
  AppleTVOriginals,
  CultClassics,
  PopularAnime,
  AiringTodaySeries,
  PopularSeries,
];

function showcaseAfterRow(rowIndex) {
  if ((rowIndex + 1) % ROWS_PER_SHOWCASE !== 0) return null;
  return HOME_SHOWCASES[(rowIndex + 1) / ROWS_PER_SHOWCASE - 1] ?? null;
}

const Home = () => {
  return (
    <>
      <BannerHome />
      <div className="home-movies-container">
        <GenreGrid allowTypeSwitch />
        {ROWS.map((Row, index) => {
          const showcase = showcaseAfterRow(index);
          return (
            <Fragment key={index}>
              <Row />
              {showcase && (
                <TrailerShowcase
                  eyebrow={showcase.eyebrow}
                  title={showcase.title}
                  description={showcase.description}
                  fetchItems={showcase.fetchItems}
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </>
  );
};

export default Home;
