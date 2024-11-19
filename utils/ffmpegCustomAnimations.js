import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from './colorUtils';
import { calculateNextPosition } from './animationUtils';

export { Girlboss } from './animations/girlboss';

export {
  HormoziAlternatingColors,
  alternatingColorsAnimation,
  alternatingColorsAnimation2,
  generateColorSequence,
  generateYellowColorSequence
} from './animations/hormoziViral';

export { alternatingColorsPairAnimation } from './animations/alternatingPairs';

export { ThinToBold } from './animations/thinToBold';

export { alternatingBoldThinAnimation } from './animations/alternatingBoldThin';

export { alternatingColorsAnimation3 } from './animations/alternatingColors3';

export { revealWords3 } from './animations/revealWords3';

export { fullDisplayColorsFill3 } from './animations/fullDisplayColorsFill3';

export { revealWords } from './animations/revealWords';

export { revealWordsOneByOne2 } from './animations/revealWordsOneByOne2';

export { revealWordsOneByOne } from './animations/revealWordsOneByOne';



let colorIndex = 0;

const getScaledOutlineWidth = (style, scaleFactor = 0.75) => {
  return style && style.textOutlineWidth ? style.textOutlineWidth * scaleFactor : 0;
};

export const splitSubtitleIntoWords = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const duration = end - start;
  const timePerWord = duration / words.length;
  
  return words.map((word, index) => ({
    word,
    start: start + index * timePerWord,
    end: start + (index + 1) * timePerWord
  }));
};

