import React, { useState, useEffect } from 'react';
import {
  AbsoluteFill,
  Video,
  useVideoConfig,
  useCurrentFrame,
  interpolate,
} from 'remotion';
import { AnimationStyleWrapper } from './getAnimationStyle';

const COLORS = ['green', 'red', 'yellow'];
const QuickfoxCOLORS = ['rgb(255, 143, 236)', 'white'];
const COLORSREDGREEN = ['green', 'red'];

const COLORS2 = ['green', 'red', 'yellow', 'white'];

const HormoziViralSentence = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame ;
              const isVisibleColor = frame >= wordStartFrame && frame < wordEndFrame;

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    color: isVisibleColor
                    ? COLORS[wordIndex % COLORS.length]
                    : 'white',
                    display: 'inline-block',
                    margin: '0 4px',
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'opacity 0.3s, transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};



const Girlboss = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    color: isVisible ? 'rgb(255, 143, 236)' : 'white',
                    display: 'inline-block',
                    margin: '0 4px',
                    // opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};

const HormoziViralSentence2 = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    display: 'inline-block',
                    margin: '0 4px',
                    color: isVisible
                      ? COLORS[wordIndex % COLORS.length]
                      : 'white',
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};

const Quickfox = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    color: isVisible ? 'yellow' : 'white',
                    display: 'inline-block',
                    margin: '0 4px',
                    // opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};



