import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

const COLORS = ['#0BF431', '#f4310b', '#FFFF00'];  // For HormoziViralSentence
const COLORS2 = ['#0BF431', '#f4310b', '#FFFF00', 'white'];  // For HormoziViralWord
const COLORSREDGREEN = ['#0BF431', '#f4310b'];  // For GreenToRed component
const QuickfoxCOLORS = ['rgb(255, 143, 236)', 'white'];
const WAVY_COLORS = ['#65FE08', 'yellow', '#0FF9EE', '#1FFFF7', 'red'];


export const HormoziViralSentence = ({ style, subtitles = [], groupColor = 'white' }) => {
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
  
  
  
  export const Girlboss = ({ style, subtitles = [], groupColor = 'white' }) => {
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
                  // Changed to only check if frame is past the start frame
                  const isVisible = frame >= wordStartFrame;
  
                  return (
                    <span
                      key={wordIndex}
                      className=""
                      style={{
                        color: isVisible ? '#FF8FEC' : 'white', // Changed to pink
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
  
  export const Quickfox = ({ style, subtitles = [], groupColor = 'white' }) => {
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
                      color:   'black' ,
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
      green: '#0BF431',
      blue: '#f4310b'  // Changed red to blue to match FFMPEG
    };
    const glowColors = {
      green: '#2BFF51',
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
 

