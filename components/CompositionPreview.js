import React, {
  useEffect,
  useRef,
  useCallback,
  useState,
  useMemo,
} from 'react';
import {
  Composition,
  VideoSource,
  VideoClip,
  VideoTrack,
} from '@diffusionstudio/core';
import debounce from 'lodash/debounce';

const CompositionPreview = React.memo(
  ({
    videoData,
    setVideoData,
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
    const topVideoDurationRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [scale, setScale] = useState(0.3);
    const [mirrorTop, setMirrorTop] = useState(videoData?.mirrorTop || false);
    const [mirrorBottom, setMirrorBottom] = useState(
      videoData?.mirrorBottom || false
    );
    const [isCompositionReady, setIsCompositionReady] = useState(false);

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

    const debouncedOnCompositionUpdate = useMemo(
      () => debounce(onCompositionUpdate, 200),
      [onCompositionUpdate]
    );

    const setCompositionDuration = useCallback((composition) => {
      if (topVideoDurationRef.current) {
        composition.duration = topVideoDurationRef.current;
        console.log(
          `Composition duration set to: ${topVideoDurationRef.current}ms`
        );
      }
    }, []);

    const updateComposition = useCallback(async () => {
      console.log('Updating composition...');
      if (!playerRef.current) {
        console.log('Player not ready');
        return;
      }

      let clipCount = 0;

      // Load top video source
      if (memoizedVideoData.topVideo && !videoSourcesRef.current.top) {
        try {
          videoSourcesRef.current.top = await VideoSource.from(
            memoizedVideoData.topVideo.url
          );
          console.log('Top video source loaded');
        } catch (error) {
          console.error('Error loading top video source:', error);
          return;
        }
      }

      if (!videoSourcesRef.current.top) {
        console.log('Top video source not available');
        return;
      }

      // Load bottom video source if available
      if (memoizedVideoData.bottomVideo && !videoSourcesRef.current.bottom) {
        try {
          videoSourcesRef.current.bottom = await VideoSource.from(
            memoizedVideoData.bottomVideo.url
          );
          console.log('Bottom video source loaded');
        } catch (error) {
          console.error('Error loading bottom video source:', error);
          // Continue with top video only
        }
      }

      if (!compositionRef.current) {
        compositionRef.current = new Composition({
          width: 1080,
          height: 1920,
        });
        compositionRef.current.attachPlayer(playerRef.current);
        console.log('New composition created and attached to player');
      } else {
        // Remove all existing video tracks from the composition
        compositionRef.current.removeTracks(VideoTrack);
        console.log('All existing video tracks removed from composition');
      }

      const composition = compositionRef.current;

      // Add top video clip
      const topVideo = new VideoClip(videoSourcesRef.current.top, {
        position: { x: 0, y: 0 },
        height: videoSourcesRef.current.bottom ? 1920 * heightRatio : 1920,
        width: 1080,
        objectFit: 'cover',
      });

      await composition.add(topVideo);
      clipCount++;
      console.log(
        `Top video clip added to composition. Clip count: ${clipCount}`
      );

      // Store the top video duration
      topVideoDurationRef.current = topVideo.duration;

      // Add bottom video clip if available
      if (videoSourcesRef.current.bottom) {
        const bottomVideo = new VideoClip(videoSourcesRef.current.bottom, {
          position: { x: 0, y: 1920 * heightRatio },
          height: 1920 * (1 - heightRatio),
          width: 1080,
          objectFit: 'cover',
          volume: 0,
          //offset: 30 * 5, fps 30, 5 seconds
          scaleX: mirrorBottom ? -1 : 1,
        });

        await composition.add(bottomVideo);
        clipCount++;
        console.log(
          `Bottom video clip added to composition. Clip count: ${clipCount}`
        );
      } else {
        console.log('No bottom video available, using top video only');
      }

      // Set the composition duration to the top video duration
      setCompositionDuration(composition);

      setupTimeline(composition);
      debouncedOnCompositionUpdate(composition);
      console.log(`Composition updated with ${clipCount} tracks`);
      setIsCompositionReady(true);
    }, [
      memoizedVideoData.topVideo,
      memoizedVideoData.bottomVideo,
      memoizedVideoData.zoomTop,
      memoizedVideoData.zoomBottom,
      heightRatio,
      mirrorTop,
      mirrorBottom,
      debouncedOnCompositionUpdate,
      setCompositionDuration,
    ]);

    useEffect(() => {
      updateComposition();
    }, [updateComposition, previewTrigger]);

    useEffect(() => {
      setMirrorTop(videoData?.mirrorTop || false);
      setMirrorBottom(videoData?.mirrorBottom || false);
    }, [videoData]);

    const setupTimeline = useCallback((composition) => {
      if (!timelineRef.current) return;
      const duration = composition.time().duration;
      timelineRef.current.style.width = `${duration * 0.05}px`;
      console.log('Timeline setup complete');
    }, []);

    const handlePlay = useCallback(() => {
      if (!isCompositionReady) {
        console.log('Composition not ready for playback');
        return;
      }
      compositionRef.current?.play();
      setIsPlaying(true);
      console.log('Playback started');
    }, [isCompositionReady]);

    const handlePause = useCallback(() => {
      if (!isCompositionReady) {
        console.log('Composition not ready for pause');
        return;
      }
      compositionRef.current?.pause();
      setIsPlaying(false);
      console.log('Playback paused');
    }, [isCompositionReady]);

    const handleRepeat = useCallback(() => {
      if (!isCompositionReady) {
        console.log('Composition not ready for repeat');
        return;
      }
      compositionRef.current?.seek(0);
      compositionRef.current?.play();
      setIsPlaying(true);

      // Reset the timeline cursor position
      if (cursorRef.current) {
        cursorRef.current.style.left = '0%';
      }

      console.log('Playback repeated');
    }, [isCompositionReady]);

    const seekAndPlay = useCallback(
      (newFrame) => {
        if (!compositionRef.current) return;

        compositionRef.current.seek(newFrame);

        if (isPlaying) {
          compositionRef.current.play();
        }

        const totalFrames = compositionRef.current.durationLimit.frames;
        if (cursorRef.current && totalFrames > 0) {
          const percentage = (newFrame / totalFrames) * 100;
          cursorRef.current.style.left = `${percentage}%`;
        }
      },
      [isPlaying]
    );

    const handleForward = useCallback(() => {
      if (!isCompositionReady || !compositionRef.current) {
        console.log('Composition not ready for forward seek');
        return;
      }
      try {
        const fps = compositionRef.current.fps;
        const currentFrame = compositionRef.current.frame;
        const totalFrames = compositionRef.current.durationLimit.frames;
        const newFrame = Math.min(currentFrame + 5 * fps, totalFrames - 1);

        console.log(`Current frame: ${currentFrame}, FPS: ${fps}`);
        console.log(`Seeking forward to frame: ${newFrame}`);

        seekAndPlay(newFrame);
      } catch (error) {
        console.error('Error during forward seek:', error);
      }
    }, [isCompositionReady, seekAndPlay]);

    const handleBackward = useCallback(() => {
      if (!isCompositionReady || !compositionRef.current) {
        console.log('Composition not ready for backward seek');
        return;
      }
      try {
        const fps = compositionRef.current.fps;
        const currentFrame = compositionRef.current.frame;
        const newFrame = Math.max(currentFrame - 5 * fps, 0);

        console.log(`Current frame: ${currentFrame}, FPS: ${fps}`);
        console.log(`Seeking backward to frame: ${newFrame}`);

        seekAndPlay(newFrame);
      } catch (error) {
        console.error('Error during backward seek:', error);
      }
    }, [isCompositionReady, seekAndPlay]);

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
      const newMirrorTop = !mirrorTop;
      setMirrorTop(newMirrorTop);
      setVideoData((prevData) => ({ ...prevData, mirrorTop: newMirrorTop }));
    }, [mirrorTop, setVideoData]);

    const toggleMirrorBottom = useCallback(() => {
      const newMirrorBottom = !mirrorBottom;
      setMirrorBottom(newMirrorBottom);
      setVideoData((prevData) => ({
        ...prevData,
        mirrorBottom: newMirrorBottom,
      }));
    }, [mirrorBottom, setVideoData]);

    const handleSeek = useCallback(
      (e) => {
        if (
          !isCompositionReady ||
          !compositionRef.current ||
          !timelineRef.current
        ) {
          console.log('Composition not ready for seek');
          return;
        }
        try {
          const rect = timelineRef.current.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const totalFrames = compositionRef.current.durationLimit.frames;
          if (totalFrames > 0) {
            const seekFrame = Math.round((x / rect.width) * totalFrames);
            console.log(`Seeking to frame: ${seekFrame}`);
            seekAndPlay(seekFrame);
          } else {
            console.log('Invalid duration, cannot seek');
          }
        } catch (error) {
          console.error('Error during seek:', error);
        }
      },
      [isCompositionReady, seekAndPlay]
    );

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
              mirrorTop ? 'bg-blue-500' : 'bg-gray-500'
            } text-white rounded mr-2`}
          >
            Mirror Top
          </button>
          <button
            onClick={toggleMirrorBottom}
            className={`px-4 py-2 ${
              mirrorBottom ? 'bg-blue-500' : 'bg-gray-500'
            } text-white rounded`}
          >
            Mirror Bottom
          </button>
        </div>
        <div
          id="player-container"
          style={{
            position: 'relative',
            width: `${1080 * scale}px`,
            height: `${1920 * scale}px`,
            backgroundColor: '#f3f4f6',
            overflow: 'hidden',
          }}
        >
          <div
            id="player"
            ref={playerRef}
            style={{
              width: '1080px',
              height: '1920px',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(-50%, -50%) scale(${scale})`,
            }}
          ></div>
        </div>
        <div
          id="timeline"
          ref={timelineRef}
          style={{
            width: '100%',
            height: '10px',
            backgroundColor: '#e5e7eb',
            position: 'relative',
            marginTop: '10px',
            cursor: 'pointer',
          }}
          onClick={handleSeek}
        >
          <div
            ref={cursorRef}
            style={{
              width: '10px',
              height: '10px',
              backgroundColor: '#3b82f6',
              borderRadius: '50%',
              position: 'absolute',
              top: '0',
              left: '0',
              transform: 'translateX(-50%)',
            }}
          ></div>
        </div>
        <div className="mt-4 flex space-x-4">
          <button
            onClick={handleBackward}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
            disabled={!isCompositionReady}
          >
            -5s
          </button>
          {isPlaying ? (
            <button
              onClick={handlePause}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors duration-200"
              disabled={!isCompositionReady}
            >
              Pause
            </button>
          ) : (
            <button
              onClick={handlePlay}
              className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors duration-200"
              disabled={!isCompositionReady}
            >
              Play
            </button>
          )}
          <button
            onClick={handleRepeat}
            className="px-4 py-2 bg-yellow-500 text-white rounded hover:bg-yellow-600 transition-colors duration-200"
            disabled={!isCompositionReady}
          >
            Repeat
          </button>
          <button
            onClick={handleForward}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors duration-200"
            disabled={!isCompositionReady}
          >
            +5s
          </button>
        </div>
      </div>
    );
  }
);

export default CompositionPreview;
