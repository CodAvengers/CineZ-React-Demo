import React from "react";
import { Skeleton } from "../../../components/Skeleton";
import DetailsShell, { WatchLayout } from "./DetailsShell";

const DetailsPageSkeleton = () => {
  return (
    <DetailsShell>
      <WatchLayout
        player={
          <div className="watch-player" aria-busy="true">
            <Skeleton className="details-player" />
            <Skeleton style={{ height: 18, width: "40%" }} />
          </div>
        }
        info={
          <div className="watch-header" aria-busy="true">
            <div className="watch-header__top">
              <Skeleton style={{ height: 28, width: 72, borderRadius: 999 }} />
              <Skeleton style={{ height: 28, width: 120, borderRadius: 999 }} />
            </div>
            <div className="watch-header__main">
              <Skeleton className="watch-header__poster" />
              <div className="watch-header__text">
                <Skeleton style={{ height: 12, width: 60 }} />
                <Skeleton style={{ height: 30, width: "90%", margin: "8px 0" }} />
                <Skeleton style={{ height: 14, width: "60%" }} />
              </div>
            </div>
            <Skeleton style={{ height: 14, width: "100%" }} />
            <Skeleton style={{ height: 14, width: "92%" }} />
            <Skeleton style={{ height: 14, width: "70%" }} />
          </div>
        }
      />
    </DetailsShell>
  );
};

export default DetailsPageSkeleton;
