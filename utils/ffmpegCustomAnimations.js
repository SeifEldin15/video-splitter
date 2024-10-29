import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from './colorUtils';



const getSlideInTags = (marginV, start, end, totalDuration) => {
  // Calculate how many complete cycles can fit in the total duration
  const cycleLength = totalDuration / 3;
  const currentTime = start;
  
  // Determine which phase of the cycle we're in
  const cyclePosition = (currentTime % totalDuration) / cycleLength;
  const cycleIndex = Math.floor(cyclePosition);
  
  // Calculate exact positions based on the cycle progress
  const startX = 670 + (cycleIndex * 10);
  const endX = startX + 10;
  const startY = marginV + (cycleIndex === 2 ? 5 : 0);
  const endY = marginV + (cycleIndex === 1 ? 5 : 0);

  return `\\move(${startX},${startY},${endX},${endY})`;
};

export const combineAnimations = (subtitle, start, end, style, marginV) => {
  // Get base animation
  let baseAnimation;
  switch (style.animation) {
    case 'HormoziViralSentence2':
      baseAnimation = alternatingColorsAnimation({ ...subtitle, text }, start, end);
      break;
    case 'PewDiePie':
      baseAnimation = revealWords3({ ...subtitle, text }, start, end, style);
      break;
    // ... add other animation cases ...
  }

  // If no animation2, return base animation
  if (!style.animation2) return baseAnimation;

  // Handle animation2 combinations
  if (style.animation2 === 'testslidein') {
    const slideInTags = getSlideInTags(marginV, start, end);
    
    // Split the base animation into lines
    const lines = baseAnimation.split('\n');
    
    // Add slide-in movement to each dialogue line
    return lines.map((line, index) => {
      if (!line.startsWith('Dialogue:')) return line;
      
      // Extract timing to determine which slide-in tag to use
      const timingMatch = line.match(/Dialogue: \d+,([^,]+),([^,]+),/);
      if (!timingMatch) return line;
      
      const [_, lineStart, lineEnd] = timingMatch;
      const slideIndex = Math.floor((parseFloat(lineStart) - start) / ((end - start) / 3));
      const slideTag = slideInTags[Math.min(slideIndex, 2)];
      
      // Insert movement tag after existing style tags
      return line.replace(/(\{[^}]*\})?([^,]*$)/, `{${slideTag}}$2`);
    }).join('\n');
  }

  return baseAnimation;
};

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

export const generateColorSequence = (wordCount) => {
  const colors = ['FF0000', '00FF00', '0000FF', 'FFFF00']; 
  return Array(wordCount).fill().map((_, i) => colors[i % colors.length]);
};

export const generateYellowColorSequence = (wordCount) => {
  const colors = ['FFFF00', 'FFFF00', 'FFFF00', 'FFFF00']; 
  return Array(wordCount).fill().map((_, i) => colors[i % colors.length]);
};
 

// Track the continuous movement in pixels with specific pattern
const calculateNextPosition = (currentX, currentY, duration) => {
  // Define the movement pattern
  const pattern = [
    { deltaX: 10, deltaY: 0 },    // Move right 10px
    { deltaX: 10, deltaY: 5 },    // Move right 10px and down 5px
    { deltaX: -10, deltaY: 0 },   // Move left 10px
    { deltaX: -10, deltaY: -5 }   // Move left 10px and up 5px
  ];

  let newX = currentX;
  let newY = currentY;

  // If at start position
  if (currentX === 670 && currentY === 0) {
    newX += pattern[0].deltaX;
  }
  // If after first move
  else if (currentX === 680 && currentY === 0) {
    newX += pattern[1].deltaX;
    newY += pattern[1].deltaY;
  }
  // If after second move
  else if (currentX === 690 && currentY === 5) {
    newX += pattern[2].deltaX;
    newY += pattern[2].deltaY;
  }
  // If after third move
  else if (currentX === 680 && currentY === 5) {
    newX += pattern[3].deltaX;
    newY += pattern[3].deltaY;
  }
  // If at end position, stay there until next cycle
  else if (currentX === 670 && currentY === 0) {
    // Stay at current position
    newX = currentX;
    newY = currentY;
  }
  // If in between positions, move towards next checkpoint
  else {
    newX = 670;
    newY = 0;
  }

  return { x: newX, y: newY };
};

