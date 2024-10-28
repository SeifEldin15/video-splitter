import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from './colorUtils';

let colorIndex = 0;

const getScaledOutlineWidth = (style, scaleFactor = 0.75) => {
  return style && style.textOutlineWidth ? style.textOutlineWidth * scaleFactor : 0;
};
console.log("aasadsgvwe", getScaledOutlineWidth);
export const HormoziAlternatingColors = () => {
  const colors = [
    '0BF431', 
    'FFFFFF' , // Green
    '2BFF51',  // Blue
    '1914B3'   // Yellow
  ];

  const color = colors[colorIndex];
  colorIndex = (colorIndex + 1) % colors.length;
  
  return color;
};

export const splitSubtitleIntoWords = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const duration = end - start;
  const timePerWord = duration / words.length;
  
  return words.map((word, index) => ({
    word,
    start: start + index * timePerWord,
    end: start + (index + 1) * timePerWord
  }));
};

export const revealWords = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  let events = [];

  const outlineWidth = getScaledOutlineWidth(style);
  const outlineColor = style?.textOutlineColor || '&H000000&';
  
  const HormoziViralColors = ['0BF431', '2121FF', '1DE0FE', 'FFFF00'];
  const glowColors = {
    '0BF431': '2BFF51',  // Green glow
    '2121FF': '1914B3',  // Blue glow
    '1DE0FE': '1DE0FE',  // Cyan glow
    'FFFF00': 'FFFF00'   // Yellow glow
  };
  const glowAlphas = {
    '0BF431': '&HE5&',
    '2121FF': '&HE0&',
    '1DE0FE': '&HE3&',
    'FFFF00': '&HE5&'
  };
  const glowBlur = {
    '0BF431': 3,
    '2121FF': 3,
    '1DE0FE': 3,
    'FFFF00': 3
  };
  const whiteASS = convertColorToASS('#FFFFFF');
  const whiteGlowColor = 'FFFFFF';
  const whiteGlowAlpha = '&HC0&'; // Adjust this value to control white glow intensity

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;

    if (style && style.animation === 'HormoziViralSentence') {
      const colorIndex = index % HormoziViralColors.length;
      const color = HormoziViralColors[colorIndex];
      const glowColor = glowColors[color];
      
      // Main text layer
      const coloredText = words.map((w, i) => {
        if (i < index) {
          // Previous words: solid white with no blur
          return `{\\c${whiteASS}\\3c&H${whiteGlowColor}&\\bord${outlineWidth}\\blur0\\3a&HC0&}${w}`;
        } else if (i === index) {
          // Active word: solid color with no blur
          return `{\\alpha&HFF&\\t(0,300,\\alpha&H00&)\\c&H${color}&\\3c&H${glowColor}&\\bord${outlineWidth}\\blur0\\3a&HC0&}${w}`;
        } else {
          return `{\\alpha&HFF&}${w}`;
        }
      }).join(' ');
      
      // Glow layer
      const glowText = words.map((w, i) => {
        if (i < index) {
          // Previous words: white glow
          return `{\\c&H${whiteGlowColor}&\\bord${outlineWidth * 2}\\blur3\\alpha&HC0&}${w}`;
        } else if (i === index) {
          // Active word: colored glow
          return `{\\alpha&HFF&\\t(0,300,\\alpha&H00&)\\c&H${glowColor}&\\bord${outlineWidth * 2}\\blur3\\alpha&HC0&}${w}`;
        }
        return `{\\alpha&HFF&}${w}`;
      }).join(' ');
      
      // Add glow layer first (lower layer)
      events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${glowText}`);
      // Add main text layer on top
      events.push(`Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
    }

    // Main text layer
    const coloredText = words.map((w, i) => {
      if (i < index) {
        // Previous words are white with glow - removed alpha setting to ensure full opacity
        return `{\\c${whiteASS}\\3c${outlineColor}\\bord${outlineWidth}\\blur2\\3c&H${whiteGlowColor}&\\3a${whiteGlowAlpha}\\4c&H${whiteGlowColor}&\\4a${whiteGlowAlpha}}${w}`;
      } else if (i === index) {
        if (style && style.animation === 'HormoziViralSentence') {
          const colorIndex = index % HormoziViralColors.length;
          const color = HormoziViralColors[colorIndex];
          // Fade in from transparent to fully opaque
          return `{\\alpha&HFF&\\t(0,300,\\alpha&H00&)\\c&H${color}&\\3c${outlineColor}\\bord${outlineWidth}}${w}`;
        }
        // Fade in from transparent to fully opaque for non-viral style
        return `{\\c${whiteASS}\\3c${outlineColor}\\bord${outlineWidth}\\alpha&HFF&\\t(0,300,\\alpha&H00&)}${w}`;
      } else {
        // Future words remain hidden
        return `{\\c${whiteASS}\\3c${outlineColor}\\bord${outlineWidth}\\alpha&HFF&}${w}`;
      }
    }).join(' ');
    
    events.push(`Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return events.join('\n');
};

export const revealWords2 = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; 
  const timePerWord = totalDuration / words.length; 
  
  let events = []; 

  const outlineWidth = getScaledOutlineWidth(style) *0.5;
  const outlineColor = '&HFFFFFF&'; // Changed to white outline

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord; 
    const wordEnd = start + (index + 1) * timePerWord; 

    const coloredText = words.map((w, i) => {
      if (i < index) {
        // Already revealed words - black with white outline
        return `{\\c&H000000&\\3c${outlineColor}\\bord${outlineWidth}}${w}`; 
      } else if (i === index) {
        // Currently revealing word - fade in with same style
        return `{\\c&H000000&\\3c${outlineColor}\\bord${outlineWidth}\\alpha&HFF&\\t(0,100,\\alpha&H00&)}${w}`; 
      } else {
        // Not yet revealed words
        return `{\\alpha&HFF&}${w}`; 
      }
    }).join(' ');
    
    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return events.join('\n'); 
};


export const displayWords = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  return words.map((_, index) => {
    const sentenceUpToNow = words.slice(0, index + 1).join(' ');
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,{\\alpha&HFF&\\t(0,1,\\alpha&H00&)}${sentenceUpToNow}`;
  }).join('\n');
};

