import React, { useEffect, useState } from 'react';
import EmojiSearch from './EmojiSearch';
import fullEmojiList from '../data/full-emoji-list.json';
import { unicodeToEmoji } from '../utils/emojiUtils';

const SubtitleEditor = ({ subtitles, setSubtitles, parsedSubtitles, setParsedSubtitles, setSrtContent }) => {
  const [localSubtitles, setLocalSubtitles] = useState(subtitles);

  useEffect(() => {
    if (Array.isArray(parsedSubtitles) && parsedSubtitles.length > 0) {
      setLocalSubtitles(parsedSubtitles);
      setSubtitles(parsedSubtitles);
      const newSrtContent = generateSRT(parsedSubtitles);
      setSrtContent(newSrtContent);
      console.log('Updated SRT content:', newSrtContent);
    }
  }, [parsedSubtitles]);

  const handleSubtitleChange = (index, newText) => {
    const updatedSubtitles = [...localSubtitles];
    updatedSubtitles[index] = {
      ...updatedSubtitles[index],
      text: newText
    };
    setLocalSubtitles(updatedSubtitles);
  };

  const handleApproveEmojis = (index, emojis) => {
    const updatedSubtitles = [...localSubtitles];
    let unicodes = [];

    if (Array.isArray(emojis)) {
      unicodes = emojis.map(emoji => {
        const emojiData = Object.values(fullEmojiList)
          .flat()
          .find(e => e.emoji === emoji);
        return emojiData ? emojiData.code : '';
      }).filter(Boolean);
    } else if (typeof emojis === 'string') {
      const emojiData = Object.values(fullEmojiList)
        .flat()
        .find(e => e.emoji === emojis);
      if (emojiData) {
        unicodes = [emojiData.code];
      }
    }

    updatedSubtitles[index] = {
      ...updatedSubtitles[index],
      text: updatedSubtitles[index].text + ' ' + unicodes.join(' ')
    };
    setLocalSubtitles(updatedSubtitles);
    updateSrtContent(updatedSubtitles);
    
    // Add these lines to update the parent state
    setSubtitles(updatedSubtitles);
    if (typeof setParsedSubtitles === 'function') {
      setParsedSubtitles(updatedSubtitles);
    }
  };

  const updateSrtContent = (subtitles) => {
    const newSrtContent = generateSRT(subtitles);
    setSrtContent(newSrtContent);
    console.log('Updated SRT content:', newSrtContent);
  };

  const handleBlur = () => {
    if (typeof setParsedSubtitles === 'function') {
      setParsedSubtitles(localSubtitles);
    }
    setSubtitles(localSubtitles);
    updateSrtContent(localSubtitles);
  };

  const generateSRT = (subtitles) => {
    return subtitles
      .map((subtitle, index) => {
        return `${index + 1}\n${formatTimecode(subtitle.start)} --> ${formatTimecode(subtitle.end)}\n${subtitle.text}`;
      })
      .join('\n\n');
  };

  const formatTimecode = (seconds) => {
    const pad = (num) => num.toString().padStart(2, '0');
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${ms.toString().padStart(3, '0')}`;
  };

  const handleAddAllEmojis = () => {
    const updatedSubtitles = localSubtitles.map((subtitle) => {
      const words = subtitle.text.toLowerCase().split(/\s+/).filter(word => word.length > 0);
      const emojisToAdd = words.map(word => {
        const foundEmoji = Object.values(fullEmojiList).flat().find(emoji => 
          emoji.keywords.includes(word)
        );
        return foundEmoji ? foundEmoji.code : '';
      }).filter(Boolean);

      return {
        ...subtitle,
        text: subtitle.text + ' ' + emojisToAdd.join(' ')
      };
    });

    setLocalSubtitles(updatedSubtitles);
    updateSrtContent(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    if (typeof setParsedSubtitles === 'function') {
      setParsedSubtitles(updatedSubtitles);
    }
  };

  return (
    <div className="space-y-4 bg-gray-800">
      <div className="flex justify-end mb-4">
        <button
          onClick={handleAddAllEmojis}
          className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 mr-4"
        >
          Add All Emojis
        </button>
      </div>
      {Array.isArray(localSubtitles) && localSubtitles.map((subtitle, index) => (
        <div key={index} className="bg-gray-800 px-4 rounded-md shadow-sm">
          <textarea
            rows="2"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-lg"
            value={unicodeToEmoji(subtitle.text)}
            onChange={(e) => handleSubtitleChange(index, e.target.value)}
            onBlur={handleBlur}
            placeholder="Enter subtitle text..."
          ></textarea>
          <EmojiSearch 
            text={subtitle.text} 
            onApproveEmojis={(emojis) => handleApproveEmojis(index, emojis)}
          />
        </div>
      ))}
    </div>
  );
};

export default SubtitleEditor;
