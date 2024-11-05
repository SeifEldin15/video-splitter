import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from './colorUtils';




let colorIndex = 0;

const getScaledOutlineWidth = (style, scaleFactor = 0.75) => {
  return style && style.textOutlineWidth ? style.textOutlineWidth * scaleFactor : 0;
};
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
  
  // Get shadow properties from style
  const shadowStrength = style.shadowStrength
    ? style.shadowStrength   // Reduced multiplier for higher values
    : 3; // Reduced multiplier for lower values

  // Calculate alpha values based on shadowStrength
  const shadowAlpha = Math.round(150 - (shadowStrength * 20));
  const blurAlpha = Math.round(120 - (shadowStrength * 20));
  
  // Use style.alternateColors if provided, otherwise use default colors
  const defaultColors = ['0BF431', '2121FF', '1DE0FE', 'FFFF00'];
  
  const HormoziViralColors = style?.alternateColors 
    ? style.alternateColors.map(color => convertColorToASS(color).replace('&H', '').replace('&', ''))
    : defaultColors;

  // Use alternateShadowColors if provided, otherwise use the same colors for glow
  const glowColors = style?.alternateShadowColors
    ? Object.fromEntries(
        style.alternateColors.map((color, index) => [
          convertColorToASS(color).replace('&H', '').replace('&', ''),
          convertColorToASS(style.alternateShadowColors[index]).replace('&H', '').replace('&', '')
        ])
      )
    : Object.fromEntries(
        HormoziViralColors.map(color => [color, color])
      );

  const whiteASS = convertColorToASS('#FFFFFF');
  const whiteGlowColor = style?.shadowColor 
    ? convertColorToASS(style.shadowColor).replace('&H', '').replace('&', '')
    : 'FFFFFF';
  
  let events = [];
  let currentPosition = lastPosition || { x: 670, y: 0 };

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    const duration = wordEnd - wordStart;

    const colorIndex = index % HormoziViralColors.length;
    const color = HormoziViralColors[colorIndex];
    const glowColor = glowColors[color];
    const borderWidth = 0.1 * shadowStrength;
    const blurAmount = 2 * shadowStrength;

    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }

    // Main text layer
    const coloredText = words.map((w, i) => {
      if (i === index) {
        // Active word: colored text
        return `{${moveTag}\\c&H${color}&\\bord0\\shad0}${w}`;
      } else if (i < index) {
        // Words that were previously active: white with no effects
        return `{\\c${whiteASS}\\bord0\\shad0}${w}`;
      } else {
        // Words not yet active: white with no effects
        return `{\\c${whiteASS}\\bord0\\shad0}${w}`;
      }
    }).join(' ');

    // Additional glow layer for active word only
    const glowText = words.map((w, i) => {
      if (i === index) {
        return `{${moveTag}\\c&H${glowColor}&\\bord${borderWidth}\\blur${blurAmount}\\3c&H${glowColor}&\\3a&H${shadowAlpha.toString(16)}&\\4c&H${glowColor}&\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-1}}${w}`;
      }
      return `{\\alpha&HFF&}${w}`; // Hide non-active words in glow layer
    }).join(' ');

    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${glowText}`);
    events.push(`Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
  });

  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n');
};

export const alternatingColorsAnimation2 = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; 
  const timePerWord = totalDuration / words.length; 
  
  const yellowColor = style?.color ? convertColorToASS(style.color) : convertColorToASS('#FFFF00');
  const whiteASS = convertColorToASS('#FFFFFF');
  
  let events = []; 

  // Initialize position from last known position or default starting position
  let currentPosition = lastPosition || { x: 670, y: 0 };

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    // Only calculate movement if animation2 is Shake
    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const duration = wordEnd - wordStart;
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }

    const coloredText = words.map((w, i) => {
      if (i === index) {
        return `{${moveTag}\\c&H${yellowColor}&}${w}`;
      } else {
        return `{\\c${whiteASS}}${w}`;
      }
    }).join(' '); 
    
    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n'); 
};


