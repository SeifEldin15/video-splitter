import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

export const ThinToBold = ({ style, subtitles = [] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const styles = extractStyles(style);
  const textColor = style.color ? style.color : '#FFFFFF';
  
  // Get shadow color and strength from style
  const shadowColor = style.color || textColor;
  const shadowStrength = style.shadowStrength || 1;

  // Updated getGlowStyle function with shadowStrength
  const getGlowStyle = (isActive) => {
    if (!isActive) return 'none';
    
    // Apply shadowStrength to all shadow values
    return `
      0 0 ${10 * shadowStrength}px ${shadowColor},
      0 0 ${20 * shadowStrength}px ${shadowColor},
      0 0 ${30 * shadowStrength}px ${shadowColor},
      0 0 ${40 * shadowStrength}px ${shadowColor}
    `;
  };

  // Get the start time of the first subtitle for continuous animation
  const firstSubtitleStart = subtitles[0]?.start || 0;
  const firstStartFrame = firstSubtitleStart * fps;

  // Add CSS keyframes animation style
  const shakeKeyframes = style.animation2 === 'Shake' ? `
    @keyframes shake2 {
      0% { transform: translate(0, 0); }
      20% { transform: translate(20px, 0); }
      40% { transform: translate(20px, 20px); }
      60% { transform: translate(-20px, 0); }
      80% { transform: translate(-20px, -20px); }
      100% { transform: translate(0, 0); }
    }
  ` : '';

  return (
    <>
      <style>{shakeKeyframes}</style>
      <div 
        className={`p-4 flex flex-col`} 
        style={{
          ...style,
          animation: frame >= firstStartFrame ? 'shake2 5.2s ease-in-out infinite' : 'none'
        }}
      >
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
                    {/* Glow layer with updated blur based on shadowStrength */}
                    <span
                      style={{
                        position: 'absolute',
                        display: 'inline-block',
                        margin: '4px 8px',
                        padding: '25px',
                        color: textColor,
                        fontFamily: isActivePair ? 'Montserrat' : 'Montserrat Thin',
                        transform: isActivePair ? 'scale(1.5)' : 'scale(1)',
                        filter: isActivePair ? `blur(${4 * shadowStrength}px)` : 'blur(0)',
                        opacity: isActivePair ? 0.5 : 0.1,
                        transition: '',
                        textShadow: getGlowStyle(isActivePair),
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
                        WebkitTextStroke: isActivePair ? `${shadowStrength}px rgba(255,255,255,0.2)` : 'none',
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
    </>
  );
}; 