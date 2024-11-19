import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { Girlboss } from '../animations/Girlboss';
import { Quickfox, Quickfox3, Quickfox4, Quickfox5 } from '../animations/Quickfox';
import { AlternatingBoldThin, alternatingBoldThinAnimation} from '../animations/AlternatingBoldThin';
import { HormoziViralSentence, HormoziViralWord, HormoziViralSentence4, HormoziViralSentence2 } from '../animations/HormoziViral';
import { TrendingAli } from '../animations/TrendingAli';
import { WavyColors } from '../animations/WavyColors';
import { GreenToRedPair } from '../animations/GreenToRedPair';
import { ThinToBold } from '../animations/ThinToBold';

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

export {
  ThinToBold,
  Quickfox,
  Quickfox3,
  Quickfox4,
  Quickfox5,
  GreenToRedPair,
  Girlboss,
  TrendingAli,
  HormoziViralWord,
  HormoziViralSentence,
  WavyColors,
  AlternatingBoldThin,
  HormoziViralSentence2,
  HormoziViralSentence4,
  alternatingBoldThinAnimation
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

