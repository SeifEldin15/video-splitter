import React, { useEffect } from 'react';
import emojiData from '../data/emojiData.json'; // Make sure to adjust the path as needed

const SubtitleEditor = ({ subtitles, setSubtitles, setSrtContent }) => {
  useEffect(() => {
    // Initialize emojis for subtitles only if they don't already exist
    const updatedSubtitles = subtitles.map(subtitle => {
      if (!subtitle.text.startsWith(subtitle.emojis)) {
        const emojis = subtitle.emojis || getEmojisForText(subtitle.text).join(' ');
        return {
          ...subtitle,
          emojis,
          text: `${emojis}\n${subtitle.text}`
        };
      }
      return subtitle;
    });
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  }, []);

  const handleSubtitleChange = (index, newText) => {
    const updatedSubtitles = [...subtitles];
    const [newEmojis, ...newTextParts] = newText.split('\n');
    const newTextContent = newTextParts.join('\n');
    updatedSubtitles[index] = {
      ...updatedSubtitles[index],
      emojis: newEmojis,
      text: newText
    };
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  // Remove the separate handleEmojiChange function as it's no longer needed

  const generateSRT = (subtitles) => {
    return subtitles
      .map((subtitle, index) => {
        const textWithoutEmojis = subtitle.text.split('\n').slice(1).join('\n');
        return `${index + 1}\n${formatTimecode(subtitle.start)} --> ${formatTimecode(subtitle.end)}\n${textWithoutEmojis}`;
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

  const getEmojisForText = (text) => {
    const words = text.split(/\s+/);
    return words.map(word => {
      const matchingEmoji = emojiData.find(emojiObj => 
        emojiObj.tags.some(tag => tag.toLowerCase() === word.toLowerCase())
      );
      return matchingEmoji ? matchingEmoji.emoji : null;
    }).filter(emoji => emoji !== null);
  };

  return (
    <div className="space-y-4 bg-gray-800 ">
      {subtitles.map((subtitle, index) => (
        <div key={index} className="bg-gray-800 px-4 rounded-md shadow-sm">
          <textarea
            rows="2"
            className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-lg"
            value={subtitle.text}
            onChange={(e) => handleSubtitleChange(index, e.target.value)}
            placeholder="Emojis\nEnter subtitle text..."
          ></textarea>
        </div>
      ))}
    </div>
  );
};

export default SubtitleEditor;