export const revealWordsOneByOne = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  const outlineWidth = getScaledOutlineWidth(style);
  const outlineColor = style?.textOutlineColor || '&H000000&';

  const shadowColor = style?.shadowColor ? convertColorToASS(style.shadowColor) : '&H000000&';
  const shadowBlur = Math.round((style?.shadowBlur || 0) / 2);
  const shadowX = Math.round(style?.shadowOffsetX || 0);
  const shadowY = Math.round(style?.shadowOffsetY || 0);

  // Add HormoziViral colors
  const HormoziViralColors = ['0BF431', '2121FF', '1DE0FE', 'FFFF00'];
  const glowColors = {
    '0BF431': '2BFF51',  // Green glow
    '2121FF': '1914B3',  // Blue glow
    '1DE0FE': '1DE0FE',  // Cyan glow
    'FFFF00': 'FFFF00'   // Yellow glow
  };

  return words.map((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    let newWord = word;
    
    if (style && style.animation === 'HormoziViralWord') {
      const colorIndex = index % HormoziViralColors.length;
      const color = HormoziViralColors[colorIndex];
      const glowColor = glowColors[color];
      
      // Add two layers - one for the glow effect and one for the main text
      const glowLayer = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${glowColor}&\\bord${outlineWidth * 2}\\blur3\\3a&HC0&}${word}`;
      const mainLayer = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${color}&\\3c&H${glowColor}&\\bord${outlineWidth}\\blur0\\shad${shadowBlur}\\xshad${shadowX}\\yshad${shadowY}\\4c${shadowColor}}${word}`;
      
      // Return both layers with different Dialogue numbers (0 for glow, 1 for main text)
      return [
        `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${glowLayer}`,
        `Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${mainLayer}`
      ].join('\n');
    } else {
      // Keep existing effects for other animations
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\3c${outlineColor}\\bord${outlineWidth}\\shad${shadowBlur}\\xshad${shadowX}\\yshad${shadowY}\\4c${shadowColor}}${word}`;
    }
    
    return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${newWord}`;
  }).join('\n');
};

