import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from '../utils/colorUtils';

let colorIndex = 0;

export const HormoziAlternatingColors = () => {
  const colors = [
    'FF0000',
    '30FF30',
    '0000FF'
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
    } else if (style && style.animation === 'triColorChar') {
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
  
  const colors = ['30FF30', '0000FF']; 
  
  let events = []; 

  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; 
    const pairEnd = start + (index + 1) * timePerPair; 

    const activeColor = colors[index % 2];
    const glowColor = activeColor === '30FF30' ? '00FF00' : '0000FF'; 
    const inactiveColor = convertColorToASS('#FFFFFF');

    const coloredText = wordPairs.map((w, i) => {
      if (i === index) {
        return `{\\c&H${activeColor}&\\3c&H${glowColor}&\\3a&H60&\\bord1.5\\blur3}${w}{\\c${inactiveColor}\\3c&H000000&\\3a&HFF&\\bord0\\blur0}`;
      }
      return w;
    }).join(' ');
    
    events.push(`Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`);
  });
  
  return events.join('\n'); 
};

export const triColorChar = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;
  
  let events = [];
  const colors = ['30FF30', 'FFFF00', 'FF0000']; // Green, Yellow, Red
  const whiteColor = 'FFFFFF';

  words.forEach((word, wordIndex) => {
    const wordStart = start + wordIndex * timePerWord;
    const colorIndex = wordIndex % colors.length;
    const activeColor = colors[colorIndex];

    const steps = Math.ceil(word.length / 3);
    const timePerStep = timePerWord / steps;

    for (let i = 0; i < steps; i++) {
      const stepStart = wordStart + i * timePerStep;
      const stepEnd = wordStart + (i + 1) * timePerStep;

      let coloredWord = '';
      for (let j = 0; j < word.length; j++) {
        if (j >= i * 3 && j < (i + 1) * 3) {
          coloredWord += `{\\c&H${activeColor}&}${word[j]}`;
        } else {
          coloredWord += `{\\c&H${whiteColor}&}${word[j]}`;
        }
      }

      events.push(`Dialogue: 0,${formatTime(stepStart)},${formatTime(stepEnd)},Default,,0,0,0,,${coloredWord}`);
    }
  });

  return events.join('\n');
};
