import React, { useEffect, useRef, useCallback, useState } from "react";
import { Composition, VideoSource, VideoClip } from "@diffusionstudio/core";

const CompositionPreview = ({ videoData, generateState, setGenerateState }) => {
  const playerRef = useRef(null);
  const compositionRef = useRef(null);
  const timelineRef = useRef(null);
  const cursorRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scale, setScale] = useState(0.3); // Add scale state

  const updateComposition = useCallback(async () => {
    if (
      videoData &&
      videoData.videos &&
      videoData.videos.length > 0 &&
      playerRef.current
    ) {
      // Create new composition if it doesn't exist
      if (!compositionRef.current) {
        compositionRef.current = new Composition({
          width: 1080,
          height: 1920,
        });
        compositionRef.current.attachPlayer(playerRef.current);
      } else {
        // Clear existing clips
        compositionRef.current.clear();
      }

      const composition = compositionRef.current;

      // Add top video
      if (videoData.videos[0]) {
        const topSource = await VideoSource.from(videoData.videos[0].url);
        const topVideo = new VideoClip(topSource, {
          position: { x: 0, y: 0 },
          height: 1920 * 0.8,
          width: 1080,
          objectFit: "cover",
        });

        if (videoData.mirrorTop) {
          topVideo.flip("horizontal");
        }

        if (videoData.zoomTop !== 1) {
          topVideo.scale(videoData.zoomTop);
        }

        await composition.add(topVideo);
      }

      // Add bottom video
      if (videoData.selectedBottomVideo) {
        const bottomSource = await VideoSource.from(
          videoData.selectedBottomVideo.url
        );
        const bottomVideo = new VideoClip(bottomSource, {
          //need to pass in some type of position in x,y
          position: { x: 0, y: 1920 * 0.8 },
          height: 1920 * 0.2,
          width: 1080,
          objectFit: "cover",
          volume: 0,
        });

        if (videoData.mirrorBottom) {
          bottomVideo.flip("horizontal");
        }

        if (videoData.zoomBottom !== 1) {
          bottomVideo.scale(videoData.zoomBottom);
        }

        await composition.add(bottomVideo);
      }

      // Update generateState with the current composition
      setGenerateState((prevState) => ({
        ...prevState,
        composition: composition,
      }));

      // Setup timeline
      setupTimeline(composition);
    }
  }, [videoData, setGenerateState]);

  useEffect(() => {
    updateComposition();
  }, [updateComposition]);

  const setupTimeline = (composition) => {
    composition.on("currentframe", (evt) => {
      const pos = evt.detail / composition.duration.frames;
      if (cursorRef.current && timelineRef.current) {
        cursorRef.current.style.left = `${
          timelineRef.current.clientWidth * pos
        }px`;
      }
    });

    if (timelineRef.current) {
      timelineRef.current.addEventListener("click", (evt) => {
        const pos = evt.offsetX / timelineRef.current.clientWidth;
        composition.seek(composition.duration.frames * pos);
      });
    }
  };

  const handlePlay = async () => {
    if (compositionRef.current) {
      await compositionRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePause = async () => {
    if (compositionRef.current) {
      await compositionRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleRepeat = async () => {
    if (compositionRef.current) {
      await compositionRef.current.seek(0);
      await compositionRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleForward = async () => {
    if (compositionRef.current) {
      const currentTime = compositionRef.current.currentTime;
      await compositionRef.current.seek(currentTime + 5);
    }
  };

  const handleBackward = async () => {
    if (compositionRef.current) {
      const currentTime = compositionRef.current.currentTime;
      await compositionRef.current.seek(Math.max(currentTime - 5, 0));
    }
  };

  const handleScaleChange = (event) => {
    setScale(parseFloat(event.target.value));
  };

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

export default CompositionPreview;