export const generateColorSequence = (wordCount) => {
  const colors = ['FF0000', '00FF00', '0000FF', 'FFFF00']; 
  return Array(wordCount).fill().map((_, i) => colors[i % colors.length]);
};

export const generateYellowColorSequence = (wordCount) => {
  const colors = ['FFFF00', 'FFFF00', 'FFFF00', 'FFFF00']; 
  return Array(wordCount).fill().map((_, i) => colors[i % colors.length]);
};
 
export const alternatingColorsAnimation = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; 
  const timePerWord = totalDuration / words.length; 
  
  // Using the exact same colors from alternatingColorsAnimation3
  const colors = [
    '0BF431',  // Green
    '1DE0FE',  // Blue
    'FFFF00',
    '2BFF51'   // Yellow
  ];
  
  let events = []; 

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord; 
    const wordEnd = start + (index + 1) * timePerWord; 

    const colorASS = convertColorToASS(`#${colors[index % colors.length]}`);
    const whiteASS = convertColorToASS('#FFFFFF'); 

    const coloredText = words.map((w, i) =>
      i === index ? `{\\c${colorASS}}${w}{\\c${whiteASS}}` : w 
    ).join(' '); 
    
    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return events.join('\n'); 
};
 
export const alternatingColorsAnimation2 = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; 
  const timePerWord = totalDuration / words.length; 
  
  const colors = generateYellowColorSequence(words.length);
  
  let events = []; 

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord; 
    const wordEnd = start + (index + 1) * timePerWord; 

    const colorASS = convertColorToASS(`#${colors[index]}`);
    const whiteASS = convertColorToASS('#FFFFFF'); 

    const coloredText = words.map((w, i) =>
      i === index ? `{\\c${colorASS}}${w}{\\c${whiteASS}}` : w 
    ).join(' '); 
    
    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return events.join('\n'); 
};



export const Girlboss = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  const pinkColorASS = convertColorToASS('#F361D8');
  const lightGlowColorASS = 'FF40FF';
  
  // Increased alpha values to make glow more transparent (E0->F0, D0->E0)
  const events = [`Dialogue: 0,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,{\\c${pinkColorASS}\\bord0\\blur3\\3c${lightGlowColorASS}\\4c${lightGlowColorASS}\\4a&HF0&\\3a&HE0&}${subtitle.text}`];
  
  events.push(`Dialogue: 1,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,{\\c&HFFFFFF&\\shad0}${subtitle.text}`);
  
  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    const coloredWords = words.map((w, i) => {
      if (i === index || i < index) {
        return `{\\c${pinkColorASS}\\shad0}${w}`;
      } else {
        return `{\\c&HFFFFFF&\\shad0}${w}`;
      }
    }).join(' ');
    
    events.push(`Dialogue: 2,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredWords}`);
  });
  
  return events.join('\n');
};

 
export const alternatingColorsPairAnimation = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const wordPairs = [];
  
  for (let i = 0; i < words.length; i += 2) {
    if (i + 1 < words.length) {
      wordPairs.push(words[i] + ' ' + words[i + 1]);
    } else {
      wordPairs.push(words[i]); 
    }
  }

  const timePerPair = totalDuration / wordPairs.length;

  const colors = ['0BF431', '2121FF']; 
  const glowColors = {
    '0BF431': '2BFF51', 
    '2121FF': '1914B3' 
  };
  const glowAlphas = {
    '0BF431': '&HF0&', 
    '2121FF': '&HC0&' 
  };
  const glowBlur = {
    '0BF431': 8, 
    '2121FF': 5  
  };
  
  const outlineWidth = getScaledOutlineWidth(style);
  const outlineColor = style?.textOutlineColor || '&H000000&';
  
  let events = []; 

  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; 
    const pairEnd = start + (index + 1) * timePerPair; 

    const activeColor = colors[index % 2];
    const inactiveColor = convertColorToASS('#FFFFFF');

    const coloredText = wordPairs.map((w, i) => {
      if (i === index) {
        return `{\\c&H${activeColor}&\\3c${outlineColor}\\bord${outlineWidth}\\fscx150\\fscy150}${w}`;
      }
      return `{\\c${inactiveColor}\\3c${outlineColor}\\bord${outlineWidth}}${w}`;
    }).join(' ');
    
    events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);

    const glowText = wordPairs.map((w, i) => {
      if (i === index) {
        const glowColor = glowColors[activeColor];
        const glowAlpha = glowAlphas[activeColor];
        const blur = glowBlur[activeColor];
        return `{\\alpha&H00&\\c&H${activeColor}&\\bord0\\blur${blur}\\3c&H${glowColor}&\\3a${glowAlpha}\\4c&H${glowColor}&\\4a${glowAlpha}\\shad2\\fscx150\\fscy150}${w}`;
      }
      return `{\\alpha&HFF&}${w}`;
    }).join(' ');
    
    events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);
  });
  
  return events.join('\n'); 
};

