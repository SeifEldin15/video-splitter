import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

export const Girlboss = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const styles = extractStyles(style);
  
  // Get shadow color and strength from style
  const shadowColor = style.color || style.textColor;
  const shadowStrength = style.shadowStrength || 1;

  // Updated getGlowStyle function with more transparency
  const getGlowStyle = (isVisible) => {
    if (!isVisible) return 'none';
    
    // Convert color to rgba with lower opacity values
    const toRGBA = (color, opacity) => {
      if (color.startsWith('rgb')) {
        return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
      }
      // Convert hex to rgba
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    };

    return `
      0 0 ${10 * shadowStrength}px ${toRGBA(shadowColor, 0.4)},
      0 0 ${20 * shadowStrength}px ${toRGBA(shadowColor, 0.3)},
      0 0 ${30 * shadowStrength}px ${toRGBA(shadowColor, 0.2)},
      0 0 ${40 * shadowStrength}px ${toRGBA(shadowColor, 0.1)}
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
                    color: isVisible ? style.textColor : 'white',
                    backgroundColor: styles.backgroundColor,
                    WebkitTextStroke: `${styles.outlineWidth} ${styles.outlineColor}`,
                    display: 'inline-block',
                    margin: '0 12px',
                    transition: 'transform 0.3s',
                    textShadow: getGlowStyle(isVisible),
                    filter: isVisible ? `blur(${2 * shadowStrength}px)` : 'none',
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