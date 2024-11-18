import React, { useState, useEffect, useMemo } from 'react';
import {
  AbsoluteFill,
  Video,
  useVideoConfig,
  useCurrentFrame,
  interpolate,
} from 'remotion';
import { AnimationStyleWrapper } from './getAnimationStyle';
import {
  Girlboss,
  alternatingBoldThinAnimation,
  HormoziViralWord,
  Quickfox,
  Wavycolors,
  HormoziViralSentence,
  Quickfox4,
  TrendingAli,
  HormoziViralSentence2,
  Quickfox3,
  GreenToRedPair,
  quickfox5,
  HormoziViralSentence4,
  Default,
  ThinToBold
} from '../utils/CompositionAnimations';
import EmojiOverlay from '../utils/EmojiOverlay';
import { Lottie } from '@remotion/lottie';
import animationData from '../public/lottie/red_heart.json';
import emojiData from '../utils/ffmpegEmojiData.json';

const COLORS = ['#30FF30', 'red', 'yellow'];
const QuickfoxCOLORS = ['rgb(255, 143, 236)', 'white'];
const COLORSREDGREEN = ['#30FF30', 'red'];

const COLORS2 = ['green', 'red', 'yellow', 'white'];

const getScaledTextShadow = (textShadow, glowIntensity = 1, isFirstColor = true, style = {}) => {
  if (!textShadow) return '';
  
  // Enhanced shadow calculation
  const shadowBlur = style.shadowBlur || 20;
  const offsetX = style.shadowOffsetX || 0;
  const offsetY = style.shadowOffsetY || 0;
  const intensity = glowIntensity || 10;
  
  if (style.animation === 'HormoziViralSentence2' || style.animation === 'HormoziViralWord') {
    const shadowColor = style.alternateShadowColors?.[isFirstColor ? 0 : 1] || style.shadowColor || '#000000';
    return `
      ${offsetX}px ${offsetY}px ${shadowBlur * intensity * 0.2}px ${shadowColor},
      ${offsetX}px ${offsetY}px ${shadowBlur * intensity * 0.4}px ${shadowColor},
      ${offsetX}px ${offsetY}px ${shadowBlur * intensity * 0.6}px ${shadowColor},
      ${offsetX}px ${offsetY}px ${shadowBlur * intensity * 0.8}px ${shadowColor}
    `;
  }
  
  // If textShadow is a string, split it into individual shadow definitions
  const shadows = textShadow.split(',').map(shadow => shadow.trim());
  
  // Scale each shadow based on glowIntensity
  return shadows.map(shadow => {
    // Parse the shadow values
    const parts = shadow.split(' ');
    // Find the pixel values and scale them
    return parts.map(part => {
      if (part.includes('px')) {
        const pixelValue = parseFloat(part);
        return `${pixelValue * glowIntensity}px`;
      }
      return part;
    }).join(' ');
  }).join(', ');
};

// Create position tracking outside component to persist across renders
const emojiPositions = new Map();
let globalPositionCounter = 0;

