// utils/emojiUtils.js

import emojiData from '../data/emojiData.json';

/**
 * Replaces words in the text with the word followed by its corresponding emoji if a match is found.
 * @param {string} text - The subtitle text.
 * @returns {Array} - An array of React elements with emojis appended.
 */
export const replaceWordsWithEmojis = (text) => {
  const words = text.split(/\s+/);

  return words.map((word, index) => {
    const cleanWord = word.toLowerCase().replace(/[^a-zA-Z]/g, '');
    const emojiObj = emojiData.find((emoji) =>
      emoji.tags.some((tag) => tag.toLowerCase() === cleanWord)
    );

    return (
      <span key={index}>
        {word}
        {emojiObj && (
          <span role="img" aria-label={emojiObj.name} style={{ marginLeft: '5px' }}>
            {emojiObj.emoji}
          </span>
        )}{' '}
      </span>
    );
  });
};