export const alternatingColorsAnimation3 = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const wordGroups = [];
  const outlineWidth = getScaledOutlineWidth(style);
  
  for (let i = 0; i < words.length; i += 4) {
    const group = [];
    if (i < words.length) {
      group.push(words[i] + (words[i + 1] ? ' ' + words[i + 1] : ''));
    }
    if (i + 2 < words.length) {
      group.push(words[i + 2] + (words[i + 3] ? ' ' + words[i + 3] : ''));
    }
    if (group.length > 0) {
      wordGroups.push(group);
    }
  }

  const timePerGroup = totalDuration / wordGroups.length;
  const timePerPair = timePerGroup / 2;

  const colorSets = [
    ['0BF431', '2121FF'],  
    ['1DE0FE', 'FFFF00']   
  ];

  const glowColors = {
    '0BF431': '2BFF51',
    '2121FF': '1914B3',
    '1DE0FE': '1DE0FE', 
    'FFFF00': 'FFFF00'  
  };
  const glowAlphas = {
    '0BF431': '&HA5&',
    '2121FF': '&H60&', 
    '1DE0FE': '&HA3&', 
    'FFFF00': '&HA5&'  
  };

  const glowBlur = {
    '0BF431': 20,   
    '2121FF': 18,  
    '1DE0FE': 19,   
    'FFFF00': 20    
  };

  const glowShadow = {
    '0BF431': 10,   
    '2121FF': 10,    
    '1DE0FE': 10,     
    'FFFF00': 10      
  };
  
  console.log("aasadsgvwe", outlineWidth);
  const outlineColor = style?.textOutlineColor || '&H000000&';

  let events = []; 

  wordGroups.forEach((group, groupIndex) => {
    const groupStart = start + groupIndex * timePerGroup;
    const currentColorSet = colorSets[groupIndex % 2];
    
    group.forEach((pair, pairIndex) => {
      const pairStart = groupStart + (pairIndex * timePerPair);
      const pairEnd = groupStart + ((pairIndex + 1) * timePerPair);
      const activeColor = currentColorSet[pairIndex];
      

      const coloredText = group.map((w, i) => {
        return i === pairIndex 
          ? `{\\alpha&H1A&\\c&H${activeColor}&\\3c${outlineColor}\\bord${outlineWidth}\\fscx150\\fscy150}${w}`
          : `{\\alpha&H1A&\\c${convertColorToASS('#FFFFFF')}\\3c${outlineColor}\\bord${outlineWidth}\\fscx100\\fscy100}${w}`;
      }).join('\\N');
      
      events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);

      const glowText = group.map((w, i) => {
        if (i === pairIndex) {
          const glowColor = glowColors[activeColor];
          const glowAlpha = glowAlphas[activeColor];
          const blur = glowBlur[activeColor];
          const shadow = glowShadow[activeColor];
          return `{\\alpha&HC0&\\c&H${activeColor}&\\bord4\\blur${blur}\\3c&H${glowColor}&\\3a${glowAlpha}\\4c&H${glowColor}&\\4a${glowAlpha}\\fscx150\\fscy150}${w}`;
        }
        return `{\\alpha&HC0&\\c&HFFFFFF&\\bord2\\blur10\\3c&HFFFFFF&\\3a&HB5&\\4c&HFFFFFF&\\4a&HB5&\\fscx100\\fscy100}${w}`;
      }).join('\\N');
      
      events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);
    });
  });
  
  return events.join('\n'); 
};

