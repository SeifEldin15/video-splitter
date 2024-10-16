export function getTextLines(text, fontSize, maxWidth) {
    // This is a simplified version. You might need a more sophisticated
    // line-breaking algorithm depending on your needs.
    const words = text.split(' ');
    const lines = [];
    let currentLine = '';
  
    const avgCharWidth = fontSize * 0.6; // Rough estimate
  
    for (const word of words) {
      if ((currentLine.length + word.length) * avgCharWidth < maxWidth) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    
    if (currentLine) {
      lines.push(currentLine);
    }
  
    return lines;
  }