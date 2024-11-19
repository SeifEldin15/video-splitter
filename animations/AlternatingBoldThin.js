import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

export const AlternatingBoldThin = ({ style, subtitles = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // Get text color and shadow intensity from style
  const textColor = style.textColor || style.color || '#ffffff';
  const shadowIntensity = style.glowIntensity || 1;
  
  // Create shadow using text color
  const shadow = `
    0 0 ${51 * shadowIntensity}px ${textColor},
    0 0 ${10 * shadowIntensity}px ${textColor}
  `;

  const thinFont = {
    fontFamily: 'Montserrat Thin',
    fontWeight: 200,
  };
  
  const boldFont = {
    fontFamily: 'Montserrat',
    fontWeight: 800,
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
                          color: textColor,
                          textShadow: shadow,
                          transition: 'opacity 0.2s',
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

export const alternatingBoldThinAnimation = ({ style, subtitles = [] }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    
    // Get text color and shadow intensity from style
    const textColor = style.textColor || style.color || '#ffffff';
    const shadowIntensity = style.glowIntensity || 1;
    
    // Create shadow using text color
    const shadow = `
      0 0 ${51 * shadowIntensity}px ${textColor},
      0 0 ${10 * shadowIntensity}px ${textColor}
    `;

    const thinFont = {
      fontFamily: 'Montserrat Thin',
      fontWeight: 200,
    };
    
    const boldFont = {
      fontFamily: 'Montserrat',
      fontWeight: 800,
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
                            color: textColor,
                            textShadow: shadow,
                            transition: 'opacity 0.2s',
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