export const fullDisplayColorsFill3 = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  // Black shadow layer (placed behind) - further reduced border and blur for even subtler effect
  const events = [`Dialogue: 0,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,{\\c&H000000&\\bord2\\blur0.8}${subtitle.text}`];
  
  // Main white text layer
  events.push(`Dialogue: 1,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,{\\c&HFFFFFF&\\bord0}${subtitle.text}`);
  
  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    const coloredWords = words.map((w, i) => {
      if (i === index || i < index) {
        return `{\\c&HFFFFFF&\\bord0}${w}`;
      } else {
        return `{\\c&HFFFFFF&\\bord0}${w}`;
      }
    }).join(' ');
    
    events.push(`Dialogue: 2,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredWords}`);
  });
  
  return events.join('\n');
};
export const alternatingBoldThinAnimation = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  let events = [];
  
  // Convert the yellow color to ASS format
  const yellowColor = convertColorToASS('#FEFD02');
  const yellowGlowColor = convertColorToASS('#FEFD02');
  
  words.forEach((word, wordIndex) => {
    const wordStart = start + wordIndex * timePerWord;
    const timePerChar = timePerWord / word.length;
    const isInBoldPair = Math.floor(wordIndex / 2) % 2 === 1;
    
    [...word].forEach((char, charIndex) => {
      const charStart = wordStart + (charIndex * timePerChar);
      const charEnd = wordStart + ((charIndex + 1) * timePerChar);
      
      const fontStyle = isInBoldPair 
        ? '\\fn@Montserrat' 
        : '\\fn@Montserrat Thin';
      const fadeInDuration = 200;
      
      const glowText = words.map((w, wIndex) => {
        if (wIndex < wordIndex) {
          return `{\\c${yellowColor}${Math.floor(wIndex / 2) % 2 === 1 
            ? `\\fn@Montserrat\\blur4\\bord3\\3c${yellowGlowColor}\\4c${yellowGlowColor}\\3a&HB0&\\4a&HB0&`
            : `\\fn@Montserrat Thin\\blur2\\bord1.5\\3c${yellowGlowColor}\\4c${yellowGlowColor}\\3a&HC5&\\4a&HC5&`}\\shad0}${w}`;
        } else if (wIndex === wordIndex) {
          const currentChars = [...w];
          return currentChars.map((c, cIndex) => {
            if (cIndex < charIndex) {
              return `{\\c${yellowColor}${fontStyle}${isInBoldPair 
                ? `\\blur4\\bord3\\3c${yellowGlowColor}\\4c${yellowGlowColor}\\3a&HB0&\\4a&HB0&`
                : `\\blur2\\bord1.5\\3c${yellowGlowColor}\\4c${yellowGlowColor}\\3a&HC5&\\4a&HC5&`}\\shad0}${c}`;
            } else if (cIndex === charIndex) {
              return `{\\an5\\c${yellowColor}${fontStyle}\\bord0\\blur0\\alpha&HFF&\\t(0,${fadeInDuration},\\alpha&H00&)\\t(${fadeInDuration},${fadeInDuration + 1},${isInBoldPair 
                ? `\\blur4\\bord3\\3c${yellowGlowColor}\\4c${yellowGlowColor}\\3a&HB0&\\4a&HB0&`
                : `\\blur2\\bord1.5\\3c${yellowGlowColor}\\4c${yellowGlowColor}\\3a&HC5&\\4a&HC5&`})}${c}`;
            } else {
              return `{\\alpha&HFF&}${c}`;
            }
          }).join('');
        } else {
          return `{\\alpha&HFF&}${w}`;
        }
      }).join(' ');
      
      events.push(`Dialogue: 0,${formatTime(charStart)},${formatTime(charEnd)},Default,,0,0,0,,${glowText}`);
    });
  });
  
  return events.join('\n');
};



























