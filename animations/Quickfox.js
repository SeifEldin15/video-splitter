import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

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
                    color: isVisible ? style.textColor : 'white',
                    WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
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

              return (
                <span
                  key={wordIndex}
                  className=""
                  style={{
                    display: 'inline-block',
                    margin: '0 4px',
                    display: isVisible ? 'flex' : 'none',
                    color: style.textColor,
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

export const Quickfox5 = ({ style, subtitles = [], groupColor = 'white' }) => {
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
                    display: 'inline-block',
                    margin: '0 4px',
                    display: isVisible ? 'flex' : 'none',
                    color: style.textColor,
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