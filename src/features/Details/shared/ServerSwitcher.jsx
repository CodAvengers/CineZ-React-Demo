import React from "react";
import { Server } from "lucide-react";

const ServerSwitcher = ({ providers = [], value, onChange }) => {
  if (providers.length < 2) return null;

  return (
    <div
      className="watch-servers"
      role="radiogroup"
      aria-label="Playback server"
      title="Switch server if playback stalls"
    >
      <span className="watch-servers__label" aria-hidden="true">
        Switch server
        <Server size={13} />
      </span>
      {providers.map((provider, index) => {
        const isActive = provider.id === value;
        const label = provider.label || provider.name || `Server ${index + 1}`;
        const shortLabel = label.replace(/^Server\s+/i, "S");
        return (
          <button
            key={provider.id}
            type="button"
            role="radio"
            aria-checked={isActive}
            aria-label={label}
            className={`watch-server${isActive ? " is-active" : ""}`}
            onClick={() => onChange(provider.id)}
          >
            <span className="watch-server__name">{shortLabel}</span>
            {isActive && <span className="watch-server__state">Live</span>}
          </button>
        );
      })}
    </div>
  );
};

export default ServerSwitcher;
