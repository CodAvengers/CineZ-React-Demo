import React from "react";
import { Server } from "lucide-react";
import { WatchCard } from "./DetailsShell";

const ServerSwitcher = ({ providers = [], value, onChange }) => {
  if (providers.length < 2) return null;

  return (
    <WatchCard title="Servers" hint="Switch if playback stalls">
      <div className="watch-servers" role="radiogroup" aria-label="Playback server">
        {providers.map((provider) => {
          const isActive = provider.id === value;
          return (
            <button
              key={provider.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={`watch-server${isActive ? " is-active" : ""}`}
              onClick={() => onChange(provider.id)}
            >
              <Server size={15} aria-hidden="true" />
              <span className="watch-server__name">
                {provider.label || provider.name}
              </span>
              {isActive && <span className="watch-server__state">Live</span>}
            </button>
          );
        })}
      </div>
    </WatchCard>
  );
};

export default ServerSwitcher;
