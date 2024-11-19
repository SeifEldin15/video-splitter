import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { extractStyles } from '../utils/styleUtils';

export const GreenToRedPair = ({ style, subtitles = [], groupColor = 'white' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  // Extract outline and shadow properties
  const outlineWidth = style.textOutlineWidth || '2px';
  const outlineColor = style.textOutlineColor || 'black';
  const textShadow = style.textShadow || '2px 4px 4px rgba(0,0,0,0.7)';

  // Helper Functions
  const getTextOutline = (color = 'black') => {
    return `
      -${outlineWidth}px -${outlineWidth}px 0 ${color},
      ${outlineWidth}px -${outlineWidth}px 0 ${color},
      -${outlineWidth}px ${outlineWidth}px 0 ${color},
      ${outlineWidth}px ${outlineWidth}px 0 ${color},
      ${textShadow}
    `;
  };

  const getInactiveTextShadow = (color = 'black') => {
    return `
      -${outlineWidth}px -${outlineWidth}px 0 ${color},
      ${outlineWidth}px -${outlineWidth}px 0 ${color},
      -${outlineWidth}px ${outlineWidth}px 0 ${color},
      ${outlineWidth}px ${outlineWidth}px 0 ${color},
      ${textShadow}
    `;
  };

  // Get the start time of the first subtitle for continuous animation
  const firstSubtitleStart = subtitles[0]?.start || 0;
  const firstStartFrame = firstSubtitleStart * fps;

  // Shake animation keyframes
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

  // Default colors and color handling
  const defaultColors = {
    first: '#11FF21',
    second: '#f4310b'
  };
  
  const firstColor = style.alternateColors?.[0] || defaultColors.first;
  const secondColor = style.alternateColors?.[1] || defaultColors.second;
  const firstShadowColor = style.alternateColors?.[0] || firstColor;
  const secondShadowColor = style.alternateColors?.[1] || secondColor;

  const getGlowStyle = (isFirstColor) => {
    const intensity = style.shadowStrength || 6.5;
    const shadowColor = isFirstColor ? firstShadowColor : secondShadowColor;
    
    const toRGBA = (color, opacity) => {
      if (color.startsWith('rgb')) {
        return color.replace('rgb', 'rgba').replace(')', `, ${opacity})`);
      }
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    };

    return `
      0 0 ${5 * intensity * 3}px ${toRGBA(shadowColor, 0.2 * intensity)},
      0 0 ${10 * intensity * 3}px ${toRGBA(shadowColor, 0.2 * intensity)},
      0 0 ${15 * intensity * 3}px ${toRGBA(shadowColor, 0.2 * intensity)},
      0 0 ${20 * intensity * 3}px ${toRGBA(shadowColor, 0.2 * intensity)}
    `;
  };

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
                const isFirstColor = pairIndex % 2 === 0;
                
                return (
                  <span
                    key={pairIndex}
                    className="flex flex-col"
                    style={{
                      color: isVisible ? (isFirstColor ? firstColor : secondColor) : 'white',
                      display: 'inline-block',
                      margin: '4px 8px',
                      padding: '25px',
                      fontFamily: style.fontFamily,
                      transform: isVisible ? 'scale(1.3)' : 'scale(1)',
                      textShadow: isVisible 
                        ? `${getTextOutline(outlineColor)}, ${getGlowStyle(isFirstColor)}` 
                        : getInactiveTextShadow(outlineColor),
                      fontWeight: 1000,
                      WebkitFontSmoothing: 'antialiased',
                      MozOsxFontSmoothing: 'grayscale',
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