export const alternatingColorsAnimation = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const timePerWord = (end - start) / words.length;
  
  const colors = [
    '0BF431',  // Green
    '1DE0FE',  // Blue
    'FFFF00',
    '2BFF51'   // Yellow
  ];
  
  let events = [];
  // Initialize position from last known position or default starting position
  let currentPosition = lastPosition || { x: 670, y: 0 };

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    const duration = wordEnd - wordStart;

    const colorASS = convertColorToASS(`#${colors[index % colors.length]}`);
    const whiteASS = convertColorToASS('#FFFFFF');

    const coloredText = words.map((w, i) =>
      i === index ? `{\\c${colorASS}}${w}{\\c${whiteASS}}` : w
    ).join(' ');

    if (style?.animation2 === 'testslidein') {
      const marginV = Math.round((720 * (100 - style.verticalPosition)) / 100);
      
      // Calculate end position for this word
      const endPosition = calculateNextPosition(
        currentPosition.x, 
        currentPosition.y,
        duration
      );
      
      // Create movement tag from current to next position
      const moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      
      events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,{${moveTag}}${coloredText}`);
      
      // Update current position for next word
      currentPosition = endPosition;
    } else {
      events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
    }
  });

  return {
    events: events.join('\n'),
    lastPosition: currentPosition
  };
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


 
export const ThinToBold = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const wordPairs = [];
  
  // Group words into pairs
  for (let i = 0; i < words.length; i += 2) {
    if (i + 1 < words.length) {
      wordPairs.push(words[i] + ' ' + words[i + 1]);
    } else {
      wordPairs.push(words[i]); 
    }
  }

  const timePerPair = totalDuration / wordPairs.length;
  const outlineWidth = 0;
  const textColor = convertColorToASS('#FFFFFF');
  
  let events = []; 

  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; 
    const pairEnd = start + (index + 1) * timePerPair; 

    // Main text layer
    const coloredText = wordPairs.map((w, i) => {
      if (i === index) {
        // Active pair: Bold Montserrat with larger scale
        return `{\\c${textColor}\\bord${outlineWidth}\\fn@Montserrat\\fscx150\\fscy150}${w}`;
      }
      // Inactive pairs: Thin Montserrat with normal scale
      return `{\\c${textColor}\\bord${outlineWidth}\\fn@Montserrat Thin}${w}`;
    }).join('\\N');
    
    // Glow layer
    const glowText = wordPairs.map((w, i) => {
      if (i === index) {
        // Active pair: reduced transparency by changing alpha from &HB0& to &H80&
        return `{\\c&HFFFFFF&\\bord1.5\\blur4\\3c&HFFFFFF&\\3a&H85&\\4c&HFFFFFF&\\4a&H85&\\fn@Montserrat\\fscx150\\fscy150}${w}`;
      }
      // Inactive pairs: reduced transparency from &HC5& to &H90&
      return `{\\c&HFFFFFF&\\bord0\\blur0\\3c&HFFFFFF&\\3a&H100&\\4c&HFFFFFF&\\4a&H90&\\fn@Montserrat Thin}${w}`;
    }).join('\\N');
    
    // Add glow layer first (lower layer)
    events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);
    // Add main text layer on top
    events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);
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
export const alternatingColorsAnimation3 = (subtitle, start, end, style, lastPosition = null) => {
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

  // Initialize position from last known position or default starting position
  let currentPosition = lastPosition || { x: 670, y: 0 };
  let events = []; 

  wordGroups.forEach((group, groupIndex) => {
    const groupStart = start + groupIndex * timePerGroup;
    const currentColorSet = colorSets[groupIndex % 2];
    
    group.forEach((pair, pairIndex) => {
      const pairStart = groupStart + (pairIndex * timePerPair);
      const pairEnd = groupStart + ((pairIndex + 1) * timePerPair);
      const activeColor = currentColorSet[pairIndex];
      const duration = pairEnd - pairStart;

      // Calculate movement for this pair
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );

      // Add marginV calculation if style has verticalPosition
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;

      // Create movement tag
      const moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;

      const coloredText = group.map((w, i) => {
        const baseStyle = i === pairIndex 
          ? `\\alpha&H1A&\\c&H${activeColor}&\\3c${outlineColor}\\bord${outlineWidth}\\fscx150\\fscy150`
          : `\\alpha&H1A&\\c${convertColorToASS('#FFFFFF')}\\3c${outlineColor}\\bord${outlineWidth}\\fscx100\\fscy100`;
        return `{${moveTag}${baseStyle}}${w}`;
      }).join('\\N');
      
      events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);

      // Add movement to glow layer as well
      const glowText = group.map((w, i) => {
        if (i === pairIndex) {
          const glowColor = glowColors[activeColor];
          const glowAlpha = glowAlphas[activeColor];
          const blur = glowBlur[activeColor];
          return `{${moveTag}\\alpha&HC0&\\c&H${activeColor}&\\bord4\\blur${blur}\\3c&H${glowColor}&\\3a${glowAlpha}\\4c&H${glowColor}&\\4a${glowAlpha}\\fscx150\\fscy150}${w}`;
        }
        return `{${moveTag}\\alpha&HC0&\\c&HFFFFFF&\\bord2\\blur10\\3c&HFFFFFF&\\3a&HB5&\\4c&HFFFFFF&\\4a&HB5&\\fscx100\\fscy100}${w}`;
      }).join('\\N');
      
      events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);

      // Update current position for next pair
      currentPosition = endPosition;
    });
  });
  
  return {
    events: events.join('\n'),
    lastPosition: currentPosition
  };
};
