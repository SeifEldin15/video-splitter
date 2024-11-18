// Position tracking persisted across renders
const emojiPositions = new Map();
let globalPositionCounter = 0;

export const getLottiePosition = (fileName, subtitleStyle, videoData) => {
  const verticalPos = subtitleStyle.verticalPosition || 10;
  // Increase lottie size for specific animations
  const baseLottieSize = subtitleStyle.fontSize * 1.2;
  const lottieSize = (subtitleStyle.animation === 'GreenToRedPair' || 
                     subtitleStyle.animation === 'HormoziViralSentence4' || 
                     subtitleStyle.animation === 'ThinToBold')
    ? baseLottieSize * 1.3
    : baseLottieSize;
  
  const horizontalOffset = (subtitleStyle.animation === 'GreenToRedPair' || 
                          subtitleStyle.animation === 'HormoziViralSentence4' || 
                          subtitleStyle.animation === 'ThinToBold')
    ? 20
    : 15;
  
  const fontSizeMultiplier = (subtitleStyle.fontSize || 90) / 110;
  const aspectRatio = videoData.aspectRatio || '16:9';
  
  const scaleFactor = {
    '9:16': 0.7,
    '1:1': 1.2,
    '16:9': 2.1
  }[aspectRatio] || 1;
  
  const topVerticalOffset = ((subtitleStyle.animation === 'GreenToRedPair' || 
                            subtitleStyle.animation === 'HormoziViralSentence4' || 
                            subtitleStyle.animation === 'ThinToBold') 
    ? 32 
    : 16) * fontSizeMultiplier * 0.9 * scaleFactor;
  
  const bottomVerticalOffset = ((subtitleStyle.animation === 'GreenToRedPair' || 
                               subtitleStyle.animation === 'HormoziViralSentence4' || 
                               subtitleStyle.animation === 'ThinToBold')
    ? 12
    : 12) * fontSizeMultiplier * 0.9 * scaleFactor;
  
  const positionIndex = emojiPositions.get(fileName);
  
  const positions = {
    0: { // Top Left
      bottom: `${verticalPos + topVerticalOffset}%`,
      left: `${horizontalOffset}%`,
      transform: 'translate(-50%, 0)',
    },
    1: { // Top Right
      bottom: `${verticalPos + topVerticalOffset}%`,
      right: `${horizontalOffset}%`,
      transform: 'translate(50%, 0)',
    },
    2: { // Bottom Left
      bottom: `${verticalPos - bottomVerticalOffset}%`,
      left: `${horizontalOffset}%`,
      transform: 'translate(-50%, 0)',
    },
    3: { // Bottom Right
      bottom: `${verticalPos - bottomVerticalOffset}%`,
      right: `${horizontalOffset}%`,
      transform: 'translate(50%, 0)',
    }
  };

  return {
    position: 'absolute',
    width: `${lottieSize}px`,
    height: `${lottieSize}px`,
    zIndex: 1,
    ...(positions[positionIndex] || {
      bottom: `${verticalPos}%`,
      left: '50%',
      transform: 'translate(-50%, 0)',
    })
  };
};

export const findMatchingEmojis = (currentSubtitle, emojiData) => {
  if (!currentSubtitle) return [];
  
  const words = currentSubtitle.toLowerCase().split(' ');
  
  for (const word of words) {
    const matchingEmoji = emojiData.find(emoji => 
      emoji.tags.some(tag => {
        if (word.includes(tag.toLowerCase())) {
          if (!emojiPositions.has(emoji.file_name)) {
            emojiPositions.set(emoji.file_name, globalPositionCounter % 4);
            globalPositionCounter++;
          }
          return true;
        }
        return false;
      })
    );

    if (matchingEmoji) {
      return [matchingEmoji];
    }
  }
  
  return [];
}; 