export const alternatingColorsPairAnimation = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const wordGroups = [];
  const outlineWidth = getScaledOutlineWidth(style) * 1;
  console.log("aasadsgvwe", outlineWidth);
  
  // Calculate shadow intensity based on shadowStrength
  const shadowStrength = style?.shadowStrength  
    ? style.shadowStrength * 1   
    : 1; 
  
  // Increased transparency by adjusting base values
  // Changed from 180/160 to 200/190 (higher numbers = more transparent)
  const shadowAlpha = Math.round(140 - (shadowStrength * 0.5 )); 
  const blurAlpha = Math.round(120 - (shadowStrength * 0.5 ));   

  // Group words into pairs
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

  // Use style.alternateColors if provided, otherwise use default color sets
  const defaultColorSets = [
    ['0BF431', '2121FF'],  // First set: Green & Blue
    ['1DE0FE', 'FFFF00']   // Second set: Cyan & Yellow
  ];
  
  const colorSets = style?.alternateColors ? [
    [convertColorToASS(style.alternateColors[0]), convertColorToASS(style.alternateColors[1])],
    [convertColorToASS(style.alternateColors[0]), convertColorToASS(style.alternateColors[1])]
  ].map(set => set.map(color => color.replace('&H', '').replace('&', ''))) : defaultColorSets;

  // Get shadow colors from style
  const shadowColorSets = style?.alternateShadowColors ? [
    [convertColorToASS(style.alternateShadowColors[0]), convertColorToASS(style.alternateShadowColors[1])],
    [convertColorToASS(style.alternateShadowColors[0]), convertColorToASS(style.alternateShadowColors[1])]
  ].map(set => set.map(color => color.replace('&H', '').replace('&', ''))) : colorSets; // fallback to text colors if no shadow colors

  const glowColors = {
    // Default glow colors
    '0BF431': '2BFF51',
    '2121FF': '1914B3',
    '1DE0FE': '1DE0FE',
    'FFFF00': 'FFFF00',
    // Add dynamic glow colors based on style.alternateColors
    ...(style?.alternateColors && {
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', ''),
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', ''),
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', ''),
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')
    })
  };

  // Rest of the existing configuration
  const glowAlphas = {
    '0BF431': '&HA5&',
    '2121FF': '&H60&',
    '1DE0FE': '&HA3&',
    'FFFF00': '&HA5&',
    // Add dynamic glow alphas for custom colors
    ...(style?.alternateColors && {
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: '&HA5&',
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: '&H60&',
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: '&HA3&',
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: '&HA5&'
    })
  };

  const glowBlur = {
    '0BF431': 20,
    '2121FF': 18,
    '1DE0FE': 19,
    'FFFF00': 20,
    // Add dynamic blur values for custom colors
    ...(style?.alternateColors && {
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: 20,
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: 18,
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: 19,
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: 20
    })
  };

  const glowShadow = {
    '0BF431': 10,   
    '2121FF': 10,    
    '1DE0FE': 10,     
    'FFFF00': 10      
  };
  
  const outlineColor = style?.textOutlineColor * 2 || '&H000000&';

  // Initialize position from last known position or default starting position
  let currentPosition = lastPosition || { x: 670, y: 0 };
  let events = []; 

  wordGroups.forEach((group, groupIndex) => {
    const groupStart = start + groupIndex * timePerGroup;
    const currentColorSet = colorSets[groupIndex % 2];
    const currentShadowSet = shadowColorSets[groupIndex % 2];
    
    group.forEach((pair, pairIndex) => {
      const pairStart = groupStart + (pairIndex * timePerPair);
      const pairEnd = groupStart + ((pairIndex + 1) * timePerPair);
      const activeColor = currentColorSet[pairIndex];
      const duration = pairEnd - pairStart;

      // Calculate movement if animation2 is Shake
      let moveTag = '';
      if (style?.animation2 === 'Shake') {
        const endPosition = calculateNextPosition(
          currentPosition.x,
          currentPosition.y,
          duration
        );
        const marginV = style?.verticalPosition 
          ? Math.round((720 * (100 - style.verticalPosition)) / 100)
          : 0;
        moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
        currentPosition = endPosition;
      }

      const coloredText = group.map((w, i) => {
        const baseStyle = i === pairIndex 
          ? `\\c&H${currentColorSet[pairIndex]}&\\3c${outlineColor}\\bord${outlineWidth}\\fscx150\\fscy150`
          : `\\c${convertColorToASS('#FFFFFF')}\\3c${outlineColor}\\bord${outlineWidth}\\fscx100\\fscy100`;
        return `{${moveTag}${baseStyle}}${w}`;
      }).join('\\N');
      

      const glowText = group.map((w, i) => {
        if (i === pairIndex) {
          const activeShadowColor = currentShadowSet[pairIndex];
          return `{${moveTag}\\alpha&HE0&\\c&H${activeShadowColor}&\\bord3\\blur${10 * shadowStrength}\\3c&H${activeShadowColor}&\\3a&H${shadowAlpha.toString(16)}&\\4c&H${activeShadowColor}&\\4a&H${blurAlpha.toString(16)}&\\fscx150\\fscy150}${w}`;
        }
        return `{${moveTag}\\alpha&HE0&\\c&HFFFFFF&\\bord-1\\blur${0 * shadowStrength}\\3c&HFFFFFF&\\3a&H${shadowAlpha.toString(16)}&\\4c&HFFFFFF&\\4a&H${blurAlpha.toString(16)}&\\fscx100\\fscy100}${w}`;
      }).join('\\N');
      events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);
      events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);

    });
  });
  
  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n');
};


