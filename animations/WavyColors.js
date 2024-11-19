import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

const WAVY_COLORS = ['#65FE08', 'yellow', '#0FF9EE', '#1FFFF7', 'red'];

const getGlowStyle = (color) => {
  return `0 0 15px ${color}, 0 0 30px ${color}, 0 0 45px ${color}, 0 0 60px ${color}`;
};

export const WavyColors = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const styles = extractStyles(style);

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
              const blurAmount = Math.max(0, (stretchFactor - 1) * 10);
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