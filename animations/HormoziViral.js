import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

// Constants
const COLORS = ['#11FF21', '#f4310b', '#FFFF00'];  // For HormoziViralSentence
const COLORS2 = ['#11FF21', '#f4310b', '#FFFF00', 'white'];  // For HormoziViralWord

// Helper Functions
const getGlowEffect = (color) => {
  const getRGBA = (hexColor, opacity) => {
    if (hexColor.startsWith('rgb')) {
      return hexColor.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
    }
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

const getWhiteGlowEffect = () => {
  return `
    0 0 5px rgba(255, 255, 255, 0.4),
    0 0 10px rgba(255, 255, 255, 0.3),
    0 0 20px rgba(255, 255, 255, 0.2),
    0 0 30px rgba(255, 255, 255, 0.1)
  `;
};

// Shake Animation Keyframes
const getShakeKeyframes = () => `
  @keyframes shake2 {
    0% { transform: translate(0, 0); }
    20% { transform: translate(20px, 0); }
    40% { transform: translate(20px, 20px); }
    60% { transform: translate(-20px, 0); }
    80% { transform: translate(-20px, -20px); }
    100% { transform: translate(0, 0); }
  }
`;

export const HormoziViralSentence = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const styles = extractStyles(style);
  
  const firstSubtitleStart = subtitles[0]?.start || 0;
  const firstStartFrame = firstSubtitleStart * fps;

  const colors = style?.alternateColors || COLORS;
  const shadowColors = style?.alternateColors || colors;
  const intensity = style?.shadowStrength || 1;

  const getGlowEffect = (colorIndex) => {
    const shadowColor = shadowColors[colorIndex % shadowColors.length];
    const getRGBA = (color, opacity) => {
      if (color.startsWith('rgb')) {
        return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
      }
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    };

    return `
      0 0 ${5 * intensity}px ${getRGBA(shadowColor, 0.8)},
      0 0 ${10 * intensity}px ${getRGBA(shadowColor, 0.6)},
      0 0 ${20 * intensity}px ${getRGBA(shadowColor, 0.4)},
      0 0 ${30 * intensity}px ${getRGBA(shadowColor, 0.2)}
    `;
  };

  return (
    <>
      <style>{getShakeKeyframes()}</style>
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
                animation: frame >= firstStartFrame ? 'none' : 'none'
              }}
            >
              {words.map((word, wordIndex) => {
                const wordStartFrame = startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame = startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame;
                const isVisibleColor = frame >= wordStartFrame && frame < wordEndFrame;
                const currentColor = isVisibleColor ? colors[wordIndex % colors.length] : styles.textColor;
  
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
                      transition: 'opacity 0.05s',
                      textShadow: isVisibleColor ? getGlowEffect(wordIndex) : getWhiteGlowEffect(),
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

export const HormoziViralWord = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const styles = extractStyles(style);
  const outlineWidth = style?.textOutlineWidth || '2px';
  const outlineColor = style?.textOutlineColor;
  const colors = style?.alternateColors || COLORS2;
  const shadowColors = style?.alternateColors || colors;
  const shadowStrength = style?.shadowStrength || 1;

  const getEnhancedGlow = (colorIndex) => {
    const color = colors[colorIndex % colors.length];
    const shadowColor = shadowColors[colorIndex % shadowColors.length];
    
    const toRGBA = (color, alpha) => {
      if (color.startsWith('rgb')) {
        return color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
      }
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    return `
      0 0 ${10 * shadowStrength}px ${toRGBA(shadowColor, 0.8)},
      0 0 ${20 * shadowStrength}px ${toRGBA(shadowColor, 0.6)},
      0 0 ${30 * shadowStrength}px ${toRGBA(shadowColor, 0.4)},
      0 0 ${40 * shadowStrength}px ${toRGBA(shadowColor, 0.2)}
    `;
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
              const wordEndFrame = startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
              const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
              const currentColor = colors[wordIndex % colors.length];

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    display: isVisible ? 'flex' : 'none',
                    fontFamily: 'Montserrat',
                    fontWeight: 1000,
                    color: currentColor,
                    WebkitTextStroke: `${outlineWidth}px ${outlineColor}`,
                    transition: 'opacity 0.3s, transform 0.3s',
                    textShadow: isVisible ? getEnhancedGlow(wordIndex) : 'none',
                    margin: '0 4px',
                    transform: isVisible ? 'scale(1.2)' : 'scale(1)',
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

    // Extract outline properties from style
    const outlineWidth = style?.textOutlineWidth * 0.5  || '2px';
    const outlineColor = style?.textOutlineColor || 'black';
console.log("outlineWiddsfgth", outlineWidth);
    const firstSubtitleStart = subtitles[0]?.start || 0;
    const firstStartFrame = firstSubtitleStart * fps;
    let shakeKeyframes = '';
    if (style.animation2 === 'Shake') {
    shakeKeyframes = `
      @keyframes shake2 {
        0% { transform: translate(0, 0); }
        20% { transform: translate(20px, 0); }
        40% { transform: translate(20px, 30px); }
        60% { transform: translate(-20px, 0); }
        80% { transform: translate(-20px, -30px); }
        100% { transform: translate(0, 0); }
      }
    `;
}
    const defaultColorPairs = [
      ['#65FE08', '#F22E19'],  // First pair: Green & Red
      ['#1DE0FE', '#FFFF00']   // Second pair: Cyan & Yellow
    ];
    
    const colorPairs = style?.alternateColors ? [
      [style.alternateColors[0], style.alternateColors[1]],
      [style.alternateColors[2], style.alternateColors[3]]
    ] : defaultColorPairs;

    // Get shadow colors from style or default to text colors
    const shadowPairs = style?.alternateColors ? [
      [style.alternateColors[0], style.alternateColors[1]],
      [style.alternateColors[2], style.alternateColors[3]]
    ] : colorPairs;

    const getGlowStyle = (colorIndex, pairIndex) => {
      const color = colorPairs[pairIndex % 2][colorIndex % 2];
      const shadowColor = shadowPairs[pairIndex % 2][colorIndex % 2];
      const intensity = style?.shadowStrength * 0.8 || 1;

      // Helper function to convert hex/rgb to rgba
      const toRGBA = (color, alpha) => {
        if (color.startsWith('rgb')) {
          return color.replace('rgb', 'rgba').replace(')', `, ${alpha})`);
        }
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
      };

      // Increased shadow spread values (30->60, 60->120, 90->180, 120->240)
      return `
        0 0 ${60 * intensity * 0.3 }px ${toRGBA(shadowColor, 0.8 * intensity * 0.1)},
        0 0 ${120 * intensity * 0.3 }px ${toRGBA(shadowColor, 0.8 * intensity * 0.1)},
        0 0 ${180 * intensity * 0.3 }px ${toRGBA(shadowColor, 0.8 * intensity * 0.2)},
        0 0 ${240 * intensity * 0.3 }px ${toRGBA(shadowColor, 0.8 * intensity * 0.2)}
      `;
    };

    // Add text-shadow based outline
    const getTextOutline = (color = 'black') => {
      const width = outlineWidth * 2 || '6px';
      return `
        -${width}px -${width}px 0 ${color},
        ${width}px -${width}px 0 ${color},
        -${width}px ${width}px 0 ${color},
        ${width}px ${width}px 0 ${color}
      `;
    };

    return (
      <>
        <style>{shakeKeyframes}</style>
        <div className={`p-4 flex flex-col`} 
             style={{
               ...style,
               animation: frame >= firstStartFrame ? 'shake2 5s ease-in-out infinite' : 'none'
             }}>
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
                        padding: '25px',
                        transform: `scale(${scale})`,
                        transition: '',
                        textShadow: `${getTextOutline(outlineColor)}, ${color !== 'white' ? getGlowStyle(isFirstInGroup ? 0 : 1, groupIndex) : '5px 5px 10px #000000'}`,
                        fontWeight: 1000,
                        letterSpacing: '8px',
                        WebkitFontSmoothing: 'antialiased',
                        MozOsxFontSmoothing: 'grayscale',
                        fontFamily: style.fontFamily,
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
      </>
    );
  };

  
  export const HormoziViralSentence2 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const styles = extractStyles(style);
    
    // Get the start time of the first subtitle for continuous animation
    const firstSubtitleStart = subtitles[0]?.start || 0;
    const firstStartFrame = firstSubtitleStart * fps;

    // Use style.alternateColors if provided, otherwise fallback to COLORS
    const colors = style?.alternateColors || COLORS;
    // Get shadow colors from style or default to text colors
    const shadowColors = style?.alternateColors || colors;
    // Get shadow strength from style or default to 1
    const intensity = style?.shadowStrength || 1;

    // Updated getGlowEffect to use intensity and shadow colors
    const getGlowEffect = (colorIndex) => {
      const shadowColor = shadowColors[colorIndex % shadowColors.length];
      
      // Convert the color to rgba with different opacity levels
      const getRGBA = (color, opacity) => {
        if (color.startsWith('rgb')) {
          return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
        }
        const r = parseInt(color.slice(1, 3), 16);
        const g = parseInt(color.slice(3, 5), 16);
        const b = parseInt(color.slice(5, 7), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
      };

      return `
        0 0 ${5 * intensity}px ${getRGBA(shadowColor, 0.8)},
        0 0 ${10 * intensity}px ${getRGBA(shadowColor, 0.6)},
        0 0 ${20 * intensity}px ${getRGBA(shadowColor, 0.4)},
        0 0 ${30 * intensity}px ${getRGBA(shadowColor, 0.2)}
      `;
    };

    let shakeKeyframes = '';
    if (style.animation2 === 'Shake') {
    shakeKeyframes = `
      @keyframes shake2 {
        0% { transform: translate(0, 0); }
        20% { transform: translate(20px, 0); }
        40% { transform: translate(20px, 20px); }
        60% { transform: translate(-20px, 0); }
        80% { transform: translate(-20px, -20px); }
        100% { transform: translate(0, 0); }
      }
    `;
}

    return (
      <>
        <style>{shakeKeyframes}</style>
        <div className={`p-4 flex flex-col`} style={style}>
          {subtitles.map((subtitle, index) => {
            const words = subtitle.text.split(' ');
            const subtitleDuration = subtitle.end - subtitle.start;
            const wordsPerSecond = words.length / subtitleDuration;
            const startFrame = subtitle.start * fps;

            return (
              <p 
                key={index} 
                className="" 
                style={{ 
                  margin: '5px 0',
                  animation: frame >= firstStartFrame ? 'shake2 5.2s ease-in-out infinite' : 'none'
                }}
              >
                {words.map((word, wordIndex) => {
                  const wordStartFrame =
                    startFrame + (wordIndex / wordsPerSecond) * fps;
                  const wordEndFrame =
                    startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                  const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
                  const currentColor = colors[wordIndex % colors.length];

                  return (
                    <span
                      key={wordIndex}
                      className=""
                      style={{
                        display: 'inline-block',
                        margin: '0 4px',
                        color: isVisible ? currentColor : 'white',
                        transition: 'transform 0.3s',
                        textShadow: isVisible ? getGlowEffect(wordIndex) : getWhiteGlowEffect(),
                        WebkitTextStroke: `${styles.outlineWidth} ${styles.outlineColor}`,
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