export const Girlboss = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  const textColor = style.color ? convertColorToASS(style.color) : convertColorToASS('#F361D8');
  const lightGlowColorASS = convertColorToASS(style.shadowColor) || convertColorToASS('#F361D8');
  
  // Calculate shadow/glow intensity based on shadowStrength
  const shadowStrength = style.shadowStrength > 1 ? style.shadowStrength + 0.2 : 1;
  const shadowAlpha = Math.round(133 - (shadowStrength * 24)); // 133 -> 85 as strength goes 0->2
  const blurAlpha = Math.round(96 - (shadowStrength * 28));    // 96 -> 40 as strength goes 0->2
  
  // Base glow layer with adjusted intensity
  const events = [`Dialogue: 0,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,{\\c${lightGlowColorASS}\\bord${0.1 * shadowStrength}\\blur${4 * shadowStrength}\\3c${lightGlowColorASS}\\4c${lightGlowColorASS}\\4a&H${blurAlpha.toString(16)}&\\3a&H${shadowAlpha.toString(16)}&}${subtitle.text}`];
  
  // Base text layer
  events.push(`Dialogue: 1,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,{\\c&HFFFFFF&\\shad0}${subtitle.text}`);
  
  let currentPosition = lastPosition || { x: 670, y: 0 };

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    const coloredWords = words.map((w, i) => {
      if (i === index || i < index) {
        return `{\\c${textColor}\\shad0}${w}`;
      } else {
        return `{\\c&HFFFFFF&\\shad0}${w}`;
      }
    }).join(' ');
    
    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const duration = wordEnd - wordStart;
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }

    const finalColoredWords = moveTag
      ? words.map((w, i) => {
          if (i === index || i < index) {
            return `{${moveTag}\\c${textColor}\\shad0}${w}`;
          } else {
            return `{\\c&HFFFFFF&\\shad0}${w}`;
          }
        }).join(' ')
      : coloredWords;

    events.push(`Dialogue: 2,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${finalColoredWords}`);
  });
  
  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n'); 
};

 
export const ThinToBold = (subtitle, start, end, style, lastPosition = null) => {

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
  const outlineWidth = 0;
  const textColor = convertColorToASS(style.color) || convertColorToASS('#FFFFFF') ;

  const shadowStrength = style.shadowStrength ? style.shadowStrength + 0.2 : style.shadowStrength;

  const textShadowColor = style.shadowColor? convertColorToASS(style.shadowColor) : convertColorToASS('#FFFFFF');
  console.log('textShadowColor', textShadowColor);
  let currentPosition = lastPosition || { x: 670, y: 0 };
  let events = []; 

  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; 
    const pairEnd = start + (index + 1) * timePerPair; 

    // Add movement tag calculation for Shake animation
    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const duration = pairEnd - pairStart;
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }

    // Update coloredText to include moveTag
    const coloredText = wordPairs.map((w, i) => {
      if (i === index) {
        return `{${moveTag}\\c${textColor}\\bord${outlineWidth}\\fn@Montserrat\\fscx120\\fscy120}${w}`;
      }
      return `{\\c${textColor}\\bord${outlineWidth}\\fn@Montserrat Thin}${w}`;
    }).join('\\N');
    
    // Update glowText to include moveTag
    const glowText = wordPairs.map((w, i) => {
      if (i === index) {
        // Calculate alpha values based on shadowStrength (0-2)
        const shadowAlpha = Math.round(133 - (shadowStrength * 24)); // 133 -> 85 as strength goes 0->2
        const blurAlpha = Math.round(96 - (shadowStrength * 28));    // 96 -> 40 as strength goes 0->2
        console.log('borderAlpha', blurAlpha, 'shadowAlpha', shadowAlpha, 'shadowStrength', shadowStrength);
        
        return `{${moveTag}\\c${textShadowColor}\\bord${0.1 * shadowStrength}\\blur${4 * shadowStrength}\\3c${textShadowColor}\\3a&H${shadowAlpha.toString(16)}&\\4c${textShadowColor}\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-1}\\fn@Montserrat\\fscx120\\fscy120}${w}`;
      }
      // Inactive words - remove all shadow/glow effects
      return `{\\c${textShadowColor}\\bord0\\blur0\\shad0\\fn@Montserrat Thin}${w}`;
    }).join('\\N');
    
    // Add glow layer first (lower layer)
    events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);
    // Then add glow layer on top
    events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);

