import { useCallback, useEffect, useRef, useState } from "react";
import { loadYouTubeApi } from "../utils/youtube";

const PLAYER_VARS = {
  autoplay: 1,
  mute: 1,
  controls: 0,
  disablekb: 1,
  fs: 0,
  iv_load_policy: 3,
  modestbranding: 1,
  playsinline: 1,
  rel: 0,
};

/**
 * Drives a single muted, chromeless YouTube player inside `mountRef`.
 * The player is created lazily the first time `enabled` is true and reused
 * for every subsequent `videoKey` (one iframe per banner, not per trailer).
 * A null `videoKey` stops playback so the caller's fallback art shows through.
 *
 * `slideId` restarts the video when a new slide reuses the same trailer.
 *
 * `onEnded` should return true if it advanced to another video; otherwise the
 * current one loops. `onError(key)` fires when YouTube refuses a video
 * (removed, private, or embedding disabled by the uploader).
 */
export function useTrailerPlayer({
  mountRef,
  videoKey,
  slideId,
  enabled,
  muted,
  onEnded,
  onError,
}) {
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const loadedKeyRef = useRef(null);
  const loadedSlideRef = useRef(slideId);
  const latest = useRef({ videoKey, slideId, enabled, muted, onEnded, onError });
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    latest.current = { videoKey, slideId, enabled, muted, onEnded, onError };
  });

  const syncVideo = useCallback((player) => {
    const { videoKey: key, slideId: slide, enabled: shouldPlay } = latest.current;
    if (key === loadedKeyRef.current) {
      if (!key) return;
      if (slide !== loadedSlideRef.current) {
        loadedSlideRef.current = slide;
        player.seekTo(0, true);
      }
      if (shouldPlay) player.playVideo();
      else player.pauseVideo();
      return;
    }

    loadedKeyRef.current = key;
    loadedSlideRef.current = slide;
    setPlaying(false);
    if (!key) player.stopVideo();
    else if (shouldPlay) player.loadVideoById(key);
    else player.cueVideoById(key);
  }, []);

  useEffect(() => {
    if (!enabled || !videoKey || playerRef.current) return undefined;

    let cancelled = false;
    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || playerRef.current || !mountRef.current) return;

        // YT.Player replaces its target node, so give it one React doesn't own.
        const target = document.createElement("div");
        mountRef.current.appendChild(target);
        loadedKeyRef.current = videoKey;
        loadedSlideRef.current = latest.current.slideId;

        playerRef.current = new YT.Player(target, {
          videoId: videoKey,
          playerVars: { ...PLAYER_VARS, origin: window.location.origin },
          events: {
            onReady: (event) => {
              readyRef.current = true;
              const iframe = event.target.getIframe();
              iframe.setAttribute("tabindex", "-1");
              iframe.setAttribute("aria-hidden", "true");
              iframe.setAttribute("title", "Trailer background");
              if (latest.current.muted) event.target.mute();
              else event.target.unMute();
              syncVideo(event.target);
            },
            onStateChange: (event) => {
              const { PlayerState } = window.YT;
              if (event.data === PlayerState.PLAYING) {
                setPlaying(true);
              } else if (event.data === PlayerState.ENDED) {
                const advanced = latest.current.onEnded?.();
                if (!advanced) {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                }
              }
            },
            onError: () => {
              setPlaying(false);
              latest.current.onError?.(loadedKeyRef.current);
            },
          },
        });
      })
      .catch((error) => console.error(error));

    return () => {
      cancelled = true;
    };
  }, [enabled, videoKey, mountRef, syncVideo]);

  useEffect(() => {
    const player = playerRef.current;
    if (player && readyRef.current) syncVideo(player);
  }, [videoKey, slideId, enabled, syncVideo]);

  useEffect(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    if (muted) player.mute();
    else player.unMute();
  }, [muted]);

  useEffect(
    () => () => {
      playerRef.current?.destroy?.();
      playerRef.current = null;
      readyRef.current = false;
    },
    []
  );

  const getProgress = useCallback(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return 0;
    const duration = player.getDuration?.() || 0;
    if (!duration) return 0;
    return Math.min(1, (player.getCurrentTime?.() || 0) / duration);
  }, []);

  const getTime = useCallback(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return { current: 0, duration: 0 };
    return {
      current: player.getCurrentTime?.() || 0,
      duration: player.getDuration?.() || 0,
    };
  }, []);

  return { playing, getProgress, getTime };
}