const Quickfox4 = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
              // console.log("wordsdsdadasdasdsa", isVisible);

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    // Use COLORS array to color each word
                    display: 'inline-block',
                    margin: '0 4px',
                    // color: isVisible ? 'yellow' : 'white',
                    // color: isVisible ? 'white' : COLORS[wordIndex % COLORS.length],
                    // color: isVisible ?   COLORS[wordIndex % COLORS.length] : 'white',
                    display: isVisible ? 'flex' : 'none',
                    color:   'yellow' ,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'opacity 0.3s, transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};const Quickfox3 = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    color: isVisible ? 'black' : 'white',
                    backgroundColor: isVisible ? 'white' : 'transparent',
                    display: 'inline-block',
                    margin: '0 4px',
                    padding: '25px',
                    margin: '5px',
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};
const GreenToRed = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        // Split the text into pairs of words
        const wordPairs = subtitle.text.match(/(\S+\s+\S+|\S+)\s*/g) || [];
        const subtitleDuration = subtitle.end - subtitle.start;
        const pairsPerSecond = wordPairs.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {wordPairs.map((pair, pairIndex) => {
              const pairStartFrame =
                startFrame + (pairIndex / pairsPerSecond) * fps;
              const pairEndFrame =
                startFrame + ((pairIndex + 1) / pairsPerSecond) * fps;
              const isVisible = frame >= pairStartFrame && frame < pairEndFrame;

              return (
                <span
                  key={pairIndex}
                  className=""
                  style={{
                    color: isVisible ? COLORSREDGREEN[pairIndex % COLORSREDGREEN.length] : 'white',
                    backgroundColor: 'transparent',
                    display: 'inline-block',
                    margin: '0 4px',
                    padding: '25px',
                    transform: isVisible ? 'scale(1.1)' : 'scale(1)',
                    transition: 'transform 0.3s',
                  }}
                >
                  {pair}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};
const GreenToRedPair = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Helper function to get text shadow based on color
  const getTextShadow = (color) => {
    const shadowColor = color.toLowerCase().includes('red') ? 'red' : 'green';
    return `0 0 10px ${shadowColor}, 0 0 20px ${shadowColor}, 0 0 30px ${shadowColor}`;
  };

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        // Split the text into pairs of words
        const wordPairs = subtitle.text.match(/(\S+\s+\S+|\S+)\s*/g) || [];
        const subtitleDuration = subtitle.end - subtitle.start;
        const pairsPerSecond = wordPairs.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <div key={index} className="flex flex-col" style={{ margin: '5px 0' }}>
            {wordPairs.map((pair, pairIndex) => {
              const pairStartFrame =
                startFrame + (pairIndex / pairsPerSecond) * fps;
              const pairEndFrame =
                startFrame + ((pairIndex + 1) / pairsPerSecond) * fps;
              const isVisible = frame >= pairStartFrame && frame < pairEndFrame;
              const color = isVisible ? COLORSREDGREEN[pairIndex % COLORSREDGREEN.length] : 'white';

              return (
                <span
                  key={pairIndex}
                  className=""
                  style={{
                    color: color,
                    backgroundColor: 'transparent',
                    display: 'block',
                    margin: '4px 0',
                    padding: '25px',
                    transform: isVisible ? 'scale(1)' : 'scale(1.1)',
                    transition: 'transform 0.3s, text-shadow 0.3s',
                    textShadow: isVisible ? getTextShadow(color) : 'none',
                  }}
                >
                  {pair}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};
const TrendingAli = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame;

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    color: isVisible ? 'black' : 'white',
                    backgroundColor: 'white',
                    display: 'inline-block',
                    marginLeft: '-4px',
                    padding: '25px',
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};

const HormoziViralWord = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <p key={index} className="" style={{ margin: '5px 0' }}>
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const wordEndFrame =
                startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
              // console.log("wordsdsdadasdasdsa", isVisible);

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    // Use COLORS array to color each word
                    display: 'inline-block',
                    margin: '0 4px',
                    // color: isVisible ? 'yellow' : 'white',
                    // color: isVisible ? 'white' : COLORS[wordIndex % COLORS.length],
                    // color: isVisible ?   COLORS[wordIndex % COLORS.length] : 'white',
                    display: isVisible ? 'flex' : 'none',
                    color: COLORS2[wordIndex % COLORS2.length],
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    transition: 'opacity 0.3s, transform 0.3s',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </p>
        );
      })}
    </div>
  );
};
const Wavycolors = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const splitTextIntoChars = (text) => {
    return text.split(' ').map((word, wordIndex) => (
      <span key={`word-${wordIndex}`} style={{ display: 'inline-block', marginRight: '0.25em' }}>
        {word.split('').map((char, charIndex) => (
          <span key={`char-${wordIndex}-${charIndex}`} style={{ display: 'inline-block' }}>
            {char}
          </span>
        ))}
      </span>
    ));
  };



  return (
    <div className={`p-4 flex flex-col`} style={style}>
      {subtitles.map((subtitle, index) => {
        const startFrame = subtitle.start * fps;
        const endFrame = subtitle.end * fps;

        const isVisible = frame >= startFrame && frame < endFrame;
        const isExiting = frame >= endFrame * 0.9;
        const isEntering = frame >= startFrame * 0.1;

        return (
          <p 
            key={index} 
            style={{ margin: '5px 0', display: isVisible ? 'block' : 'none' }}
            className={
              isExiting ? 'animate-wave-mix' : 
              isEntering ? 'animate-wave-mix' : 
              'default-class'
            }
          >
            <span
              className="char-wave"
              style={{
                color: groupColor,
                transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.3s, transform 0.3s',
              }}
            >
              {splitTextIntoChars(subtitle.text)}
            </span>
          </p>
        );
      })}
    </div>
  );
};