// ... existing code ...
  });
  
  // Return with lastPosition if Shake animation is enabled
  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n');
};


export const alternatingBoldThinAnimation = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  const yellowColor = style?.color ? convertColorToASS(style.color) : convertColorToASS('#FEFD02');

  let events = [];
  
  // Convert the yellow color to ASS format
  const yellowGlowColor = style?.shadowColor ? convertColorToASS(style.shadowColor) : convertColorToASS('#FEFf22');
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


export const alternatingColorsAnimation3 = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const wordGroups = [];
  const outlineWidth = getScaledOutlineWidth(style) * 0.7;
  console.log("aasadsgvwe", outlineWidth);
  
  // Calculate shadow intensity based on shadowStrength
  const shadowStrength = style?.shadowStrength  
    ? style.shadowStrength * 1   
    : 1; 
  
  // Increased transparency by adjusting base values
  // Changed from 180/160 to 200/190 (higher numbers = more transparent)
  const shadowAlpha = Math.round(140 - (shadowStrength * 0.5 )); 
  const blurAlpha = Math.round(120 - (shadowStrength * 0.5 ));   

  // Group words into pairs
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

  // Use style.alternateColors if provided, otherwise use default color sets
  const defaultColorSets = [
    ['0BF431', '2121FF'],  // First set: Green & Blue
    ['1DE0FE', 'FFFF00']   // Second set: Cyan & Yellow
  ];
  
  const colorSets = style?.alternateColors ? [
    [convertColorToASS(style.alternateColors[0]), convertColorToASS(style.alternateColors[1])],
    [convertColorToASS(style.alternateColors[2]), convertColorToASS(style.alternateColors[3])]
  ].map(set => set.map(color => color.replace('&H', '').replace('&', ''))) : defaultColorSets;

  // Get shadow colors from style
  const shadowColorSets = style?.alternateShadowColors ? [
    [convertColorToASS(style.alternateShadowColors[0]), convertColorToASS(style.alternateShadowColors[1])],
    [convertColorToASS(style.alternateShadowColors[2]), convertColorToASS(style.alternateShadowColors[3])]
  ].map(set => set.map(color => color.replace('&H', '').replace('&', ''))) : colorSets; // fallback to text colors if no shadow colors

  const glowColors = {
    // Default glow colors
    '0BF431': '2BFF51',
    '2121FF': '1914B3',
    '1DE0FE': '1DE0FE',
    'FFFF00': 'FFFF00',
    // Add dynamic glow colors based on style.alternateColors
    ...(style?.alternateColors && {
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', ''),
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', ''),
      [convertColorToASS(style.alternateColors[2]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[2]).replace('&H', '').replace('&', ''),
      [convertColorToASS(style.alternateColors[3]).replace('&H', '').replace('&', '')]: convertColorToASS(style.alternateColors[3]).replace('&H', '').replace('&', '')
    })
  };

  // Rest of the existing configuration
  const glowAlphas = {
    '0BF431': '&HA5&',
    '2121FF': '&H60&',
    '1DE0FE': '&HA3&',
    'FFFF00': '&HA5&',
    // Add dynamic glow alphas for custom colors
    ...(style?.alternateColors && {
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: '&HA5&',
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: '&H60&',
      [convertColorToASS(style.alternateColors[2]).replace('&H', '').replace('&', '')]: '&HA3&',
      [convertColorToASS(style.alternateColors[3]).replace('&H', '').replace('&', '')]: '&HA5&'
    })
  };

  const glowBlur = {
    '0BF431': 20,
    '2121FF': 18,
    '1DE0FE': 19,
    'FFFF00': 20,
    // Add dynamic blur values for custom colors
    ...(style?.alternateColors && {
      [convertColorToASS(style.alternateColors[0]).replace('&H', '').replace('&', '')]: 20,
      [convertColorToASS(style.alternateColors[1]).replace('&H', '').replace('&', '')]: 18,
      [convertColorToASS(style.alternateColors[2]).replace('&H', '').replace('&', '')]: 19,
      [convertColorToASS(style.alternateColors[3]).replace('&H', '').replace('&', '')]: 20
    })
  };

  const glowShadow = {
    '0BF431': 10,   
    '2121FF': 10,    
    '1DE0FE': 10,     
    'FFFF00': 10      
  };
  
  const outlineColor = style?.textOutlineColor * 2 || '&H000000&';

  // Initialize position from last known position or default starting position
  let currentPosition = lastPosition || { x: 670, y: 0 };
  let events = []; 

  wordGroups.forEach((group, groupIndex) => {
    const groupStart = start + groupIndex * timePerGroup;
    const currentColorSet = colorSets[groupIndex % 2];
    const currentShadowSet = shadowColorSets[groupIndex % 2];
    
    group.forEach((pair, pairIndex) => {
      const pairStart = groupStart + (pairIndex * timePerPair);
      const pairEnd = groupStart + ((pairIndex + 1) * timePerPair);
      const activeColor = currentColorSet[pairIndex];
      const duration = pairEnd - pairStart;

      // Calculate movement if animation2 is Shake
      let moveTag = '';
      if (style?.animation2 === 'Shake') {
        const endPosition = calculateNextPosition(
          currentPosition.x,
          currentPosition.y,
          duration
        );
        const marginV = style?.verticalPosition 
          ? Math.round((720 * (100 - style.verticalPosition)) / 100)
          : 0;
        moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
        currentPosition = endPosition;
      }

      const coloredText = group.map((w, i) => {
        const baseStyle = i === pairIndex 
          ? `\\c&H${currentColorSet[pairIndex]}&\\3c${outlineColor}\\bord${outlineWidth}\\fscx150\\fscy150`
          : `\\c${convertColorToASS('#FFFFFF')}\\3c${outlineColor}\\bord${outlineWidth}\\fscx100\\fscy100`;
        return `{${moveTag}${baseStyle}}${w}`;
      }).join('\\N');
      

      const glowText = group.map((w, i) => {
        if (i === pairIndex) {
          const activeShadowColor = currentShadowSet[pairIndex];
          return `{${moveTag}\\alpha&HE0&\\c&H${activeShadowColor}&\\bord3\\blur${10 * shadowStrength}\\3c&H${activeShadowColor}&\\3a&H${shadowAlpha.toString(16)}&\\4c&H${activeShadowColor}&\\4a&H${blurAlpha.toString(16)}&\\fscx150\\fscy150}${w}`;
        }
        return `{${moveTag}\\alpha&HE0&\\c&HFFFFFF&\\bord-1\\blur${0 * shadowStrength}\\3c&HFFFFFF&\\3a&H${shadowAlpha.toString(16)}&\\4c&HFFFFFF&\\4a&H${blurAlpha.toString(16)}&\\fscx100\\fscy100}${w}`;
      }).join('\\N');
      events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);
      events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);

    });
  });
  
  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n');
};




