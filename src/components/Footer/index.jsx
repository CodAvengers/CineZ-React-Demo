import { Link } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import { RiBehanceFill, RiGithubFill } from "react-icons/ri";
import logo from "../../assets/CineZ.svg";
import "./styles/footer.css";

const BROWSE = [
  { to: "/", label: "Home" },
  { to: "/movies", label: "Movies" },
  { to: "/tv-shows", label: "Series" },
  { to: "/search", label: "Search" },
];

const SOCIALS = [
  { href: "https://github.com/bravvjr", label: "GitHub", Icon: RiGithubFill },
  { href: "https://www.behance.net/bravvjr", label: "Behance", Icon: RiBehanceFill },
];

export default function AppFooter() {
  const year = new Date().getFullYear();

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <Link to="/" className="site-footer__logo" aria-label="CineZ home">
              <img src={logo} alt="CineZ" />
            </Link>
            <p className="site-footer__tagline">
              Trailers, stories and the next thing to watch — all in one place.
            </p>
            <ul className="site-footer__socials">
              {SOCIALS.map((social) => {
                const Icon = social.Icon;
                return (
                  <li key={social.label}>
                    <a
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      title={social.label}
                    >
                      <Icon />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav className="site-footer__col" aria-label="Browse">
            <h2>Browse</h2>
            <ul>
              {BROWSE.map((link) => (
                <li key={link.to}>
                  <Link to={link.to}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className="site-footer__col" aria-label="Follow">
            <h2>Follow</h2>
            <ul>
              {SOCIALS.map(({ href, label }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="site-footer__col site-footer__credits">
            <h2>Data</h2>
            <p>
              Movie and series data from{" "}
              <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">
                TMDB
              </a>
              . This product uses the TMDB API but is not endorsed or certified by TMDB.
            </p>
          </div>
        </div>

        <div className="site-footer__wordmark" aria-hidden="true">
          CineZ
        </div>

        <div className="site-footer__bottom">
          <p>© {year} CineZ. All rights reserved.</p>
          <button type="button" className="site-footer__top" onClick={scrollToTop}>
            Back to top
            <ArrowUp size={15} />
          </button>
        </div>
      </div>
    </footer>
  );
}
