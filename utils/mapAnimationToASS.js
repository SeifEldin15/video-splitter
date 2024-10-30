export const mapAnimationToASS = (animation, duration = 500, options = {}) => {
  const startTime = {
    x: options.x || 0,
    y: options.y || 0
  };

  switch (animation) {
    case 'fadeIn':
      return `\\fad(${duration},0)`;
    case 'fadeOut':
      return `\\fad(0,${duration})`;
    case 'slideIn':
      return `\\move(670,${startTime.y},710,${startTime.y + 10},0,${duration})`;
    case 'slideOut':
      return `\\move(1280,${startTime.y},0,${startTime.y},0,${duration})`;
    case 'bounce':
      return `\\t(0,${duration},\\frz20\\frz0)`;
    case 'zoomIn':
      return `\\t(0,${duration},\\fscx0\\fscy0\\fscx100\\fscy100)`;
    case 'rotateIn':
      return `\\t(0,${duration},\\frz360\\frz0)`;
    case 'flipIn':
      return `\\t(0,${duration},\\fscx0\\fscx100)`;
    case 'shakeX':
      return `\\t(0,${duration},\\fscx80\\fscx120\\fscx100)`;
    case 'shakeY':
      return `\\t(0,${duration},\\fscy80\\fscy120\\fscy100)`;
    case 'rubberBand':
      return `\\t(0,${duration / 2},\\fscx110\\fscy90)\\t(${duration / 2},${duration},\\fscx100\\fscy100)`;
    case 'swing':
      return `\\t(0,${duration / 4},\\frz20)\\t(${duration / 4},${duration / 2},\\frz-20)\\t(${duration / 2},${duration},\\frz0)`;
    case 'tada':
      return `\\t(0,${duration / 3},\\fscx120\\fscy120\\frz5)\\t(${duration / 3},${(duration * 2) / 3},\\fscx80\\fscy80\\frz-5)\\t(${(duration * 2) / 3},${duration},\\fscx100\\fscy100\\frz0)`;
    case 'wobble':
      return `\\t(0,${duration / 5},\\frz15)\\t(${duration / 5},${(duration * 2) / 5},\\frz-12)\\t(${(duration * 2) / 5},${(duration * 3) / 5},\\frz9)\\t(${(duration * 3) / 5},${(duration * 4) / 5},\\frz-6)\\t(${(duration * 4) / 5},${duration},\\frz0)`;
    case 'jello':
      return `\\t(0,${duration / 6},\\fscx116\\fscy84)\\t(${duration / 6},${duration / 3},\\fscx92\\fscy108)\\t(${duration / 3},${duration / 2},\\fscx104\\fscy96)\\t(${duration / 2},${(duration * 2) / 3},\\fscx98\\fscy102)\\t(${(duration * 2) / 3},${(duration * 5) / 6},\\fscx101\\fscy99)\\t(${(duration * 5) / 6},${duration},\\fscx100\\fscy100)`;
    case 'glitch':
      return `\\t(0,${duration},\\fscx100\\fscy100\\fsp10\\fsp-10\\fsp0)`;
    case 'typewriter':
      return `\\k${duration}`;
    case 'neonPulse':
      return `\\t(0,${duration / 2},\\3c&HFFFFFF&\\bord5)\\t(${duration / 2},${duration},\\3c&H000000&\\bord2)`;
    case 'slideInFromRight':
      return `\\move(640,${startTime.y},1280,${startTime.y},0,${duration})`;
    case 'slideInFromTop':
      return `\\move(1280,-100,1280,${startTime.y},0,${duration})`;
    case 'slideInFromBottom':
      return `\\move(1280,720,1280,${startTime.y},0,${duration})`;
    default:
      return '';
  }
};