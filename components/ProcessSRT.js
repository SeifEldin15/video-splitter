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
    
    subs.forEach(subtitle => {
      const words = subtitle.text.split(/\s+/);
      const timePerWord = (subtitle.end - subtitle.start) / words.length;
      
      words.forEach((word, idx) => {
        const wordStart = subtitle.start + (timePerWord * idx);
        const wordEnd = subtitle.start + (timePerWord * (idx + 1));
        
        allWords.push({
          text: word,
          start: wordStart,
          end: wordEnd,
          duration: wordEnd - wordStart
        });
      });
    });

    const newSubtitles = [];
    for (let i = 0; i < allWords.length; i += wordsPerRow) {
      const chunk = allWords.slice(i, Math.min(i + wordsPerRow, allWords.length));
      if (chunk.length > 0) {
        const chunkStart = chunk[0].start;
        const chunkEnd = chunk[chunk.length - 1].end;
        
        newSubtitles.push({
          start: chunkStart,
          end: chunkEnd,
          text: chunk.map(w => w.text).join(' '),
          type: 'chunk',
          duration: chunkEnd - chunkStart
        });
      }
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

  return null;
}