export const MyComposition2 = ({
  videoData = { videos: [] },
  subtitles = [],
  subtitleStyle,
  speed = 1,
}) => {
  
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const adjustedFrame = frame * speed;
  const getCyclicValue = (frame, duration) => (frame % duration) / duration;

  const timeInSeconds = adjustedFrame / fps;
  // console.log('Subtitles array:', subtitles);

  const primaryVideo =
    videoData.videos.find((video) => video.isPrimary) || videoData.videos[0];

  const totalFrames = primaryVideo
    ? Math.floor(primaryVideo.duration * 30)
    : 900;

  const shouldLoop = (video) => {
    if (!primaryVideo) return false;
    return video.duration < primaryVideo.duration;
  };

  const renderVideo = (video, index) => {
    if (!video || !video.crop) return null;

    const { crop, width: videoWidth, height: videoHeight, position } = video;

    let compositionWidth, compositionHeight, left, top;

    if (videoData.videoType === 'split') {
      if (videoData.joinType === 'vertical') {
        compositionWidth = width / 2;
        compositionHeight = height;
        left = position === 'right' ? '50%' : 0;
        top = 0;

      // Adjust for 9:16 aspect ratio in vertical split
      if (videoData.aspectRatio === '9:16') {
        const adjustedHeight = (compositionWidth * 16) / 9;
        const yOffset = (compositionHeight - adjustedHeight) / 2;
        compositionHeight = adjustedHeight;
        top = `${yOffset}px`;
      }
    } else { // horizontal
      compositionWidth = width;
      compositionHeight = height / 2;
      left = 0;
      top = position === 'bottom' ? '50%' : 0;
    }
    } else {
      compositionWidth = width;
      compositionHeight = height;
      left = 0;
      top = 0;
    }

    const cropWidth = videoWidth * (crop.width / 100);
    const cropHeight = videoHeight * (crop.height / 100);
    const cropX = videoWidth * (crop.x / 100);
    const cropY = videoHeight * (crop.y / 100);

    const scaleX = compositionWidth / cropWidth;
    const scaleY = compositionHeight / cropHeight;

    const isVertical = cropHeight > cropWidth;
    const scale = isVertical
      ? Math.max(scaleX, scaleY)
      : Math.min(scaleX, scaleY);

    const scaledVideoWidth = videoWidth * scale;
    const scaledVideoHeight = videoHeight * scale;

    const xOffset = (compositionWidth - cropWidth * scale) / 2;
    const yOffset = (compositionHeight - cropHeight * scale) / 2;

    const isPrimary = video.isPrimary;
    const primaryDuration = primaryVideo.duration;
    const loop = !isPrimary && video.duration < primaryDuration;

    return (
      <AbsoluteFill
        key={index}
        style={{
          left,
          top,
          width: compositionWidth,
          height: compositionHeight,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            width: `${scaledVideoWidth}px`,
            height: `${scaledVideoHeight}px`,
            left: `${xOffset - cropX * scale}px`,
            top: `${yOffset - cropY * scale}px`,
          }}
        >
          <Video
            src={video.url}
            style={{
              width: '100%',
              height: '100%',
              objectFit: isVertical ? 'cover' : 'contain',
            }}
            muted={video.muted}
            loop={loop}
            autoPlay
            playsInline
            onLoadedMetadata={(e) => {
              e.target.currentTime = 0;
            }}
          />
        </div>
      </AbsoluteFill>
    );
  };

  const groupedSubtitles = [];
  let currentGroup = [];

  subtitles.forEach((sub) => {
    if (currentGroup.length === 0) {
      currentGroup.push(sub);
    } else {
      if (sub.end !== currentGroup[0].end) {
        groupedSubtitles.push([...currentGroup]);
        currentGroup = [sub];
      } else {
        currentGroup.push(sub);
      }
    }
  });

  if (currentGroup.length > 0) {
    groupedSubtitles.push([...currentGroup]);
  }

  const colorArray =
    subtitleStyle.animation === 'Girlboss' ? QuickfoxCOLORS : COLORS;

  const extendedGroupedSubtitles = groupedSubtitles.map((group, index) => ({
    group,
    color: colorArray[index % colorArray.length],
  }));

  const currentSubGroupObj = extendedGroupedSubtitles.find((groupObj) => {
    const subtitle = groupObj.group[0];
    return timeInSeconds >= subtitle.start && timeInSeconds <= subtitle.end;
  }) || { group: [], color: 'white' };

  const renderSubtitles = (subtitles) => {
    return subtitles.map((subtitle, index) => {
      if (subtitleStyle.animation === 'Wavycolors') {
        // For wavycolors, display the entire subtitle text without splitting
        return (
          <span
            key={index}
            style={{
              display: 'inline-block',
              color: subtitleStyle.color || 'white',
              fontSize: `${subtitleStyle.fontSize}px` || '24px',
              fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
              textShadow: subtitleStyle.textShadow || 'none',
            }}
          >
            {subtitle.text}
          </span>
        );
      } else if (subtitle.type === 'chunked' || subtitle.type === 'sentence') {
        // Existing code for other animation types
        const words = subtitle.text.split(' ');
        const subtitleDuration = subtitle.end - subtitle.start;
        const wordsPerSecond = words.length / subtitleDuration;
        const startFrame = subtitle.start * fps;

        return (
          <span
            key={index}
            style={{ display: 'inline-block', marginRight: '0.5em' }}
          >
            {words.map((word, wordIndex) => {
              const wordStartFrame =
                startFrame + (wordIndex / wordsPerSecond) * fps;
              const isVisible = adjustedFrame >= wordStartFrame;

              return (
                <span
                  key={`${index}-${wordIndex}`}
                  style={{
                    display: 'inline-block',
                    marginRight: '0.2em',
                    color: subtitleStyle.color || 'white',
                    fontSize: `${subtitleStyle.fontSize}px` || '24px',
                    fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                    textShadow: subtitleStyle.textShadow  || 'none',
                    opacity: isVisible ? 1 : 0,
                    transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                  }}
                >
                  {word}
                </span>
              );
            })}
          </span>
        );
      }
    });
  };

  return (
    <AbsoluteFill>
      <svg width="0" height="0">
        <defs>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((size) => (
            <filter key={size} id={`pixelate-${size}`}>
              <feFlood x="4" y="4" height="2" width="2" />
              <feComposite width={size} height={size} />
              <feTile result="a" />
              <feComposite in="SourceGraphic" in2="a" operator="in" />
              <feMorphology operator="dilate" radius={size / 2} />
            </filter>
          ))}
        </defs>
      </svg>

      {videoData.videos.map(renderVideo)}
      {currentSubGroupObj.group.length > 0 && (
        <AnimationStyleWrapper
          animation={subtitleStyle.animation}
          subtitleStyle={{
            position: 'absolute',
            bottom: `${subtitleStyle.verticalPosition}%`,
            left: 0,
            right: 0,
            textAlign: subtitleStyle.textAlign || 'center',
            padding: '10px',
            ...subtitleStyle,
          }}
          speed={speed}
        >
          {subtitleStyle.animation === 'HormoziViralWord' ? (
            <HormoziViralWord
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
            />
          ) : subtitleStyle.animation === 'quickfox' ? (
            <Quickfox
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          ) 
          : subtitleStyle.animation === 'Wavycolors' ? (
            <Wavycolors
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          )
          : subtitleStyle.animation === 'HormoziViralSentence' ? (
            <HormoziViralSentence
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          ) : subtitleStyle.animation === 'quickfox4' ? (
            <Quickfox4
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          ) 
          : subtitleStyle.animation === 'TrendingAli' ? (
            <TrendingAli
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          ) 
          
          : subtitleStyle.animation === 'HormoziViralSentence2' ? (
            <HormoziViralSentence2
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          )
          : subtitleStyle.animation === 'Quickfox4' ? (
            <Quickfox4
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          )
          : subtitleStyle.animation === 'Girlboss' ? (
            <Girlboss
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          ) :  subtitleStyle.animation === 'Quickfox3' ? (
            <Quickfox3
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          )
          
          :  subtitleStyle.animation === 'GreenToRedPair' ? (
            <GreenToRedPair
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          )
               
          :  subtitleStyle.animation === 'GreenToRed' ? (
            <GreenToRed
              style={{
                fontSize: `${subtitleStyle.fontSize}px` || '24px',
                fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                textShadow: subtitleStyle.textShadow || 'none',
              }}
              subtitles={currentSubGroupObj.group}
              groupColor={currentSubGroupObj.color}
            />
          )
          :
           (
            renderSubtitles(currentSubGroupObj.group)
          )}
        </AnimationStyleWrapper>
      )}
    </AbsoluteFill>
  );
};
