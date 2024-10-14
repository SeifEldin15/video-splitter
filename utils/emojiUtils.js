export const unicodeToEmoji = (text) => {
  return text.replace(/([0-9A-F]{4,5})/gi, (match, p1) => {
    return String.fromCodePoint(parseInt(p1, 16));
  });
};
