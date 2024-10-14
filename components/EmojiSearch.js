import React, { useState, useEffect } from 'react';
import fullEmojiList from '../data/full-emoji-list.json';

const EmojiSearch = ({ text, onApproveEmojis }) => {
  const [wordEmojis, setWordEmojis] = useState([]);
  const [approvedEmojis, setApprovedEmojis] = useState({});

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

        return { word, emoji: foundEmojis.length > 0 ? foundEmojis[0].emoji : null };
      });

      setWordEmojis(newWordEmojis);
    };

    searchEmojis();
  }, [text]);

  const handleToggleEmoji = (word, emoji) => {
    setApprovedEmojis(prev => {
      const newApprovedEmojis = { ...prev };
      if (newApprovedEmojis[word]) {
        delete newApprovedEmojis[word];
      } else {
        newApprovedEmojis[word] = emoji;
      }
      onApproveEmojis(Object.values(newApprovedEmojis).join(' '));
      return newApprovedEmojis;
    });
  };

  return (
    <div className="mt-2 text-sm text-gray-400">
      {wordEmojis.map((item, index) => (
        <span key={index} className="mr-2">
          {item.emoji && (
            <button
              onClick={() => handleToggleEmoji(item.word, item.emoji)}
              className={`ml-1 px-2 py-1 rounded ${
                approvedEmojis[item.word]
                  ? 'bg-red-500 hover:bg-red-600'
                  : 'bg-blue-500 hover:bg-blue-600'
              } text-white focus:outline-none focus:ring-2 focus:ring-blue-500`}
            >
              {approvedEmojis[item.word] ? 'Remove' : 'Add'} {item.emoji}
            </button>
          )}
        </span>
      ))}
    </div>
  );
};

export default EmojiSearch;
