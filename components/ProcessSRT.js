import React, { useEffect } from 'react';

export default function ProcessSRT({ subtitles, setSubtitles, preset }) {
  useEffect(() => {
    if (subtitles && subtitles.length > 0) {
      if (!subtitles[0].processed) {
        subtitles.forEach(sub => {
          sub.originalText = sub.text;
          sub.originalStart = sub.start;
          sub.originalEnd = sub.end;
        });
      }

      if (!subtitles[0].processed || (subtitles[0].lastPreset !== preset?.wordsPerRow)) {
        console.log('Original subtitles:', subtitles);
        
        if (preset && preset.wordsPerRow) {
          if (preset.wordsPerRow === 'auto') {
            const markedSubtitles = subtitles.map(sub => ({
              ...sub,
              text: sub.originalText || sub.text,
              start: sub.originalStart || sub.start,
              end: sub.originalEnd || sub.end,
              processed: true,
              lastPreset: 'auto'
            }));
            setSubtitles(markedSubtitles);
          } else {
            processSubtitles(subtitles, preset.wordsPerRow);
          }
        } else if (preset && !preset.wordsPerRow) {
          const markedSubtitles = subtitles.map(sub => ({
            ...sub,
            text: sub.originalText || sub.text,
            start: sub.originalStart || sub.start,
            end: sub.originalEnd || sub.end,
            processed: true,
            lastPreset: null
          }));
          setSubtitles(markedSubtitles);
        }
      }
    }
  }, [subtitles, preset]);

  const processSubtitles = (subs, wordsPerRow) => {
    const originalSubtitles = [...subs];
    let allWords = [];
    let newSubtitles = [];
    const GAP_THRESHOLD = 0.5; // seconds
    
    subs.forEach(subtitle => {
      const words = subtitle.text.split(/\s+/);
      const timePerWord = (subtitle.end - subtitle.start) / words.length;
      
      // Check for gaps between subtitles
      if (allWords.length > 0) {
        const gap = subtitle.start - allWords[allWords.length - 1].end;
        if (gap > GAP_THRESHOLD) {
          // Create a new group when there's a significant gap
          const currentWords = [...allWords];
          if (currentWords.length > 0) {
            createNewSubtitleGroup(currentWords, newSubtitles, wordsPerRow, originalSubtitles);
            allWords = [];
          }
        }
      }
      
      words.forEach((word, idx) => {
        const wordStart = subtitle.start + (timePerWord * idx);
        const wordEnd = subtitle.start + (timePerWord * (idx + 1));
        
        allWords.push({
          text: word,
          start: wordStart,
          end: wordEnd,
          duration: wordEnd - wordStart
        });
        
        // Check if word ends a sentence
        if (word.match(/[.!?]$/)) {
          const currentWords = [...allWords];
          createNewSubtitleGroup(currentWords, newSubtitles, wordsPerRow, originalSubtitles);
          allWords = [];
        }
      });
    });

    // Handle any remaining words
    if (allWords.length > 0) {
      createNewSubtitleGroup(allWords, newSubtitles, wordsPerRow, originalSubtitles);
    }

    const processedSubtitles = newSubtitles.map(sub => ({
      ...sub,
      originalText: originalSubtitles[0].originalText,
      originalStart: originalSubtitles[0].originalStart,
      originalEnd: originalSubtitles[0].originalEnd,
      processed: true,
      lastPreset: wordsPerRow
    }));

    console.log('Original vs Processed comparison:', {
      original: originalSubtitles,
      processed: processedSubtitles
    });

    setSubtitles(processedSubtitles);
  };

  // Helper function to create new subtitle groups
  const createNewSubtitleGroup = (words, newSubtitles, wordsPerRow, originalSubtitles) => {
    for (let i = 0; i < words.length; i += wordsPerRow) {
      const chunk = words.slice(i, Math.min(i + wordsPerRow, words.length));
      if (chunk.length > 0) {
        newSubtitles.push({
          start: chunk[0].start,
          end: chunk[chunk.length - 1].end,
          text: chunk.map(w => w.text).join(' '),
          type: 'chunk',
          duration: chunk[chunk.length - 1].end - chunk[0].start
        });
      }
    }
  };

  return null;
}
