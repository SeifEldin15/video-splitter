import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
  useMemo,
} from "react";
import { Composition, VideoSource, VideoClip } from "@diffusionstudio/core";
import debounce from "lodash/debounce";

const CompositionPreview = React.memo(
  ({
    videoData,
    generateState,
    heightRatio,
    onHeightRatioChange,
    previewTrigger,
    onCompositionUpdate,
  }) => {
    const playerRef = useRef(null);
    const compositionRef = useRef(null);
    const timelineRef = useRef(null);
    const cursorRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [scale, setScale] = useState(0.3);
    const [mirrorTop, setMirrorTop] = useState(videoData?.mirrorTop || false);
    const [mirrorBottom, setMirrorBottom] = useState(
      videoData?.mirrorBottom || false
    );

    const memoizedVideoData = useMemo(
      () => ({
        topVideo: videoData?.videos?.[0],
        bottomVideo: videoData?.selectedBottomVideo,
        zoomTop: videoData?.zoomTop,
        zoomBottom: videoData?.zoomBottom,
      }),
      [videoData]
    );

    const videoSourcesRef = useRef({
      top: null,
      bottom: null,
    });

    const loadVideoSources = useCallback(async () => {
      if (memoizedVideoData.topVideo && !videoSourcesRef.current.top) {
        videoSourcesRef.current.top = await VideoSource.from(
          memoizedVideoData.topVideo.url
        );
      }
      if (memoizedVideoData.bottomVideo && !videoSourcesRef.current.bottom) {
        videoSourcesRef.current.bottom = await VideoSource.from(
          memoizedVideoData.bottomVideo.url
        );
      }
      updateComposition();
    }, [memoizedVideoData]);

    const debouncedOnCompositionUpdate = useMemo(
      () => debounce(onCompositionUpdate, 200),
      [onCompositionUpdate]
    );

    const updateComposition = useCallback(async () => {
      if (!playerRef.current || !videoSourcesRef.current.top) {
        return;
      }

      if (!compositionRef.current) {
        compositionRef.current = new Composition({
          width: 1080,
          height: 1920,
        });
        compositionRef.current.attachPlayer(playerRef.current);
      } else {
        const existingClips = compositionRef.current.clips || [];
        existingClips.forEach((clip) => compositionRef.current.remove(clip));
      }

      const composition = compositionRef.current;

      // Add top video
      const topVideo = new VideoClip(videoSourcesRef.current.top, {
        position: { x: 0, y: 0 },
        height: 1920 * heightRatio,
        width: 1080,
        objectFit: "cover",
      });

      if (mirrorTop) {
        topVideo.transform({ scaleX: -1 });
      }

      if (memoizedVideoData.zoomTop !== 1) {
        topVideo.transform({ scale: memoizedVideoData.zoomTop });
      }

      await composition.add(topVideo);

      // Add bottom video if available
      if (videoSourcesRef.current.bottom) {
        const bottomVideo = new VideoClip(videoSourcesRef.current.bottom, {
          position: { x: 0, y: 1920 * heightRatio },
          height: 1920 * (1 - heightRatio),
          width: 1080,
          objectFit: "cover",
          volume: 0,
        });

        if (mirrorBottom) {
          bottomVideo.transform({ scaleX: -1 });
        }

        if (memoizedVideoData.zoomBottom !== 1) {
          bottomVideo.transform({ scale: memoizedVideoData.zoomBottom });
        }

        await composition.add(bottomVideo);
      } else {
        // Adjust top video height if no bottom video
        topVideo.height = 1920;
      }

      setupTimeline(composition);
      debouncedOnCompositionUpdate(composition);
    }, [
      memoizedVideoData.zoomTop,
      memoizedVideoData.zoomBottom,
      heightRatio,
      mirrorTop,
      mirrorBottom,
      debouncedOnCompositionUpdate,
    ]);

    useEffect(() => {
      loadVideoSources();
    }, [loadVideoSources, previewTrigger]);

    useEffect(() => {
      setMirrorTop(videoData?.mirrorTop || false);
      setMirrorBottom(videoData?.mirrorBottom || false);
      updateComposition();
    }, [videoData, updateComposition, previewTrigger, heightRatio]);

    const setupTimeline = useCallback((composition) => {
      if (!timelineRef.current) return;
      const duration = composition.duration;
      timelineRef.current.style.width = `${duration * 50}px`;
    }, []);

    const handlePlay = useCallback(() => {
      compositionRef.current?.play();
      setIsPlaying(true);
    }, []);

    const handlePause = useCallback(() => {
      compositionRef.current?.pause();
      setIsPlaying(false);
    }, []);

    const handleRepeat = useCallback(() => {
      compositionRef.current?.seekTo(0);
      compositionRef.current?.play();
      setIsPlaying(true);
    }, []);

    const handleForward = useCallback(() => {
      if (compositionRef.current) {
        const newTime = Math.min(
          compositionRef.current.currentTime + 5,
          compositionRef.current.duration
        );
        compositionRef.current.seekTo(newTime);
      }
    }, []);

    const handleBackward = useCallback(() => {
      if (compositionRef.current) {
        const newTime = Math.max(compositionRef.current.currentTime - 5, 0);
        compositionRef.current.seekTo(newTime);
      }
    }, []);

    const handleScaleChange = useCallback((e) => {
      setScale(parseFloat(e.target.value));
    }, []);

    const handleHeightRatioChange = useCallback(
      (e) => {
        const newRatio = parseFloat(e.target.value);
        onHeightRatioChange(newRatio);
      },
      [onHeightRatioChange]
    );

    const toggleMirrorTop = useCallback(() => {
      setMirrorTop((prev) => !prev);
    }, []);

    const toggleMirrorBottom = useCallback(() => {
      setMirrorBottom((prev) => !prev);
    }, []);

    const handleSeek = useCallback((e) => {
      if (!compositionRef.current || !timelineRef.current) return;
      const rect = timelineRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const duration = compositionRef.current.duration;
      const seekTime = (x / rect.width) * duration;
      compositionRef.current.seekTo(seekTime);
      if (cursorRef.current) {
        cursorRef.current.style.left = `${x}px`;
      }
    }, []);

    return (
      <div className="w-full flex flex-col items-center justify-center mt-16">
        <div className="flex items-center mb-2">
          <label htmlFor="scale-slider" className="mr-2 text-sm">
            Scale:
          </label>
          <input
            id="scale-slider"
            type="range"
            min="0.1"
            max="1"
            step="0.1"
            value={scale}
            onChange={handleScaleChange}
            className="w-32"
          />
          <span className="ml-2 text-sm">{(scale * 100).toFixed(0)}%</span>
        </div>
        {memoizedVideoData.bottomVideo && (
          <div className="flex items-center mb-2">
            <label htmlFor="height-ratio-slider" className="mr-2 text-sm">
              Top Video Height:
            </label>
            <input
              id="height-ratio-slider"
              type="range"
              min="0.1"
              max="0.9"
              step="0.1"
              value={heightRatio}
              onChange={handleHeightRatioChange}
              className="w-32"
            />
            <span className="ml-2 text-sm">
              {(heightRatio * 100).toFixed(0)}%
            </span>
          </div>
        )}
        <div className="flex items-center mb-2">
          <button
            onClick={toggleMirrorTop}
            className={`px-4 py-2 ${
              mirrorTop ? "bg-blue-500" : "bg-gray-500"
            } text-white rounded mr-2`}
          >
            Mirror Top
          </button>
          {memoizedVideoData.bottomVideo && (
            <button
              onClick={toggleMirrorBottom}
              className={`px-4 py-2 ${
                mirrorBottom ? "bg-blue-500" : "bg-gray-500"
              } text-white rounded`}
            >
              Mirror Bottom
            </button>
          )}
        </div>
        <div
          id="player-container"
          style={{
            position: "relative",
            width: `${1080 * scale}px`,
            height: `${1920 * scale}px`,
            backgroundColor: "#f3f4f6",
            overflow: "hidden",
          }}
        >
          <div
            id="player"
            ref={playerRef}
            style={{
              width: "1080px",
              height: "1920px",
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: `translate(-50%, -50%) scale(${scale})`,
            }}
          ></div>
        </div>
        <div
          id="timeline"
          ref={timelineRef}
          style={{
            width: "100%",
            height: "10px",
            backgroundColor: "#e5e7eb",
            position: "relative",
            marginTop: "10px",
            cursor: "pointer",
          }}
          onClick={handleSeek}
        >
          <div
            ref={cursorRef}
            style={{
              width: "10px",
              height: "10px",
              backgroundColor: "#3b82f6",
              borderRadius: "50%",
              position: "absolute",
              top: "0",
              left: "0",
              transform: "translateX(-50%)",
            }}
          ></div>
        </div>
        <div className="mt-4 flex space-x-4">
          <button
            onClick={handleBackward}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            -5s
          </button>
          {isPlaying ? (
            <button
              onClick={handlePause}
              className="px-4 py-2 bg-blue-500 text-white rounded"
            >
              Pause
            </button>
          ) : (
            <button
              onClick={handlePlay}
              className="px-4 py-2 bg-blue-500 text-white rounded"
            >
              Play
            </button>
          )}
          <button
            onClick={handleRepeat}
            className="px-4 py-2 bg-green-500 text-white rounded"
          >
            Repeat
          </button>
          <button
            onClick={handleForward}
            className="px-4 py-2 bg-gray-500 text-white rounded"
          >
            +5s
          </button>
        </div>
      </div>
    );
  }
);

export default CompositionPreview;