export const MyComposition2 = ({
  videoData = { videos: [] },
  subtitles = [],
  subtitleStyle,
  speed = 1,
  hasLottie = false,
}) => {
  const [isLottieEnabled, setIsLottieEnabled] = useState(hasLottie);

  useEffect(() => {
    setIsLottieEnabled(hasLottie);
  }, [hasLottie]);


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
    const aspectRatio = videoData.aspectRatio;
    console.log('Aspect ratio:', aspectRatio);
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
      } else {
        // horizontal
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

  const parseEmojiCodes = (text) => {
    const emojiCodeRegex = /\b[0-9A-F]{4,5}\b/g;
    const matches = text.match(emojiCodeRegex);
    let emoji = null;
    if (matches) {
      matches.forEach((code) => {
        console.log(`Emoji code found: ${code}`);
        emoji = String.fromCodePoint(parseInt(code, 16));
      });
    }
    return {
      parsedText: text.replace(emojiCodeRegex, ''),
      emoji: emoji,
    };
  };

  const renderSubtitles = (subtitles) => {
    return subtitles.map((subtitle, index) => {
      const { parsedText, emoji } = parseEmojiCodes(subtitle.text);

      const getScaledTextShadow = (textShadow, glowIntensity = 1, isFirstColor = true, style = {}) => {
        if (!textShadow) return 'none';
        
        // For GreenToRedPair animation, use alternateShadowColors
        if (style.animation === 'GreenToRedPair' && style.alternateShadowColors) {
          const shadowColor = style.alternateShadowColors[isFirstColor ? 0 : 1];
          const intensity = style.glowIntensity || 1;
          return `
            0 0 ${10 * intensity}px ${shadowColor},
            0 0 ${20 * intensity}px ${shadowColor},
            0 0 ${30 * intensity}px ${shadowColor},
            0 0 ${40 * intensity}px ${shadowColor}
          `;
        }

        // For other animations with shadow colors
        if (style.alternateShadowColors && Array.isArray(style.alternateShadowColors)) {
          const shadowColor = style.alternateShadowColors[isFirstColor ? 0 : 1];
          const intensity = style.glowIntensity || 1;
          return `
            0 0 ${10 * intensity}px ${shadowColor},
            0 0 ${20 * intensity}px ${shadowColor},
            0 0 ${30 * intensity}px ${shadowColor},
            0 0 ${40 * intensity}px ${shadowColor}
          `;
        }

        // Default shadow behavior
        return textShadow.replace(/\d+px/g, (match) => {
          const value = parseInt(match);
          return `${value * glowIntensity}px`;
        });
      };

      const textStyle = {
        display: 'inline-block',
        color: subtitleStyle.color || 'white',
        fontSize: `${subtitleStyle.fontSize}px` || '24px',
        fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
        textShadow: getScaledTextShadow(subtitleStyle.textShadow, subtitleStyle.glowIntensity),
        fontWeight: subtitleStyle.bold ? 'bold' : 'normal',
        fontStyle: subtitleStyle.italic ? 'italic' : 'normal',
        textDecoration: [
          subtitleStyle.underline ? 'underline' : '',
          subtitleStyle.strikeOut ? 'line-through' : '',
        ]
          .filter(Boolean)
          .join(' '),
        // Add text outline styles
        ...(subtitleStyle.textOutline === 'outline' && {
          WebkitTextStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
          textStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
        }),
      };

      return (
        <div
          key={index}
          style={{
            position: 'relative',
            display: 'inline-block',
            marginRight: '0.5em',
          }}
        >
          {emoji && (
            <EmojiOverlay emoji={emoji} fontSize={subtitleStyle.fontSize} />
          )}
          {subtitleStyle.animation === 'Wavycolors' ? (
            <span style={textStyle}>{parsedText}</span>
          ) : subtitle.type === 'chunked' || subtitle.type === 'sentence' ? (
            (() => {
              const words = parsedText.split(' ');
              const subtitleDuration = subtitle.end - subtitle.start;
              const wordsPerSecond = words.length / subtitleDuration;
              const startFrame = subtitle.start * fps;

              return words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const isVisible = adjustedFrame >= wordStartFrame;

                return (
                  <span
                    key={`${index}-${wordIndex}`}
                    style={{
                      ...textStyle,
                      marginRight: '0.2em',
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible
                        ? 'translateY(0)'
                        : 'translateY(20px)',
                    }}
                  >
                    {word}
                  </span>
                );
              });
            })()
          ) : null}
        </div>
      );
    });
  };

  const animationComponents = {
    HormoziViralWord,
    quickfox: Quickfox,
    Wavycolors,
    HormoziViralSentence,
    quickfox4: Quickfox4,
    TrendingAli,
    HormoziViralSentence2,
    Quickfox4,
    Girlboss,
    Quickfox3,
    alternatingBoldThinAnimation,
    GreenToRedPair,
    quickfox5,
    HormoziViralSentence4,
    Default,
    ThinToBold
  };

  const ANIMATION_COLORS = {
    girlboss: {
      primary: 'rgb(255, 143, 236)',
      secondary: 'white'
    },
    hormozi: {
      colors: ['#30FF30', 'red', 'yellow']
    },
    redGreen: {
      colors: ['#30FF30', 'red']
    },
    greenToRedPair: {
      colors: ['#11FF21', '#f4310b']
    },
    default: {
      colors: ['green', 'red', 'yellow', 'white']
    }
  };

  // Find matching emojis in current subtitle group
  const findMatchingEmojis = useMemo(() => {
    const currentSubtitle = currentSubGroupObj.group[0]?.text || '';
    const words = currentSubtitle.toLowerCase().split(' ');
    
    // Only find the first matching emoji
    for (const word of words) {
      const matchingEmoji = emojiData.find(emoji => 
        emoji.tags.some(tag => {
          if (word.includes(tag.toLowerCase())) {
            // Only assign position if it's a new emoji
            if (!emojiPositions.has(emoji.file_name)) {
              emojiPositions.set(emoji.file_name, globalPositionCounter % 4);
              globalPositionCounter++;
            }
            return true;
          }
          return false;
        })
      );

      if (matchingEmoji) {
        return [matchingEmoji]; // Return array with single emoji
      }
    }
    
    return []; // Return empty array if no match found
  }, [currentSubGroupObj]);

  // Get position based on emoji's unique position index
  const getLottiePosition = (fileName) => {
    const verticalPos = subtitleStyle.verticalPosition || 10;
    // Increase lottie size for specific animations
    const baseLottieSize = subtitleStyle.fontSize * 1.2;
    const lottieSize = (subtitleStyle.animation === 'GreenToRedPair' || 
                       subtitleStyle.animation === 'HormoziViralSentence4' || 
                       subtitleStyle.animation === 'ThinToBold')
      ? baseLottieSize * 1.3  // 50% larger for these animations
      : baseLottieSize;
    
    // Adjust horizontal offset based on animation type
    const horizontalOffset = (subtitleStyle.animation === 'GreenToRedPair' || 
                            subtitleStyle.animation === 'HormoziViralSentence4' || 
                            subtitleStyle.animation === 'ThinToBold')
      ? 20  // Keep original offset for these animations
      : 15; // Increased offset for other animations
    
    // Calculate font size multiplier
    const fontSizeMultiplier = (subtitleStyle.fontSize || 90) / 110;
    
    // Get aspect ratio from videoData
    const aspectRatio = videoData.aspectRatio || '16:9';
    console.log('Aspect rat22io:', aspectRatio);
    // Scale factors based on aspect ratio
    let scaleFactor;
    switch (aspectRatio) {
      case '9:16':
        scaleFactor = 0.7; // Scale down for vertical videos
        break;
      case '1:1':
        scaleFactor = 1.2; // Scale up for square videos
        break;
      case '16:9':
        scaleFactor = 2.1; // Scale up for horizontal videos
        break;
      default:
        scaleFactor = 1;
    }
    
    // Apply scaling to offsets
    const topVerticalOffset = ((subtitleStyle.animation === 'GreenToRedPair' || subtitleStyle.animation === 'HormoziViralSentence4' || subtitleStyle.animation === 'ThinToBold') 
      ? 32 
      : 16) * fontSizeMultiplier * 0.9 * scaleFactor;
    
    const bottomVerticalOffset = ((subtitleStyle.animation === 'GreenToRedPair' || subtitleStyle.animation === 'HormoziViralSentence4' || subtitleStyle.animation === 'ThinToBold')
      ? 12
      : 12) * fontSizeMultiplier * 0.9 * scaleFactor;
    
    const positionIndex = emojiPositions.get(fileName);
    console.log(`Getting position for ${fileName}: ${positionIndex}`);
    
    // Calculate positions based on index
    switch (positionIndex) {
      case 0: // Top Left
        return {
          position: 'absolute',
          width: `${lottieSize}px`,
          height: `${lottieSize}px`,
          zIndex: 1,
          bottom: `${verticalPos + topVerticalOffset}%`,
          left: `${horizontalOffset}%`,
          transform: 'translate(-50%, 0)',
        };
      case 1: // Top Right
        return {
          position: 'absolute',
          width: `${lottieSize}px`,
          height: `${lottieSize}px`,
          zIndex: 1,
          bottom: `${verticalPos + topVerticalOffset}%`,
          right: `${horizontalOffset}%`,
          transform: 'translate(50%, 0)',
        };
      case 2: // Bottom Left
        return {
          position: 'absolute',
          width: `${lottieSize}px`,
          height: `${lottieSize}px`,
          zIndex: 1,
          bottom: `${verticalPos - bottomVerticalOffset}%`,
          left: `${horizontalOffset}%`,
          transform: 'translate(-50%, 0)',
        };
      case 3: // Bottom Right
        return {
          position: 'absolute',
          width: `${lottieSize}px`,
          height: `${lottieSize}px`,
          zIndex: 1,
          bottom: `${verticalPos - bottomVerticalOffset}%`,
          right: `${horizontalOffset}%`,
          transform: 'translate(50%, 0)',
        };
      default:
        return {
          position: 'absolute',
          width: `${lottieSize}px`,
          height: `${lottieSize}px`,
          zIndex: 1,
          bottom: `${verticalPos}%`,
          left: '50%',
          transform: 'translate(-50%, 0)',
        };
    }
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

      {isLottieEnabled && findMatchingEmojis.map((emoji) => {
        return (
          <div key={emoji.file_name} style={getLottiePosition(emoji.file_name)}>
            <Lottie
              animationData={require(`../public/lottie/${emoji.file_name}`)}
              loop={true}
              style={{
                width: '100%',
                height: '100%',
              }}
            />
          </div>
        );
      })}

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
            fontWeight: subtitleStyle.bold ? 'bold' : 'normal',
            fontStyle: subtitleStyle.italic ? 'italic' : 'normal',
            textDecoration: [
              subtitleStyle.underline ? 'underline' : '',
              subtitleStyle.strikeOut ? 'line-through' : '',
            ]
              .filter(Boolean)
              .join(' '),
            // Add text outline styles
            ...(subtitleStyle.textOutline === 'outline' && {
              WebkitTextStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
              textStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
            }),
          }}
          speed={speed}
        >
          {(() => {
            const AnimationComponent = animationComponents[subtitleStyle.animation];
            if (AnimationComponent) {
              return (
                <>
                  <AnimationComponent
                    style={{
                      ...subtitleStyle,
                      fontSize: `${subtitleStyle.fontSize}px` || '24px',
                      fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
                      textShadow: getScaledTextShadow(
                        subtitleStyle.textShadow, 
                        subtitleStyle.glowIntensity,
                        true,
                        subtitleStyle
                      ),
                      // Make sure these are properly passed through
                      alternateColors: subtitleStyle.alternateColors,
                      alternateShadowColors: subtitleStyle.alternateShadowColors,
                      shadowBlur: subtitleStyle.shadowBlur || 20,
                      shadowOffsetX: subtitleStyle.shadowOffsetX || 0,
                      shadowOffsetY: subtitleStyle.shadowOffsetY || 0,
                      glowIntensity: subtitleStyle.glowIntensity || 10,
                    }}
                    subtitles={currentSubGroupObj.group.map((sub) => ({
                      ...sub,
                      text: parseEmojiCodes(sub.text).parsedText,
                    }))}
                    groupColor={currentSubGroupObj.color}
                  />
                  {currentSubGroupObj.group.map((subtitle, index) => {
                    const { emoji } = parseEmojiCodes(subtitle.text);
                    return (
                      emoji && (
                        <EmojiOverlay
                          key={`emoji-${index}`}
                          emoji={emoji}
                          fontSize={subtitleStyle.fontSize}
                        />
                      )
                    );
                  })}
                </>
              );
            }
            return renderSubtitles(currentSubGroupObj.group);
          })()}
        </AnimationStyleWrapper>
      )}
    </AbsoluteFill>
  );
};
