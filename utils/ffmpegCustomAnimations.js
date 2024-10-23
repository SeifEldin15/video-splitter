import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from '../utils/colorUtils';

let colorIndex = 0;

export const HormoziAlternatingColors = () => {
  const colors = [
    'FF0000',  // Red
    '30FF30',  // Green
    'FFFF00',  // Yellow
    'FFFFFF'   // White
  ];
  const color = colors[colorIndex];
  colorIndex = (colorIndex + 1) % colors.length;
  
  return color.match(/.{2}/g).reverse().join('');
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
  
  return words.map((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    const visibleWords = words.slice(0, index).join(' ');
    let newWord;
    
    if (style && style.animation === 'HormoziViralSentence') {
      const randomColor = HormoziAlternatingColors();
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${randomColor}&}${word}`;
    } else if (style && style.animation === 'quickfox') {
      const yellowColor = 'rgba(248, 231, 28, 1)';
      const yellowColorASS = convertColorToASS(yellowColor);
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${yellowColorASS}&}${word}`;
    } else {
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)}${word}`;
    }
    
    return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${visibleWords}${visibleWords ? ' ' : ''}${newWord}`;
  }).join('\n');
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
  
  return words.map((word, index) => {
    const wordStart = start + index * timePerWord;
    const wordEnd = start + (index + 1) * timePerWord;
    
    let newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)}${word}`;
    
    if (style && style.animation === 'HormoziViralSentence') {
      const orderedColor = HormoziAlternatingColors();
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${orderedColor}&}${word}`;
    } else if (style && style.animation === 'quickfox') {
      const yellowColor = 'rgba(248, 231, 28, 1)';
      const yellowColorASS = convertColorToASS(yellowColor);
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${yellowColorASS}}${word}`;
    } else if (style && style.animation === 'HormoziViralWord') {
      const randomColor = HormoziAlternatingColors();
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${randomColor}&}${word}`;
    } else if (style && style.animation === 'quickfox4') {
      const yellowColor = 'rgba(248, 231, 28, 1)';
      const yellowColorASS = convertColorToASS(yellowColor);
      newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${yellowColorASS}}${word}`;
    } else if (style && style.animation === 'Wavycolors') {
      const colors = ['30FF30', 'FFFF00', 'FF0000']; // Green, Yellow, Red
      newWord = word.split('').map((char, charIndex) => {
        const colorIndex = Math.floor(charIndex / 3) % colors.length;
        return `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${colors[colorIndex]}&}${char}`;
      }).join('');
    }
    return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${newWord}`;
  }).join('\n');
};

export const generateColorSequence = (wordCount) => {
  const colors = ['FF0000', '00FF00', '0000FF', 'FFFF00']; 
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
  const colors = ['30FF30', 'FF0000']; // Green, Red (instead of Green, Blue)
  const glowColors = {
    '30FF30': '50FF50', // Slightly lighter green glow
    'FF0000': 'FF4040'  // Slightly lighter red glow
  };
  
  const outlineWidth = style?.textOutlineWidth * 3 || 10;
  const outlineColor = style?.textOutlineColor || '&H000000&';
  
  let events = []; 

  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; 
    const pairEnd = start + (index + 1) * timePerPair; 

    const activeColor = colors[index % 2];
    const inactiveColor = convertColorToASS('#FFFFFF');

    // First render: text with outline
    const coloredText = wordPairs.map((w, i) => {
      if (i === index) {
        return `{\\c&H${activeColor}&\\3c${outlineColor}\\bord${outlineWidth}}${w}`;
      }
      return `{\\c${inactiveColor}\\3c${outlineColor}\\bord${outlineWidth}}${w}`;
    }).join(' ');
    
    // Base text with outline
    events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);

    // Second render: just the glow effect on top
    const glowText = wordPairs.map((w, i) => {
      if (i === index) {
        // Convert color to BGR format by reversing the color components
        const glowColor = glowColors[activeColor].match(/.{2}/g).reverse().join('');
        return `{\\alpha&H00&\\c&H${glowColor}&\\bord${outlineWidth * 2}\\blur12\\3c&H${glowColor}&\\3a&H80&}${w}`;
      }
      return `{\\alpha&HFF&}${w}`; // Hide inactive words in glow layer
    }).join(' ');
    
    // Glow layer rendered on top
    events.push(`Dialogue: 1,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${glowText}`);
  });
  
  return events.join('\n'); 
};

export const Wavycolors = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  // Updated colors to match the desired red/yellow/green scheme
  const WAVY_COLORS = ['30FF30', 'FFFF00', 'FF0000', '00FFFF']; // Green, Yellow, Red, Light Blue
  
  return words.map((word, wordIndex) => {
    const wordStart = start + wordIndex * timePerWord;
    const wordEnd = start + (wordIndex + 1) * timePerWord;
    const wordDuration = timePerWord;
    
    const numSets = Math.ceil(word.length / 3);
    const stepDuration = wordDuration / numSets;
    
    const steps = [];
    for (let setIndex = 0; setIndex < numSets; setIndex++) {
      const startOffset = setIndex * stepDuration;
      const endOffset = (setIndex + 1) * stepDuration;
      const color = WAVY_COLORS[wordIndex % WAVY_COLORS.length];
      
      const beforeChars = word.slice(0, setIndex * 3);
      const highlightedChars = word.slice(setIndex * 3, (setIndex + 1) * 3);
      const afterChars = word.slice((setIndex + 1) * 3);
      
      const line = `Dialogue: 0,${formatTime(wordStart + startOffset)},${formatTime(wordStart + endOffset)},Default,,0,0,0,,` +
        `{\\blur8\\bord1.2\\3c&H${color}&\\3a&H88&` + // Wider blur, thinner border, more transparent
        `\\4c&H${color}&\\4a&H90&\\shad2` + // Very subtle secondary glow with slight spread
        `\\t(0,${stepDuration/2},\\fscy150)` +
        `\\t(${stepDuration/2},${stepDuration},\\fscy100)}` +
        `{\\c&HFFFFFF&}${beforeChars}` +
        `{\\c&H${color}&}${highlightedChars}` +
        `{\\c&HFFFFFF&}${afterChars}`;
      
      steps.push(line);
    }
    
    return steps.join('\n');
  }).join('\n');
};
