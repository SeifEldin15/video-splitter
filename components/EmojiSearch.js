import React, { useState, useEffect } from 'react';
import fullEmojiList from '../data/full-emoji-list.json';

const EmojiSearch = ({ text, onApproveEmojis }) => {
  const [wordEmojis, setWordEmojis] = useState([]);

  useEffect(() => {
    const searchEmojis = () => {
      const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 0);
      
      const newWordEmojis = words.map(word => {
        const foundEmojis = Object.values(fullEmojiList).flat().filter(emoji => 
          emoji.keywords.includes(word)
        );
        
        // Console log for each found emoji
        foundEmojis.forEach(emoji => {
          console.log(`Word: ${word}, Unicode: ${emoji.code}, Emoji: ${emoji.emoji}, Name: ${emoji.description}`);
        });

        return { word, emojis: foundEmojis.map(emoji => emoji.emoji) };
      });

      setWordEmojis(newWordEmojis);
    };

    searchEmojis();
  }, [text]);

  const handleApproveEmojis = () => {
    const approvedEmojis = wordEmojis
      .filter(item => item.emojis.length > 0)
      .map(item => item.emojis[0])
      .join(' ');
    onApproveEmojis(approvedEmojis);
  };

  return (
    <div className="mt-2 text-sm text-gray-400">
      {wordEmojis.map((item, index) => (
        <span key={index} className="mr-2">
          {item.word}
          {item.emojis.length > 0 && (
            <span className="ml-1">{item.emojis.join(' ')}</span>
          )}
        </span>
      ))}
      {wordEmojis.some(item => item.emojis.length > 0) && (
        <button
          onClick={handleApproveEmojis}
          className="mt-2 px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          Approve Emoji
        </button>
      )}
    </div>
  );
};

export default EmojiSearch;