import { formatTime } from '../timeUtils';
import { convertColorToASS } from '../colorUtils';
import { getQualitySettings } from './qualityUtils';
import {
  alternatingColorsAnimation,
  alternatingColorsPairAnimation,
  splitSubtitleIntoWords,
  revealWords,
  revealWordsOneByOne,
  TrendingAli,
  triColorChar,
  Wavycolors,
} from '../ffmpegCustomAnimations';
import { mapAnimationToASS } from '../mapAnimationToASS';

export const mapTextAlignToASSAlignment = (textAlign) => {
  switch (textAlign) {
    case 'left':
      return '1';
    case 'center':
      return '2';
    case 'right':
      return '3';
    default:
      return '2';
  }
};

let colorIndex = 0;
const HormoziAlternatingColors = () => {
  const colors = [
    'FF0000', // Red
    '30FF30', // Specified shade of green
    '0000FF', // Blue
  ];
  const color = colors[colorIndex];
  colorIndex = (colorIndex + 1) % colors.length;

  return color.match(/.{2}/g).reverse().join('');
};

export const generateASSFile = (subtitles, style, setError, videoQuality, videoData) => {
    if (subtitles.length === 0) return null;
  
    const qualitySettings = getQualitySettings(videoQuality);
    let targetWidth, targetHeight;
  
    if (videoData.aspectRatio === '9:16') {
      // For vertical videos (2160x3840)
      targetWidth = 2160;
      targetHeight = 3840;
    } else {
      targetWidth = qualitySettings.width;
      targetHeight = qualitySettings.height;
    }
  
    // Updated font size handling for split 9:16 videos
    let finalFontSize, finalOutlineWidth;
    if (videoData.aspectRatio === '9:16') {
      const baseWidth = videoData.videoType === 'split' ? targetWidth / 2 : targetWidth;
      const scaleFactor = baseWidth / 1920; // Base scaling on the actual video width
      finalFontSize = Math.round(style.fontSize * scaleFactor * 6.5);
      finalOutlineWidth = Math.round(style.textOutlineWidth * scaleFactor);
    } else {
      // Keep existing logic for other aspect ratios
      const scaleFactorHeight = targetHeight / 1080 * 3.5;
      finalFontSize = Math.round(style.fontSize * scaleFactorHeight);
      finalOutlineWidth = Math.round(style.textOutlineWidth * scaleFactorHeight);
    }
  
    const scaledMarginV = Math.round((targetHeight * style.verticalPosition) / 100);
  
    let fontColorASS, bgColorASS, outlineColorASS;
  
    try {
      fontColorASS = convertColorToASS(style.color);
      bgColorASS = style.backgroundColor
        ? convertColorToASS(style.backgroundColor)
        : '&H00000000&';
      outlineColorASS = style.textOutlineColor
        ? convertColorToASS(style.textOutlineColor)
        : '&H00000000&';
    } catch (err) {
      setError(`Color conversion error: ${err.message}`);
      throw err;
    }
  
    const alignment = mapTextAlignToASSAlignment(style.textAlign);
  
    const header = `[Script Info]
      ScriptType: v4.00+
      PlayResX: ${targetWidth}
      PlayResY: ${targetHeight}
      ScaledBorderAndShadow: yes
  
      [V4+ Styles]
      Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour,
       Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
      Style: Default,${style.fontFamily},${finalFontSize},${fontColorASS},&H000000FF&,${outlineColorASS},${bgColorASS},0,0,0,0,100,100,0,0,1,${finalOutlineWidth},2,${alignment},10,10,${scaledMarginV},1
  
      [Events]
      Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
      `;
  
    const events = subtitles
      .flatMap((sub) => {
        const start = sub.start;
        const end = sub.end;
        let text = sub.text;
  
        text = text.replace(/\b[0-9A-F]{4,5}\b/g, '');
  
        if (style.textTransform === 'uppercase') text = text.toUpperCase();
        else if (style.textTransform === 'lowercase') text = text.toLowerCase();
  
        if (style.animation === 'HormoziViralSentence2') {
          return alternatingColorsAnimation({ ...sub, text }, start, end);
        } else if (style.animation === 'GreenToRedPair') {
          // Calculate the scaled outline width and get the outline color
          const scaleFactor = targetHeight / 720;
          const scaledOutlineWidth = Math.round(style.textOutlineWidth / scaleFactor);
          const outlineColorASS = style.textOutlineColor 
            ? convertColorToASS(style.textOutlineColor) 
            : '&H000000&';
          
          return alternatingColorsPairAnimation(
            { ...sub, text }, 
            start, 
            end, 
            { 
              ...style, 
              textOutlineWidth: scaledOutlineWidth,
              textOutlineColor: outlineColorASS
            }
          );
        } else if (style.animation === 'hormoziViral') {
          const words = splitSubtitleIntoWords(sub, start, end);
  
          return words.map(({ word, start: wordStart, end: wordEnd }) => {
            const randomColor = HormoziAlternatingColors();
            const coloredWord = `{\\c&H${randomColor}&}${word}`;
  
            return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredWord}`;
          });
        } else if (
          style.animation === 'HormoziViralSentence' ||
          style.animation === 'quickfox'
        ) {
          return revealWords({ ...sub, text }, start, end, style);
        } else if (
          style.animation === 'HormoziViralWord' ||
          style.animation === 'quickfox4'
        ) {
          return revealWordsOneByOne({ ...sub, text }, start, end, style);
        } else if (style.animation === 'TrendingAli') {
          return TrendingAli({ ...sub, text }, start, end, style);
        } else if (style.animation === 'triColorChar') {
          return triColorChar({ ...sub, text }, start, end);
        } else if (style.animation === 'Wavycolors') { // Add this new condition
          return Wavycolors({ ...sub, text }, start, end);
        } else {
          // Apply animation override tags
          let animationTags = [];
          if (style.animation !== 'none') {
            const tag = mapAnimationToASS(style.animation, 500, { y: 50 });
            if (tag) animationTags.push(tag);
          }
  
          const overrideTag =
            animationTags.length > 0 ? `{${animationTags.join('')}}` : '';
  
          return [
            `Dialogue: 0,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,${overrideTag}${text}`,
          ];
        }
      })
      .join('\n');
  
    return header + events;
  };
  
  const loadedImages = new Set();
  
  const loadImage = async (ffmpeg, name, path) => {
    try {
      if (loadedImages.has(name)) {
        console.log(`Image "${name}" is already loaded.`);
        return;
      }
  
      const response = await fetch(path);
      if (!response.ok) {
        console.error(`Failed to fetch image "${name}" from "${path}".`);
        throw new Error(`Failed to fetch image "${name}" from "${path}".`);
      }
  
      const arrayBuffer = await response.arrayBuffer();
      const imageData = new Uint8Array(arrayBuffer);
      ffmpeg.FS('writeFile', name, imageData);
      loadedImages.add(name);
      console.log(`Image "${name}" loaded successfully.`);
    } catch (err) {
      console.error(`Error loading image "${name}":`, err);
      throw err;
    }
  };
