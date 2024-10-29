import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

const COLORS = ['#11FF21', '#f4310b', '#FFFF00'];  // For HormoziViralSentence
const COLORS2 = ['#11FF21', '#f4310b', '#FFFF00', 'white'];  // For HormoziViralWord
const COLORSREDGREEN = ['#11FF21', '#f4310b'];  // For GreenToRed component
const QuickfoxCOLORS = ['rgb(255, 143, 236)', 'white'];
const WAVY_COLORS = ['#65FE08', 'yellow', '#0FF9EE', '#1FFFF7', 'red'];

// For HormoziViralSentence
const getGlowEffect = (color) => {
  // Convert the color to rgba with different opacity levels
  const getRGBA = (hexColor, opacity) => {
    // If color is already RGB/RGBA format, convert to rgba
    if (hexColor.startsWith('rgb')) {
      return hexColor.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
    }
    // Convert hex to rgba
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  };

  return `
    0 0 5px ${getRGBA(color, 0.8)},
    0 0 10px ${getRGBA(color, 0.6)},
    0 0 20px ${getRGBA(color, 0.4)},
    0 0 30px ${getRGBA(color, 0.2)}
  `;
};

// Add white glow effect function
const getWhiteGlowEffect = () => {
  return `
    0 0 5px rgba(255, 255, 255, 0.4),
    0 0 10px rgba(255, 255, 255, 0.3),
    0 0 20px rgba(255, 255, 255, 0.2),
    0 0 30px rgba(255, 255, 255, 0.1)
  `;
};

// At the top of the file, add a helper function to extract styles
const extractStyles = (style) => {
  return {
    outlineColor: style?.outlineColor || 'black',
    outlineWidth: style?.outlineWidth || '2px',
    textColor: style?.textColor || 'white',
    backgroundColor: style?.backgroundColor || 'transparent',
    // Preserve any other style properties
    ...style
  };
};

