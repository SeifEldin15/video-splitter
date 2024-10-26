import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from './colorUtils';

let colorIndex = 0;

const getScaledOutlineWidth = (style, scaleFactor = 0.75) => {
  return style && style.textOutlineWidth ? style.textOutlineWidth * scaleFactor : 2;
};
console.log("aasadsgvwe", getScaledOutlineWidth);
export const HormoziAlternatingColors = () => {
  const colors = [
    '1628FF',
    'H0007FF2E',  
    '02E7FA', 
    'FFFFFF' 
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
  
  const colors = generateColorSequence(words.length);
  
  let events = []; 

  const outlineWidth = getScaledOutlineWidth(style);

  const outlineColor = style?.textOutlineColor || '&H000000&';

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord; 
    const wordEnd = start + (index + 1) * timePerWord; 

    const colorASS = convertColorToASS(`#${colors[index]}`);
    const whiteASS = convertColorToASS('#FFFFFF'); 

    const coloredText = words.map((w, i) => {
      if (i < index) {
        return `{\\c${whiteASS}\\3c${outlineColor}\\bord${outlineWidth}}${w}`; 
      } else if (i === index) {
        return `{\\c${colorASS}\\3c${outlineColor}\\bord${outlineWidth}\\alpha&HFF&\\t(0,100,\\alpha&H00&)}${w}`; 
      } else {
        return `{\\alpha&HFF&}${w}`; 
      }
    }).join(' ');
    
    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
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

  return words.map((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    let newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\3c${outlineColor}\\bord${outlineWidth}}${word}`;
    
    if (style && style.animation === 'HormoziViralSentence') {
      const orderedColor = HormoziAlternatingColors();
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${orderedColor}&\\3c${outlineColor}\\bord${outlineWidth}}${word}`;
    } else if (style && style.animation === 'quickfox') {
      const yellowColor = 'rgba(248, 231, 28, 1)';
      const yellowColorASS = convertColorToASS(yellowColor);
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${yellowColorASS}\\3c${outlineColor}\\bord${outlineWidth}}${word}`;
    } else if (style && style.animation === 'HormoziViralWord') {
      const randomColor = HormoziAlternatingColors();
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${randomColor}&\\3c${outlineColor}\\bord${outlineWidth}}${word}`;
    } else if (style && style.animation === 'quickfox4') {
      const yellowColor = 'rgba(248, 231, 28, 1)';
      const yellowColorASS = convertColorToASS(yellowColor);
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${yellowColorASS}\\3c${outlineColor}\\bord${outlineWidth}}${word}`;
    } 
    
    else if (style && style.animation === 'Wavycolors') {
      const colors = ['30FF30', 'FFFF00', 'FF0000']; 
      newWord = word.split('').map((char, charIndex) => {
        const colorIndex = Math.floor(charIndex / 3) % colors.length;
        return `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${colors[colorIndex]}&\\3c${outlineColor}\\bord${outlineWidth}}${char}`;
      }).join('');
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
  
  const colors = generateColorSequence(words.length);
  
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

 
export const alternatingBoldThinAnimation = (subtitle, start, end, style) => {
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
  const outlineWidth = getScaledOutlineWidth(style);
  const outlineColor = style?.textOutlineColor || '&H000000&';
  
  let events = []; 

  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; 
    const pairEnd = start + (index + 1) * timePerPair; 

    const coloredText = wordPairs.map((w, i) => {
      if (i === index) {
        // Bold text with larger size
        return `{\\b1\\fscx150\\fscy150\\3c${outlineColor}\\bord${outlineWidth}}${w}`;
      }
      // Normal weight text with normal size
      return `{\\b0\\fscx100\\fscy100\\3c${outlineColor}\\bord${outlineWidth}}${w}`;
    }).join(' ');
    
    events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return events.join('\n'); 
};

// ... existing code ...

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




