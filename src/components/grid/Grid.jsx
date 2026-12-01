import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { useNavigate } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { movieRowMetrics, useFitPerRow } from "../../hooks/useFitPerRow";
import { useAlbumDeal } from "../../hooks/useAlbumDeal";
import { useDeckGesture } from "../../hooks/useDeckGesture";
import { STACK_PREVIEW, dataSignature, viewAllPath } from "../../utils/grid";
import { MovieCardSkeleton, MovieRowSkeleton } from "../Skeleton";
import "../Skeleton/styles/skeleton.css";
import "./styles/grid.css";
import AlbumStack from "./AlbumStack";
import DealFlyer from "./DealFlyer";
import GridPagination from "./GridPagination";
import MovieCard from "./MovieCard";

const PREVIEW_DWELL_MS = 850;
const PREVIEW_SPAN = 3;
const PREVIEW_MIN_COLUMNS = 4;
const PREVIEW_GAP_PX = 20;
const PREVIEW_QUERY = "(min-width: 1024px)";

function subscribePreviewQuery(callback) {
  const media = window.matchMedia(PREVIEW_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function usePreviewCapable() {
  return useSyncExternalStore(
    subscribePreviewQuery,
    () => window.matchMedia(PREVIEW_QUERY).matches,
    () => false
  );
}

function useElementWidth(ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

function isTrailerFullscreen() {
  return Boolean(document.fullscreenElement || document.querySelector(".trailer-lightbox"));
}

function Grid({
  data = [],
  loading = false,
  error = null,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onItemClick,
  title = "Section Title",
  showViewAll = true,
  showPagination = true,
  mediaType = "movie",
  singleRow = true,
}) {
  const navigate = useNavigate();
  const measureRef = useRef(null);
  const itemsPerRow = useFitPerRow(measureRef, movieRowMetrics);
  const rowWidth = useElementWidth(measureRef);
  const previewCapable = usePreviewCapable();
  const [previewId, setPreviewId] = useState(null);
  const [instantLayout, setInstantLayout] = useState(false);
  const dwellTimerRef = useRef(0);
  const leaveTimerRef = useRef(0);

  const [deck, setDeck] = useState(() => data);
  const [handIndex, setHandIndex] = useState(0);
  const [dealFlights, setDealFlights] = useState(null);
  const [dealPhase, setDealPhase] = useState(null);
  const sourceSigRef = useRef(dataSignature(data));
  const slotRefs = useRef([]);
  const stackRef = useRef(null);

  const isDealing = dealPhase != null || Boolean(dealFlights?.length);

  useEffect(() => {
    const sig = dataSignature(data);
    if (sig === sourceSigRef.current) return;
    sourceSigRef.current = sig;
    setDeck(data);
    setHandIndex(0);
    setDealFlights(null);
    setDealPhase(null);
    setPreviewId(null);
  }, [data]);

  const slots = useMemo(() => {
    if (!singleRow) return Math.max(data.length, 1);
    return Math.max(1, itemsPerRow - 1);
  }, [singleRow, itemsPerRow, data.length]);

  const hasStack = singleRow && deck.length > slots;

  const fullCards = useMemo(() => {
    if (!singleRow) return data;
    if (!hasStack) return deck.slice(0, itemsPerRow);
    return deck.slice(0, slots);
  }, [singleRow, data, deck, hasStack, itemsPerRow, slots]);

  const stackCards = useMemo(() => {
    if (!hasStack) return [];
    return deck.slice(slots, slots + STACK_PREVIEW);
  }, [hasStack, deck, slots]);

  const overflowCount = hasStack
    ? Math.max(0, deck.length - slots - stackCards.length)
    : 0;

  const gridItemCount = hasStack ? slots + 1 : Math.max(fullCards.length, 1);

  const totalHands = useMemo(() => {
    if (!singleRow || !hasStack) return Math.max(totalPages, 1);
    return Math.max(1, Math.ceil(deck.length / slots));
  }, [singleRow, hasStack, deck.length, slots, totalPages]);

  const visiblePageCount = Math.min(totalHands, 4);
  const activeHand = Math.min(handIndex, totalHands - 1);

  const skeletonCount = singleRow
    ? Math.max(itemsPerRow, 4)
    : Math.min(Math.max(data.length, 12), 20);

  const {
    animating,
    suppressClickRef,
    onPointerDown,
    onPointerMove,
    finishGesture,
  } = useDeckGesture({
    hasStack,
    isDealing,
    slots,
    setDeck,
  });

  const { dealHand, goToHand, clearDealTimer } = useAlbumDeal({
    deck,
    setDeck,
    setHandIndex,
    slots,
    hasStack,
    isDealing,
    animating,
    activeHand,
    totalHands,
    setDealFlights,
    setDealPhase,
    slotRefs,
    stackRef,
  });

  useEffect(() => () => clearDealTimer(), [clearDealTimer]);

  useEffect(
    () => () => {
      window.clearTimeout(dwellTimerRef.current);
      window.clearTimeout(leaveTimerRef.current);
    },
    []
  );

  const showSkeleton = loading && deck.length === 0;
  const columns = gridItemCount;
  const canPreview =
    singleRow &&
    previewCapable &&
    !showSkeleton &&
    rowWidth > 0 &&
    columns >= PREVIEW_MIN_COLUMNS;
  const previewIndex =
    canPreview && previewId != null && !isDealing && !animating
      ? fullCards.findIndex((card) => card.id === previewId)
      : -1;

  const collapsePreviewNow = useCallback(() => {
    window.clearTimeout(dwellTimerRef.current);
    window.clearTimeout(leaveTimerRef.current);
    if (previewId == null) return;
    // Deal flights measure slot rects synchronously, so the row must already be collapsed.
    flushSync(() => {
      setInstantLayout(true);
      setPreviewId(null);
    });
  }, [previewId]);

  const handleCardEnter = useCallback(
    (item, event) => {
      if (!canPreview || event.pointerType !== "mouse") return;
      window.clearTimeout(leaveTimerRef.current);
      window.clearTimeout(dwellTimerRef.current);
      if (item.id === previewId) return;
      dwellTimerRef.current = window.setTimeout(() => {
        setInstantLayout(false);
        setPreviewId(item.id);
      }, PREVIEW_DWELL_MS);
    },
    [canPreview, previewId]
  );

  const handleCardLeave = useCallback(() => {
    window.clearTimeout(dwellTimerRef.current);
  }, []);

  const handleGridEnter = useCallback(() => {
    window.clearTimeout(leaveTimerRef.current);
  }, []);

  const handleGridLeave = useCallback(() => {
    window.clearTimeout(dwellTimerRef.current);
    if (previewId == null) return;
    leaveTimerRef.current = window.setTimeout(() => {
      if (!isTrailerFullscreen()) setPreviewId(null);
    }, 220);
  }, [previewId]);

  const handleGridPointerDown = useCallback(
    (event) => {
      collapsePreviewNow();
      onPointerDown(event);
    },
    [collapsePreviewNow, onPointerDown]
  );

  const handleViewAll = useCallback(() => {
    navigate(viewAllPath(title, mediaType));
  }, [navigate, title, mediaType]);

  const handleItemClick = useCallback(
    (item) => {
      if (suppressClickRef.current || isDealing) return;
      onItemClick?.(item);
    },
    [onItemClick, isDealing, suppressClickRef]
  );

  const beginPageChange = useCallback(
    (nextPage) => {
      if (loading || isDealing) return;
      collapsePreviewNow();

      if (singleRow && hasStack) {
        const targetHand = nextPage - 1;
        if (targetHand === activeHand) return;
        if (targetHand === activeHand + 1) dealHand("forward");
        else if (targetHand === activeHand - 1) dealHand("backward");
        else goToHand(targetHand);
        return;
      }

      if (!onPageChange || nextPage === currentPage) return;
      if (nextPage < 1 || nextPage > totalPages) return;
      onPageChange(nextPage);
    },
    [
      loading,
      isDealing,
      collapsePreviewNow,
      singleRow,
      hasStack,
      activeHand,
      dealHand,
      goToHand,
      onPageChange,
      currentPage,
      totalPages,
    ]
  );

  const paginationLocked = loading || isDealing;

  let gridStyle = singleRow ? { "--items-per-row": gridItemCount } : undefined;
  if (canPreview) {
    const col = (rowWidth - PREVIEW_GAP_PX * (columns - 1)) / columns;
    const span = PREVIEW_SPAN;
    const shift = previewIndex >= 0 ? Math.max(0, previewIndex + span - columns) : 0;
    const tracks = Array.from({ length: columns }, (_, index) =>
      index === previewIndex ? col * span + PREVIEW_GAP_PX * (span - 1) : col
    );
    gridStyle = {
      ...gridStyle,
      "--col": `${col}px`,
      gridTemplateColumns: tracks.map((track) => `${track}px`).join(" "),
      transform: `translateX(${-shift * (col + PREVIEW_GAP_PX)}px)`,
    };
  }
  const uiPage = singleRow && hasStack ? activeHand + 1 : currentPage;
  const uiTotal =
    singleRow && hasStack ? visiblePageCount : Math.min(totalPages, 4);
  const uiMaxPage = singleRow && hasStack ? totalHands : totalPages;

  return (
    <div className="movies-container">
      <div className="section-header">
        {showViewAll && (
          <button type="button" className="row-title" onClick={handleViewAll}>
            <span className="row-title__text">{title}</span>
            <span className="row-title__more">
              <span>View all</span>
              <ChevronRight size={15} aria-hidden="true" />
            </span>
          </button>
        )}

        {showPagination && (
          <GridPagination
            page={uiPage}
            pageCount={uiTotal}
            maxPage={uiMaxPage}
            locked={paginationLocked}
            onPageChange={beginPageChange}
          />
        )}
      </div>
      {error && deck.length === 0 ? (
        <div className="grid-error">
          <p>Error: {error}</p>
        </div>
      ):( 

      <div className="movies-grid-measure" ref={measureRef}>
        {showSkeleton ? (
          singleRow ? (
            <MovieRowSkeleton count={skeletonCount} showStack />
          ) : (
            <div className="movies-grid" aria-busy="true">
              {Array.from({ length: skeletonCount }, (_, i) => (
                <MovieCardSkeleton key={i} />
              ))}
            </div>
          )
        ) : (
          <div
            className={[
              "movies-grid",
              singleRow ? "movies-grid--single-row" : "",
              hasStack ? "movies-grid--album-carousel" : "",
              animating ? "movies-grid--rotating" : "",
              dealPhase === "flying" ? "movies-grid--deal-flying" : "",
              canPreview ? "movies-grid--previewable" : "",
              canPreview && instantLayout ? "movies-grid--instant" : "",
              previewIndex >= 0 ? "movies-grid--previewing" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            style={gridStyle}
            aria-busy={loading || isDealing}
            onPointerEnter={canPreview ? handleGridEnter : undefined}
            onPointerLeave={canPreview ? handleGridLeave : undefined}
            onPointerDown={
              hasStack && !isDealing ? handleGridPointerDown : undefined
            }
            onPointerMove={
              hasStack && !isDealing ? onPointerMove : undefined
            }
            onPointerUp={hasStack && !isDealing ? finishGesture : undefined}
            onPointerCancel={
              hasStack && !isDealing ? finishGesture : undefined
            }
          >
            {fullCards.map((item, index) => (
              <MovieCard
                key={item.id}
                ref={(el) => {
                  slotRefs.current[index] = el;
                }}
                item={item}
                onItemClick={handleItemClick}
                preview={index === previewIndex}
                onPointerEnter={canPreview ? (event) => handleCardEnter(item, event) : undefined}
                onPointerLeave={canPreview ? handleCardLeave : undefined}
              />
            ))}
            {hasStack && (
              <AlbumStack
                ref={stackRef}
                items={stackCards}
                overflowCount={overflowCount}
                onFrontClick={handleItemClick}
              />
            )}
          </div>
        )}
      </div>
      )}

      {dealFlights?.map((flight) => (
        <DealFlyer key={flight.key} flight={flight} />
      ))}
    </div>
  );
}

export default React.memo(Grid);
