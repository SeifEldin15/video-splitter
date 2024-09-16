import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
  useMemo,
} from "react";
import { Composition, VideoSource, VideoClip } from "@diffusionstudio/core";

const CompositionPreview = ({
  videoData,
  generateState,
  onCompositionUpdate,
  heightRatio,
  onHeightRatioChange,
}) => {
  console.log("CompositionPreview rendered with props:", {
    videoData,
    generateState,
    heightRatio,
  });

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

  useEffect(() => {
    console.log("memoizedVideoData updated:", memoizedVideoData);
  }, [memoizedVideoData]);

  const videoSourcesRef = useRef({
    top: null,
    bottom: null,
  });

  const loadVideoSources = useCallback(async () => {
    console.log("loadVideoSources called");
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
    console.log("Video sources loaded:", videoSourcesRef.current);
    updateComposition();
  }, [memoizedVideoData]);

  const updateComposition = useCallback(async () => {
    console.log("updateComposition called");
    if (!playerRef.current || !videoSourcesRef.current.top) {
      console.log("Player or top video source not ready, skipping update");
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
      height: 1920,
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
    console.log("Top video added to composition");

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
      console.log("Bottom video added to composition");
    } else {
      // Adjust top video height if no bottom video
      topVideo.height = 1920;
    }

    onCompositionUpdate(composition, mirrorTop, mirrorBottom);

    setupTimeline(composition);
    console.log("Composition updated");
  }, [
    memoizedVideoData.zoomTop,
    memoizedVideoData.zoomBottom,
    onCompositionUpdate,
    heightRatio,
    mirrorTop,
    mirrorBottom,
  ]);

  useEffect(() => {
    loadVideoSources();
  }, [loadVideoSources]);

  useEffect(() => {
    console.log("videoData changed, updating mirror states");
    setMirrorTop(videoData?.mirrorTop || false);
    setMirrorBottom(videoData?.mirrorBottom || false);
    updateComposition();
  }, [videoData, updateComposition]);

  const setupTimeline = useCallback((composition) => {
    console.log("setupTimeline called");
    const handleCurrentFrame = (evt) => {
      const pos = evt.detail / composition.duration.frames;
      if (cursorRef.current && timelineRef.current) {
        cursorRef.current.style.left = `${
          timelineRef.current.clientWidth * pos
        }px`;
      }
    };

    composition.on("currentframe", handleCurrentFrame);

    if (timelineRef.current) {
      const handleTimelineClick = (evt) => {
        const pos = evt.offsetX / timelineRef.current.clientWidth;
        composition.seek(composition.duration.frames * pos);
      };

      timelineRef.current.addEventListener("click", handleTimelineClick);

      return () => {
        timelineRef.current.removeEventListener("click", handleTimelineClick);
        composition.off("currentframe", handleCurrentFrame);
      };
    }
  }, []);

  const handlePlay = useCallback(async () => {
    console.log("handlePlay called");
    if (compositionRef.current) {
      await compositionRef.current.play();
      setIsPlaying(true);
    }
  }, []);

  const handlePause = useCallback(async () => {
    console.log("handlePause called");
    if (compositionRef.current) {
      await compositionRef.current.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleRepeat = useCallback(async () => {
    console.log("handleRepeat called");
    if (compositionRef.current) {
      await compositionRef.current.seek(0);
      await compositionRef.current.play();
      setIsPlaying(true);
    }
  }, []);

  const handleForward = useCallback(async () => {
    console.log("handleForward called");
    if (compositionRef.current) {
      const currentTime = compositionRef.current.currentTime;
      await compositionRef.current.seek(currentTime + 5);
    }
  }, []);

  const handleBackward = useCallback(async () => {
    console.log("handleBackward called");
    if (compositionRef.current) {
      const currentTime = compositionRef.current.currentTime;
      await compositionRef.current.seek(Math.max(currentTime - 5, 0));
    }
  }, []);

  const handleScaleChange = useCallback((event) => {
    console.log("handleScaleChange called");
    setScale(parseFloat(event.target.value));
  }, []);

  const handleHeightRatioChange = useCallback(
    (event) => {
      console.log("handleHeightRatioChange called");
      const newRatio = parseFloat(event.target.value);
      onHeightRatioChange(newRatio);
      updateComposition();
    },
    [onHeightRatioChange, updateComposition]
  );

  const toggleMirrorTop = useCallback(() => {
    console.log("toggleMirrorTop called");
    setMirrorTop((prev) => !prev);
    updateComposition();
  }, [updateComposition]);

  const toggleMirrorBottom = useCallback(() => {
    console.log("toggleMirrorBottom called");
    setMirrorBottom((prev) => !prev);
    updateComposition();
  }, [updateComposition]);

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
};

export default React.memo(CompositionPreview);
