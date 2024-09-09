import React, { useEffect, useRef, useCallback, useState } from "react";
import { Composition, VideoSource, VideoClip } from "@diffusionstudio/core";

const CompositionPreview = ({ videoData, generateState, setGenerateState }) => {
  const playerRef = useRef(null);
  const compositionRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const updateComposition = useCallback(async () => {
    if (
      videoData &&
      videoData.videos &&
      videoData.videos.length > 0 &&
      playerRef.current
    ) {
      // Create new composition if it doesn't exist
      if (!compositionRef.current) {
        compositionRef.current = new Composition();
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
          position: "top",
          height: `${videoData.splitPercentage}%`,
          width: "100%",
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
          position: "bottom",
          height: `${100 - videoData.splitPercentage}%`,
          width: "100%",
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
    }
  }, [videoData, setGenerateState]);

  useEffect(() => {
    updateComposition();
  }, [updateComposition]);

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

  return (
    <div className="w-full flex flex-col items-center justify-center mt-16">
      <div className="w-full max-w-md aspect-[9/16] bg-gray-100">
        <div ref={playerRef} className="w-full h-full"></div>
      </div>
      <div className="mt-4 flex space-x-4">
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
      </div>
    </div>
  );
};

export default CompositionPreview;