export const HormoziViralSentence = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
  
    // Add CSS keyframes animation style with slower timing
    const shakeKeyframes = `
      @keyframes shake {
        0% { transform: translate(0, 0); }
        25% { transform: translate(10px, 0); }
        50% { transform: translate(10px, 5px); }
        75% { transform: translate(-10px, 0); }
        100% { transform: translate(-10px, -5px); }
      }
    `;
  
    return (
      <>
        <style>{shakeKeyframes}</style>
        <div className={`p-4 flex flex-col`} style={style}>
          {subtitles.map((subtitle, index) => {
            const words = subtitle.text.split(' ');
            const subtitleDuration = subtitle.end - subtitle.start;
            const wordsPerSecond = words.length / subtitleDuration;
            const startFrame = subtitle.start * fps;
            const isSubtitleActive = frame >= startFrame;
    
            return (
              <p 
                key={index} 
                className="" 
                style={{ 
                  margin: '5px 0',
                  animation: isSubtitleActive ? 'shake 3.2s ease-in-out infinite' : 'none'
                }}
              >
                {words.map((word, wordIndex) => {
                  const wordStartFrame = startFrame + (wordIndex / wordsPerSecond) * fps;
                  const wordEndFrame = startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                  const isVisible = frame >= wordStartFrame;
                  const isVisibleColor = frame >= wordStartFrame && frame < wordEndFrame;
                  const currentColor = isVisibleColor ? COLORS[wordIndex % COLORS.length] : styles.textColor;
    
                  return (
                    <span
                      key={wordIndex}
                      className=""
                      style={{
                        color: currentColor,
                        backgroundColor: styles.backgroundColor,
                        WebkitTextStroke: `${styles.outlineWidth} ${styles.outlineColor}`,
                        display: 'inline-block',
                        margin: '0 4px',
                        opacity: isVisible ? 1 : 0,
                        transition: 'opacity 0.3s',
                        textShadow: isVisibleColor ? getGlowEffect(currentColor) : getWhiteGlowEffect(),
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
      </>
    );
  };
  
  
  
  export const Girlboss = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
    const colors = style.animationColors || ANIMATION_COLORS.girlboss;
  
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
                const isVisible = frame >= wordStartFrame;

                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      color: isVisible ? styles.textColor : 'white',
                      backgroundColor: styles.backgroundColor,
                      WebkitTextStroke: `${styles.outlineWidth} ${styles.outlineColor}`,
                      display: 'inline-block',
                      margin: '0 4px',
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
    
  
   export const HormoziViralSentence2 = ({ style, subtitles = [], groupColor = 'white' }) => {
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
                const currentColor = COLORS[wordIndex % COLORS.length];
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      display: 'inline-block',
                      margin: '0 4px',
                      color: isVisible ? currentColor : 'white',
                      transition: 'transform 0.3s',
                      textShadow: isVisible ? getGlowEffect(currentColor) : getWhiteGlowEffect(),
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
  
  export const Quickfox = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);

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
                      color: isVisible ? styles.textColor : 'white',
                      display: 'inline-block',
                      margin: '0 4px',
                      // opacity: isVisible ? 1 : 0,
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
  
  
  
  export const Quickfox4 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
          const styles = extractStyles(style);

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
                      color:   styles.textColor ,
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
 
  export const quickfox5 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);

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
                      color:   styles.textColor ,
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
  export const Quickfox3 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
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
                      color: isVisible ? styles.textColor : 'white',
                      backgroundColor: isVisible ? styles.textColor : 'transparent',
                      display: 'inline-block',
                      margin: '0 4px',
                      padding: '25px',
                      margin: '5px',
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

  export const GreenToRedPair = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    // Match FFMPEG colors exactly
    const colors = {
      green: '#11FF21',  // Updated green color
      blue: '#f4310b'  // Changed red to blue to match FFMPEG
    };
    const glowColors = {
      green: '#2BFF51',  // You might want to adjust this glow color to match the new green
      blue: '#f4310b'
    };

    // Updated glow style to match FFMPEG
    const getGlowStyle = (isGreen) => {
      const baseColor = isGreen ? colors.green : colors.blue;
      const glowColor = isGreen ? glowColors.green : glowColors.blue;
      const blurAmount = isGreen ? 8 : 5; // Different blur amounts for each color

      return `
        0 0 ${blurAmount}px ${baseColor},
        0 0 ${blurAmount * 2}px ${glowColor}
      `;
    };
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const wordPairs = subtitle.text.match(/(\S+\s+\S+|\S+)\s*/g) || [];
          const subtitleDuration = subtitle.end - subtitle.start;
          const pairsPerSecond = wordPairs.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <div key={index} className="flex flex-col" style={{ margin: '5px 0' }}>
              {wordPairs.map((pair, pairIndex) => {
                const pairStartFrame = startFrame + (pairIndex / pairsPerSecond) * fps;
                const pairEndFrame = startFrame + ((pairIndex + 1) / pairsPerSecond) * fps;
                const isVisible = frame >= pairStartFrame && frame < pairEndFrame;
                const isGreen = pairIndex % 2 === 0;
                
                return (
                  <span
                    key={pairIndex}
                    className="flex flex-col"
                    style={{
                      color: isVisible ? (isGreen ? colors.green : colors.blue) : 'white',
                      display: 'inline-block',
                      margin: '4px 8px',
                      padding: '25px',
                      transform: isVisible ? 'scale(1.5)' : 'scale(1)',
                      transition: 'all 0.2s',
                      textShadow: isVisible ? getGlowStyle(isGreen) : 'none',
                      WebkitTextStroke: '2px black',
                      fontWeight: 'bold',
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
  export const TrendingAli = ({ style, subtitles = [], groupColor = 'white' }) => {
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
  
  export const HormoziViralWord = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
    const colors = style.animationColors?.colors || ANIMATION_COLORS.hormozi.colors;
  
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
                const currentColor = colors[wordIndex % colors.length];
  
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
                      color: currentColor,
                      transition: 'opacity 0.3s, transform 0.3s',
                      textShadow: isVisible ? getGlowEffect(currentColor) : getWhiteGlowEffect(),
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

  export const HormoziViralSentence4 = ({ style, subtitles = [] }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    // Match FFMPEG colors exactly
    const colorPairs = [
      ['#65FE08', '#F22E19'],  // First pair: Green & Blue
      ['#1DE0FE', '#FFFF00']   // Second pair: Cyan & Yellow
    ];

    const getGlowStyle = (color) => {
      const glowColors = {
        '#65FE08': '#65FE08',
        '#F22E19': '#F22E19',
        '#1DE0FE': '#1DE0FE',
        '#FFFF00': '#FFFF00'
      };

      return `
        0 0 20px ${color},
        0 0 30px ${glowColors[color]}
      `;
    };

    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const wordPairs = [];
          
          // Group words into pairs
          for (let i = 0; i < words.length; i += 2) {
            wordPairs.push(words.slice(i, i + 2).join(' '));
          }

          const subtitleDuration = subtitle.end - subtitle.start;
          const pairsPerSecond = wordPairs.length / (2 * subtitleDuration); // Slowed down
          const startFrame = subtitle.start * fps;

          return (
            <div key={index} className="flex flex-col" style={{ margin: '5px 0' }}>
              {wordPairs.map((pair, pairIndex) => {
                const groupIndex = Math.floor(pairIndex / 2);
                const isFirstInGroup = pairIndex % 2 === 0;
                
                const groupStartFrame = startFrame + (groupIndex / pairsPerSecond) * fps;
                const groupEndFrame = groupStartFrame + (fps / pairsPerSecond);
                
                const isGroupVisible = frame >= groupStartFrame && frame < groupEndFrame;
                const isTransitionPhase = frame >= groupStartFrame + (fps / (pairsPerSecond * 2));
                
                let color = 'white';
                let scale = 1;
                if (isGroupVisible) {
                  if (isFirstInGroup) {
                    color = isTransitionPhase ? 'white' : colorPairs[groupIndex % 2][0];
                    scale = isTransitionPhase ? 1 : 1.5; // Add scale when colored
                  } else {
                    color = isTransitionPhase ? colorPairs[groupIndex % 2][1] : 'white';
                    scale = isTransitionPhase ? 1.5 : 1; // Add scale when colored
                  }
                }

                return (
                  <span
                    key={pairIndex}
                    style={{
                      color: color,
                      display: isGroupVisible ? 'inline-block' : 'none',
                      margin: '4px 8px',
                      padding: '25px',
                      transform: `scale(${scale})`,
                      transition: '',
                      textShadow: color !== 'white' ? getGlowStyle(color) : 'none',
                      WebkitTextStroke: '2px black',
                      fontFamily: 'Montserrat Black',
                      fontWeight: 1000,
                      WebkitTextStroke: '6px rgba(0,0,0,0.5)', // Increased outline thickness
                      textShadow: color !== 'white' ? getGlowStyle(color) : '5px 5px 10px #000000',
                      letterSpacing: '0em',
                      lineHeight: '1em',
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




  export const Wavycolors = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const getGlowStyle = (color) => {
      return `0 0 15px ${color}, 0 0 30px ${color}, 0 0 45px ${color}, 0 0 60px ${color}`;
    };
    return (
      <div className={`p-4 flex flex-col letter-spacing-6 test-font`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame = startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame = startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const wordDuration = wordEndFrame - wordStartFrame;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
                const progress = Math.min(1, (frame - wordStartFrame) / 3);
                const stretchFactor = isVisible ? 1 + 0.5 * (1 - progress) : 1.5;
                // Calculate blur based on stretch factor
                const blurAmount = Math.max(0, (stretchFactor - 1) * 10);
                // Calculate which set of three characters should be colored
                const numSets = Math.ceil(word.length / 3);
                const coloredSetIndex = isVisible
                  ? Math.floor(((frame - wordStartFrame) / wordDuration) * numSets)
                  : 0;
                const color = WAVY_COLORS[wordIndex % WAVY_COLORS.length];
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      display: isVisible ? 'inline-block' : 'none',
                      margin: '0 4px',
                      transform: `scaleY(${stretchFactor})`,
                      transition: 'transform 0.1s',
                      padding: '0 5px',
                      letterSpacing: '1px',
                      filter: `blur(${blurAmount}px)`,
                    }}
                  >
                    {[...Array(numSets)].map((_, setIndex) => {
                      const isColored = setIndex === coloredSetIndex;
                      const chars = word.slice(setIndex * 3, (setIndex + 1) * 3);
                      return (
                        <span
                          key={setIndex}
                          style={{
                            color: isColored ? color : 'white',
                            textShadow: isVisible && isColored
                              ? `2px 4px 4px rgba(0,0,0,0.7), -2px 4px 4px rgba(0,0,0,0.7), ${getGlowStyle(color)}`
                              : '2px 4px 4px rgba(0,0,0,0.7), -2px 4px 4px rgba(0,0,0,0.7)',
                          }}
                        >
                          {chars}
                        </span>
                      );
                    })}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  export const alternatingBoldThinAnimation = ({ style, subtitles = [] }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
    const shadow = styles.textShadow ? styles.textShadow : 'none';
    const thinFont = {
      fontFamily: 'Montserrat Thin',
      fontWeight: 200,
      color: styles.textColor
    };
    const boldFont = {
      fontFamily: 'Montserrat',
      fontWeight: 800,
      color: styles.textColor
    };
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
                const wordStartFrame = startFrame + (wordIndex / wordsPerSecond) * fps;
                const charsPerFrame = fps / (wordsPerSecond * word.length);
                const isInBoldPair = Math.floor(wordIndex / 2) % 2 === 1;
                const fontStyle = isInBoldPair ? boldFont : thinFont;
                return (
                  <span key={wordIndex} style={{ margin: '0 4px' }}>
                    {[...word].map((char, charIndex) => {
                      const charStartFrame = wordStartFrame + (charIndex * charsPerFrame);
                      const isVisible = frame >= charStartFrame;
                      return (
                        <span
                          key={charIndex}
                          style={{
                            ...fontStyle,
                            display: 'inline-block',
                            opacity: isVisible ? 1 : 0,
                            color: styles.textColor,
                            textShadow: shadow,
                            transition: 'opacity 0.3s',
                          }}
                        >
                          {char}
                        </span>
                      );
                    })}
                    {wordIndex < words.length - 1 && ' '}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };

  export const Default = ({ style, subtitles = [] }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();

    return (
      <div className={`p-4 flex  justify-center`} style={style}>
        {subtitles.map((subtitle, index) => {
          const startFrame = subtitle.start * fps;
          const isVisible = frame >= startFrame;

          return (
            <p 
              key={index} 
              style={{
                margin: '5px 0',
                opacity: isVisible ? 1 : 0,
              }}
            >
              {subtitle.text}
            </p>
          );
        })}
      </div>
    );
  };

  export const ThinToBold = ({ style, subtitles = [] }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
    const textColor = styles.textColor ? styles.textColor : '#FFFFFF';
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const wordPairs = [];
          
          // Group words into pairs
          for (let i = 0; i < words.length; i += 2) {
            if (i + 1 < words.length) {
              wordPairs.push(words[i] + ' ' + words[i + 1]);
            } else {
              wordPairs.push(words[i]);
            }
          }

          const subtitleDuration = subtitle.end - subtitle.start;
          const pairsPerSecond = wordPairs.length / subtitleDuration;
          const startFrame = subtitle.start * fps;

          return (
            <div key={index} className="flex flex-col" style={{ margin: '5px 0' }}>
              {wordPairs.map((pair, pairIndex) => {
                const pairStartFrame = startFrame + (pairIndex / pairsPerSecond) * fps;
                const pairEndFrame = startFrame + ((pairIndex + 1) / pairsPerSecond) * fps;
                const isActivePair = frame >= pairStartFrame && frame < pairEndFrame;

                // Create two layers for each pair - glow and text
                return (
                  <div key={pairIndex} style={{ position: 'relative' }}>
                    {/* Glow layer */}
                    <span
                      style={{
                        position: 'absolute',
                        display: 'inline-block',
                        margin: '4px 8px',
                        padding: '25px',
                        color: textColor,
                        fontFamily: isActivePair ? 'Montserrat' : 'Montserrat Thin',
                        transform: isActivePair ? 'scale(1.5)' : 'scale(1)',
                        filter: isActivePair ? 'blur(4px)' : 'blur(0)',
                        opacity: isActivePair ? 0.5 : 0.1,
                        transition: '',
                        textShadow: isActivePair 
                          ? '0 0 10px rgba(255,255,255,0.7), 0 0 20px rgba(255,255,255,0.5)'
                          : 'none',
                      }}
                    >
                      {pair}
                    </span>
                    
                    {/* Main text layer */}
                    <span
                      style={{
                        display: 'inline-block',
                        margin: '4px 8px',
                        padding: '25px',
                        color: textColor,
                        fontFamily: isActivePair ? 'Montserrat' : 'Montserrat Thin',
                        fontWeight: isActivePair ? 800 : 200,
                        transform: isActivePair ? 'scale(1.5)' : 'scale(1)',
                        transition: '',
                        WebkitTextStroke: isActivePair ? '1px rgba(255,255,255,0.2)' : 'none',
                      }}
                    >
                      {pair}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };

