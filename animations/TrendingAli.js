import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

export const TrendingAli = ({ style, subtitles = [], groupColor = 'white' }) => {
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