export const revealWords3 = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; 
  const timePerWord = totalDuration / words.length; 
  let events = []; 

  const outlineWidth = getScaledOutlineWidth(style);
  const outlineColor = style?.textOutlineColor || '&H000000&';
  // Get text color from style, default to white if not provided
  const textColor = style?.color ? convertColorToASS(style.color) : convertColorToASS('#FFFFFF');
  // Initialize position
  let currentPosition = { x: 670, y: 0 };

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;

    // Only calculate movement if animation2 is Shake
    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const duration = wordEnd - wordStart;
      const endPosition = calculateNextPosition(
        currentPosition.x, 
        currentPosition.y, 
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }

    const coloredText = words.map((w, i) => {
      if (i < index) {
        // Already revealed words
        return `{\\c${textColor}\\3c${outlineColor}\\bord${outlineWidth}}${w}`; 
      } else if (i === index) {
        // Currently revealing word with movement
        return `{${moveTag}\\c${textColor}\\3c${outlineColor}\\bord${outlineWidth}}${w}`; 
      } else {
        // Not yet revealed words
        return `{\\c${textColor}\\3c${outlineColor}\\bord${outlineWidth}\\alpha&HFF&}${w}`; 
      }
    }).join(' ');

    events.push(`Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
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



export const revealWords = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  let events = [];

  // Get shadow properties from style
  const shadowStrength = style.shadowStrength > 1 
    ? style.shadowStrength * 0.8  // Reduced multiplier from +0.2 to *0.8
    : style.shadowStrength * 0.5; // Added reduction for lower values

  // Use style.alternateColors and alternateShadowColors if provided, otherwise use defaults
  const defaultColors = ['0BF431', '2121FF', '1DE0FE', 'FFFF00'];
  const defaultShadowColors = ['2BFF51', '1914B3', '1DE0FE', 'FFFF00'];
  
  const textColors = style?.alternateColors 
    ? style.alternateColors.map(color => convertColorToASS(color).replace('&H', '').replace('&', ''))
    : defaultColors;

  const shadowColors = style?.alternateShadowColors 
    ? style.alternateShadowColors.map(color => convertColorToASS(color).replace('&H', '').replace('&', ''))
    : style?.alternateColors 
      ? style.alternateColors.map(color => convertColorToASS(color).replace('&H', '').replace('&', ''))
      : defaultShadowColors;

  const whiteASS = convertColorToASS('#FFFFFF');
  const whiteGlowColor = 'FFFFFF';
  let currentPosition = lastPosition || { x: 670, y: 0 };

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;

    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const duration = wordEnd - wordStart;
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }

    if (style && style.animation === 'HormoziViralSentence') {
      const colorIndex = index % textColors.length;
      const activeColor = textColors[colorIndex];
      const activeShadowColor = shadowColors[colorIndex];
      
      // Calculate alpha values based on shadowStrength
      const shadowAlpha = Math.round(150 - (shadowStrength * 20)); // Modified from 133/24
      const blurAlpha = Math.round(120 - (shadowStrength * 20));   // Modified from 96/28
      
      // Main text layer - transitions back to white
      const coloredText = words.map((w, i) => {
        if (i < index) {
          return `{\\c${whiteASS}\\bord0}${w}`;
        } else if (i === index) {
          return `{${moveTag}\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${activeColor}&\\bord0}${w}`;
        } else {
          return `{\\alpha&HFF&}${w}`;
        }
      }).join(' ');
      
      // Shadow layer - also transitions back to white glow
      const shadowText = words.map((w, i) => {
        if (i < index) {
          return `{\\c&H${whiteGlowColor}&\\bord${0.05 * shadowStrength}\\blur${1.5 * shadowStrength}\\3c&H${whiteGlowColor}&\\3a&H${shadowAlpha.toString(16)}&\\4c&H${whiteGlowColor}&\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-0.5}}${w}`;
        } else if (i === index) {
          return `{${moveTag}\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${activeShadowColor}&\\bord${0.05 * shadowStrength}\\blur${1.5 * shadowStrength}\\3c&H${activeShadowColor}&\\3a&H${shadowAlpha.toString(16)}&\\4c&H${activeShadowColor}&\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-0.5}}${w}`;
        }
        return `{\\alpha&HFF&}${w}`;
      }).join(' ');
      
      events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${shadowText}`);
      events.push(`Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`);
    } else {
      // Reduce non-viral text effects
      const shadowAlpha = Math.round(150 - (shadowStrength * 20)); // Modified from 133/24
      const blurAlpha = Math.round(120 - (shadowStrength * 20));   // Modified from 96/28
      
      const defaultShadowColor = style?.shadowColor ? convertColorToASS(style.shadowColor) : '&H000000&';
      
      const nonViralColoredText = words.map((w, i) => {
        if (i < index) {
          return `{\\c${whiteASS}\\bord0}${w}`;
        } else if (i === index) {
          return `{${moveTag}\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${whiteASS}\\bord0}${w}`;
        } else {
          return `{\\c${whiteASS}\\bord0\\alpha&HFF&}${w}`;
        }
      }).join(' ');

      const nonViralShadowText = words.map((w, i) => {
        if (i < index) {
          return `{\\c${defaultShadowColor}\\bord${0.05 * shadowStrength}\\blur${2 * shadowStrength}\\3c${defaultShadowColor}\\3a&H${shadowAlpha.toString(16)}&\\4c${defaultShadowColor}\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-0.5}}${w}`;
        } else if (i === index) {
          return `{${moveTag}\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${defaultShadowColor}\\bord${0.05 * shadowStrength}\\blur${2 * shadowStrength}\\3c${defaultShadowColor}\\3a&H${shadowAlpha.toString(16)}&\\4c${defaultShadowColor}\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-0.5}}${w}`;
        } else {
          return `{\\alpha&HFF&}${w}`;
        }
      }).join(' ');
      
      events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${nonViralShadowText}`);
      events.push(`Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${nonViralColoredText}`);
    }
  });
  
  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n');
};


export const revealWordsOneByOne2 = (subtitle, start, end, style, lastPosition = null) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  const outlineWidth = getScaledOutlineWidth(style) * 0.5;
  const outlineColor = style?.textOutlineColor ? convertColorToASS(style.textOutlineColor) : convertColorToASS('#000000');
  const textColor = style?.color ? convertColorToASS(style.color) : convertColorToASS('#FFFFFF');

  const shadowColor = style?.shadowColor ? convertColorToASS(style.shadowColor) : '&H000000&';
  const shadowBlur = Math.round((style?.shadowBlur || 0) / 2);
  const shadowX = Math.round(style?.shadowOffsetX || 0);
  const shadowY = Math.round(style?.shadowOffsetY || 0);

  // Initialize position from last known position or default starting position
  let currentPosition = lastPosition || { x: 670, y: 0 };
  let events = [];

  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    // Only calculate movement if animation2 is Shake
    let moveTag = '';
    if (style?.animation2 === 'Shake') {
      const duration = wordEnd - wordStart;
      const endPosition = calculateNextPosition(
        currentPosition.x,
        currentPosition.y,
        duration
      );
      const marginV = style?.verticalPosition 
        ? Math.round((720 * (100 - style.verticalPosition)) / 100)
        : 0;
      moveTag = `\\move(${Math.round(currentPosition.x)},${Math.round(currentPosition.y + marginV)},${Math.round(endPosition.x)},${Math.round(endPosition.y + marginV)})`;
      currentPosition = endPosition;
    }
    
    const formattedWord = `{${moveTag}\\c${textColor}\\3c${outlineColor}\\bord${outlineWidth}\\shad${shadowBlur}\\xshad${shadowX}\\yshad${shadowY}\\4c${shadowColor}}${word}`;
    
    events.push(`Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${formattedWord}`);
  });

  return style?.animation2 === 'Shake' ? {
    events: events.join('\n'),
    lastPosition: currentPosition
  } : events.join('\n');
};
export const revealWordsOneByOne = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  // Get shadow properties from style
  const shadowStrength = style.shadowStrength
    ? style.shadowStrength 
    : 1;

  // Calculate alpha values based on shadowStrength
  const shadowAlpha = Math.round(150 - (shadowStrength * 20));
  const blurAlpha = Math.round(120 - (shadowStrength * 20));
  
  const outlineColor = style?.textOutlineColor ? convertColorToASS(style.textOutlineColor) : '&H000000&';
  
  const textColors = style?.alternateColors?.map(color => convertColorToASS(color).replace('&H', '').replace('&', ''));
  const shadowColors = style?.alternateShadowColors?.map(color => convertColorToASS(color).replace('&H', '').replace('&', ''));

  return words.map((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    const createWordWithGlow = (textColor, shadowColor) => {
      // Calculate border width based on shadow strength
      const borderWidth = getScaledOutlineWidth(style);;
      
      // Shadow/glow layer
      const glowLayer = `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,{\\alpha&HFF&\\t(0,10,\\alpha&H00&)\\c&H${shadowColor}&\\bord${borderWidth}\\blur${3 * shadowStrength}\\3c&H${shadowColor}&\\3a&H${shadowAlpha.toString(16)}&\\4c&H${shadowColor}&\\4a&H${blurAlpha.toString(16)}&\\xshad0\\yshad${-0.5}}${word}`;
      
      // Main text layer
      const textLayer = `Dialogue: 1,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,{\\alpha&HFF&\\t(0,10,\\alpha&H00&)\\c&H${textColor}&\\bord${borderWidth}}${word}`;
      
      return `${glowLayer}\n${textLayer}`;
    };

    const textColor = style?.color ? convertColorToASS(style.color).replace('&H', '').replace('&', '') : 'FFFFFF';
    const shadowColor = style?.shadowColor ? convertColorToASS(style.shadowColor).replace('&H', '').replace('&', '') : textColor;

    if (style?.animation === 'HormoziViralSentence' && textColors && shadowColors) {
      const colorIndex = index % textColors.length;
      return createWordWithGlow(textColors[colorIndex], shadowColors[colorIndex]);
    } else if (style?.animation === 'quickfox') {
      const yellowColor = convertColorToASS('rgba(248, 231, 28, 1)').replace('&H', '').replace('&', '');
      return createWordWithGlow(yellowColor, yellowColor);
    } else if (style?.animation === 'HormoziViralWord' && textColors && shadowColors) {
      const colorIndex = index % textColors.length;
      return createWordWithGlow(textColors[colorIndex], shadowColors[colorIndex]);
    }

    return createWordWithGlow(textColor, shadowColor);
  }).join('\n');
};

