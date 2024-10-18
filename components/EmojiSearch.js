import React, { useState, useEffect } from 'react';
import fullEmojiList from '../data/full-emoji-list.json';

const EmojiSearch = ({ text, onApproveEmojis }) => {
  const [wordEmojis, setWordEmojis] = useState([]);
  const [approvedEmojis, setApprovedEmojis] = useState({});

  useEffect(() => {
    const searchEmojis = async () => {
      const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 0);
      
      const newWordEmojis = await Promise.all(words.map(async (word) => {
        const foundEmojis = Object.values(fullEmojiList).flat().filter(emoji => 
          emoji.keywords.includes(word)
        );
        
        if (foundEmojis.length > 0) {
          try {
            const emojiData = await getEmojiDataFromNative(foundEmojis[0].emoji)
            if (emojiData) {
              console.log(`Word: ${word}, Unicode: ${emojiData.unified}, Emoji: ${emojiData.native}, Name: ${emojiData.name}`);
              return { word, emoji: emojiData.native };
            }
          } catch (error) {
            console.error(`Error processing emoji for word "${word}":`, error);
          }
        }
        
        // Fallback to original emoji if getEmojiDataFromNative fails or returns null
        console.log(`Word: ${word}, Emoji: ${foundEmojis[0]?.emoji || 'Not found'}`);
        return { word, emoji: foundEmojis[0]?.emoji || null };
      }));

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
