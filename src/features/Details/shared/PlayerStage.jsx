import React from "react";
import { ExternalLink, Minimize2, RectangleHorizontal } from "lucide-react";
import { openEmbed } from "../../../api";
import EmbedPlayer from "./EmbedPlayer";

const PlayerStage = ({
  src,
  frameKey,
  title,
  ambientUrl,
  nowPlaying,
  subtitle,
  theater,
  onToggleTheater,
  actions,
}) => {
  return (
    <section className="watch-player" aria-label="Player">
      <div className="watch-player__frame">
        {ambientUrl && (
          <img
            key={ambientUrl}
            className="watch-player__ambient"
            src={ambientUrl}
            alt=""
            aria-hidden="true"
          />
        )}
        <EmbedPlayer src={src} frameKey={frameKey} title={title} />
      </div>

      <div className="watch-player__bar">
        <div className="watch-player__now">
          <span className="watch-player__live">
            <i aria-hidden="true" />
            Now playing
          </span>
          <strong>{nowPlaying}</strong>
          {subtitle && <span className="watch-player__sub">{subtitle}</span>}
        </div>

        <div className="watch-player__actions">
          {actions}
          <button
            type="button"
            className="watch-icon-btn"
            onClick={() => openEmbed(src)}
            disabled={!src}
            aria-label="Open player in a new tab"
            title="Pop out"
          >
            <ExternalLink size={16} />
          </button>
          {onToggleTheater && (
            <button
              type="button"
              className="watch-icon-btn watch-icon-btn--theater"
              onClick={onToggleTheater}
              aria-pressed={theater}
              aria-label={theater ? "Exit theater mode" : "Theater mode"}
              title={theater ? "Default view (t)" : "Theater mode (t)"}
            >
              {theater ? <Minimize2 size={16} /> : <RectangleHorizontal size={16} />}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default PlayerStage;
