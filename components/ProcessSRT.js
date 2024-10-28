import React, { useEffect } from 'react';

export default function ProcessSRT({ subtitles, setSubtitles, preset }) {
  useEffect(() => {
    if (subtitles && subtitles.length > 0 && preset && preset.wordsPerRow) {
      processSubtitles(subtitles, preset.wordsPerRow);
    } else if (subtitles && subtitles.length > 0 && preset && !preset.wordsPerRow) {
      // If there's no wordsPerRow property, restore original subtitles
      setSubtitles(subtitles);
    }
  }, [subtitles, preset]);

  const processSubtitles = (subs, wordsPerRow) => {
    let allWords = [];
    
    // First, collect all words with their timing
    subs.forEach(subtitle => {
      const words = subtitle.text.split(/\s+/);
      const timePerWord = (subtitle.end - subtitle.start) / words.length;
      
      words.forEach((word, idx) => {
        allWords.push({
          text: word,
          start: subtitle.start + (timePerWord * idx),
          end: subtitle.start + (timePerWord * (idx + 1))
        });
      });
    });

    // Then, group them into chunks based on wordsPerRow
    const newSubtitles = [];
    for (let i = 0; i < allWords.length; i += wordsPerRow) {
      const chunk = allWords.slice(i, Math.min(i + wordsPerRow, allWords.length));
      if (chunk.length > 0) {
        newSubtitles.push({
          start: chunk[0].start,
          end: chunk[chunk.length - 1].end,
          text: chunk.map(w => w.text).join(' '),
          type: 'chunk'
        });
      }
    }

    setSubtitles(newSubtitles);
  };

  return null; // Component renders nothing
}
