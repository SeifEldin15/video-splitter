import React, { useState, useRef, useEffect } from 'react';
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
import { FiDownload, FiX } from 'react-icons/fi';
import { FaPlay } from "react-icons/fa";
import lottie from 'lottie-web';

import { mapAnimationToASS } from '../utils/mapAnimationToASS';
import {
  splitSubtitleIntoWords,
  revealWords,
  displayWords,
  Girlboss,
  fullDisplayColorsFill3,
  revealWordsOneByOne,
  generateColorSequence,
  alternatingColorsAnimation,
  alternatingColorsPairAnimation,
  alternatingColorsAnimation2,
  alternatingColorsAnimation3,
  alternatingBoldThinAnimation,
  revealWords3 ,
  revealWordsOneByOne2,
  ThinToBold
  
} from '../utils/ffmpegCustomAnimations';
import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from '../utils/colorUtils';
import emojiData from '../utils/ffmpegEmojiData.json';

let colorIndex = 0;

const generateRandomColor = () => {
  const colors = [
    'FF0000', // Red
    '30FF30', // Specified shade of green
    '0000FF'  // Blue
  ];
  const color = colors[colorIndex];
  colorIndex = (colorIndex + 1) % colors.length;
  
  return color.match(/.{2}/g).reverse().join('');
};

const mapTextAlignToASSAlignment = (textAlign) => {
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

const generateASSFile = (subtitles, style, setError) => {
  if (subtitles.length === 0) return null; 

  console.log("Current animation:", style.animation);  // Add this line

  let fontColorASS, bgColorASS, outlineColorASS, shadowColorASS;

  try {
    fontColorASS = convertColorToASS(style.color);
    bgColorASS = style.backgroundColor
      ? convertColorToASS(style.backgroundColor)
      : '&H00000000&';
    outlineColorASS = style.textOutlineColor
      ? convertColorToASS(style.textOutlineColor)
      : '&H00000000&';
    shadowColorASS = style.shadowColor
      ? convertColorToASS(style.shadowColor)
      : '&H000000&';
  } catch (err) {
    setError(`Color conversion error: ${err.message}`);
    throw err;
  }

  const alignment = mapTextAlignToASSAlignment(style.textAlign);
  
  // Add this logic to invert marginV for specific animations
  let marginV;
  const invertedAnimations = ['Girlboss', 'quickfox', 'HormoziViralSentence', 'HormoziViralSentence2', 'HormoziViralWord'];
  if (invertedAnimations.includes(style.animation)) {
    // For inverted animations, calculate from bottom of screen
    marginV = Math.round((720 * style.verticalPosition) / 100);
  } else {
    // Original calculation from top of screen
    marginV = Math.round((720 * (100 - style.verticalPosition)) / 100);
  }

  // Calculate shadow values
  const shadowX = Math.round(style.shadowOffsetX || 0);
  const shadowY = Math.round(style.shadowOffsetY || 0);
  const shadowBlur = Math.round((style.shadowBlur || 0) / 2); // Divide by 2 for better ASS compatibility
  const header = `[Script Info]
    ScriptType: v4.00+
    PlayResX: 1280
    PlayResY: 720
    ScaledBorderAndShadow: yes

    [V4+ Styles]
    Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
    Style: Default,${style.fontFamily},${style.fontSize},${fontColorASS},&H000000FF&,${outlineColorASS},${shadowColorASS},0,0,0,0,100,100,0,0,1,${style.textOutlineWidth / 2.2},${shadowBlur},${alignment},10,10,${marginV},1

    [Events]
    Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
    `;

  // Calculate total duration from first to last subtitle
  const totalDuration = subtitles[subtitles.length - 1].end - subtitles[0].start;
  let lastPosition = null;

  const events = subtitles.flatMap((sub) => {
    const start = sub.start;
    const end = sub.end;
    let text = sub.text;
    
    text = text.replace(/\b[0-9A-F]{4,5}\b/g, '');

    if (style.textTransform === 'uppercase') text = text.toUpperCase();
    else if (style.textTransform === 'lowercase') text = text.toLowerCase();

    if (style.animation === 'HormoziViralSentence2') {
      if (style.animation2 === 'Shake') {
      const result = alternatingColorsAnimation(
        { ...sub, text }, 
        start, 
        end, 
        style, 
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return alternatingColorsAnimation({ ...sub, text }, start, end, style);
      }
    } 
    if (style.animation === 'PewDiePie' ) {
      if (style.animation2 === 'Shake') {
        const result = revealWords3(
          { ...sub, text }, 
          start, 
          end, 
          style,
          lastPosition
        );
        lastPosition = result.lastPosition;
        return result.events;
      }
      else {
        return revealWords3({ ...sub, text }, start, end, style);
      }
    } 
    if (style.animation === 'quickfox4' ) {
      if (style.animation2 === 'Shake') {
      const result = revealWordsOneByOne2(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return revealWordsOneByOne2({ ...sub, text }, start, end, style);
      }
    } 
    
    if (style.animation === 'HormoziViralSentence4') {
      if (style.animation2 === 'Shake') {
      const result = alternatingColorsAnimation3(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      console.log("result.lastPosition", style.animation2);
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return alternatingColorsAnimation3({ ...sub, text }, start, end, style);
      }
    } 
    if (style.animation === 'alternatingBoldThinAnimation') {
      return alternatingBoldThinAnimation({ ...sub, text }, start, end, style);
    } 
    if (style.animation === 'Wavycolors') {
      return Wavycolors({ ...sub, text }, start, end);
    } 
    if (style.animation === 'quickfox') {
      if (style.animation2 === 'Shake') {
      const result = alternatingColorsAnimation2(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return alternatingColorsAnimation2({ ...sub, text }, start, end, style);
      }
    }
    if (style.animation === 'Girlboss') {
      if (style.animation2 === 'Shake') {
      const result = Girlboss(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return Girlboss({ ...sub, text }, start, end, style);
      }
    }

    else if (style.animation === 'GreenToRedPair') {
      const result = alternatingColorsPairAnimation(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
    } 
    else if (style.animation === 'hormoziViral') {
      const words = splitSubtitleIntoWords(sub, start, end);
      
      return words.map(({ word, start: wordStart, end: wordEnd }) => {
        const randomColor = generateRandomColor();
        const coloredWord = `{\\c&H${randomColor}&}${word}`;
        
        return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredWord}`;
      });
    } 
    else if ( style.animation === 'quickfox5') {
      if (style.animation2 === 'Shake') {
      const result = revealWords2(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return revealWords2({ ...sub, text }, start, end, style);
      }
    } 
    else if (style.animation === 'ThinToBold') {
      if (style.animation2 === 'Shake') {
      const result = ThinToBold(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return ThinToBold({ ...sub, text }, start, end, style);
      }
    }
    else if (style.animation === 'HormoziViralSentence' || style.animation == "weakGlitch") {
      if (style.animation2 === 'Shake') {
        const result = revealWords(
        { ...sub, text }, 
        start, 
        end, 
        style,
        lastPosition
      );
      lastPosition = result.lastPosition;
      return result.events;
      }
      else {
        return revealWords({ ...sub, text }, start, end, style);
      }
    } else if (style.animation === 'HormoziViralWord' ) {
      return revealWordsOneByOne({ ...sub, text }, start, end, style);
    } 
    
    else {
      // Apply animation override tags
      let animationTags = [];
      if (style.animation !== 'none') {
        const tag = mapAnimationToASS(style.animation, 500, { 
          y: marginV // Use the calculated margin vertical
        });
        if (tag) animationTags.push(tag);
      }

      const overrideTag = animationTags.length > 0 ? `{${animationTags.join('')}}` : '';

      return [`Dialogue: 0,${formatTime(start)},${formatTime(end)},Default,,0,0,0,,${overrideTag}${text}`];
    }
  }).join('\n');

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

const getQualitySettings = (quality) => {
  switch (quality) {
    case 'low':
      return {
        width: 854,
        bitrate: '1M',
        crf: '28',
        colorspace: 'bt709',
        colorPrimaries: 'bt709',
        colorTrc: 'bt709',
        colorRange: 'tv',
        pixelFormat: 'yuv420p'  // Add pixel format
      };
    case 'medium':
      return {
        width: 1280,
        bitrate: '2M',
        crf: '23',
        colorspace: 'bt709',
        colorPrimaries: 'bt709',
        colorTrc: 'bt709',
        colorRange: 'tv',
        pixelFormat: 'yuv420p'
      };
    case 'high':
      return {
        width: 1920,   // 1080p
        bitrate: '2M',
        crf: '18',
        colorspace: 'bt709',
        colorPrimaries: 'bt709',
        colorTrc: 'bt709',
        colorRange: 'tv',
        pixelFormat: 'yuv420p'
      };
    case 'ultra':
      return {
        width: 3840,   // 4K
        bitrate: '8M',
        crf: '16',
        colorspace: 'bt709',
        colorPrimaries: 'bt709',
        colorTrc: 'bt709',
        colorRange: 'tv',
        pixelFormat: 'yuv420p'
      };
    default:
      return {
        width: 1280,   // Default to 720p
        bitrate: '2M',
        crf: '23'
      };
  }
};

// Modify convertLottieToFrames to handle multiple matches
const convertLottieToFrames = async (style, subtitles, videoQuality, videoData) => {
  try {
    const animations = [];
    let wordPositionIndex = 0;
    const processedTimeBlocks = new Set();
    
    const hiddenContainer = document.createElement('div');
    hiddenContainer.style.position = 'fixed';
    hiddenContainer.style.left = '-9999px';
    hiddenContainer.style.top = '-9999px';
    document.body.appendChild(hiddenContainer);
    
    const qualitySettings = getQualitySettings(videoQuality);
    const resolutionWidth = qualitySettings.width;
    
    const getEmojiSize = () => {
      const isSplitVideo = videoData?.videoType === 'split' && videoData?.videos?.length === 2;
      
      switch (resolutionWidth) {
        case 3840: // 4K
          if (isSplitVideo) {
            return style.fontSize * 6; // 2x scale of 1080p split (3 * 2)
          }
          return style.fontSize * 10; // 2x scale of 1080p regular (5 * 2)
        case 1920: // 1080p (base reference)
          if (isSplitVideo) {
            return style.fontSize * 3; // Base size for split
          }
          return style.fontSize * 5; // Base size for regular
        case 1280: // 720p
          if (isSplitVideo) {
            return style.fontSize * 2; // 2/3 scale of 1080p split (3 * 0.67)
          }
          return style.fontSize * 3.3; // 2/3 scale of 1080p regular (5 * 0.67)
        default: // 480p or lower
          if (isSplitVideo) {
            return style.fontSize * 1.5; // 1/2 scale of 1080p split (3 * 0.5)
          }
          return style.fontSize * 2.5; // 1/2 scale of 1080p regular (5 * 0.5)
      }
    };

    const emojiSize = getEmojiSize();
    
    // Sort subtitles by start time to ensure chronological processing
    const sortedSubtitles = [...subtitles].sort((a, b) => a.start - b.start);
    
    for (const sub of sortedSubtitles) {
      // Create a unique key for this time block
      const timeBlockKey = `${sub.start}-${sub.end}`;
      
      // Skip if we've already processed this time block
      if (processedTimeBlocks.has(timeBlockKey)) {
        continue;
      }
      
      const words = sub.text.toLowerCase().split(/\s+/);
      
      // Find the first matching emoji in this subtitle block
      const matchingWord = words.find(word => 
        emojiData.some(emoji => emoji.tags.some(tag => tag.toLowerCase() === word))
      );
      
      if (matchingWord) {
        // Mark this time block as processed
        processedTimeBlocks.add(timeBlockKey);
        
        const matchingEmoji = emojiData.find(emoji => 
          emoji.tags.some(tag => tag.toLowerCase() === matchingWord)
        );
        
        const container = document.createElement('div');
        container.style.width = `${emojiSize}px`;
        container.style.height = `${emojiSize}px`;
        hiddenContainer.appendChild(container);

        const lottiePath = `/lottie/${matchingEmoji.file_name}`;
        
        let lottieData;
        try {
          const response = await fetch(lottiePath);
          if (!response.ok) {
            throw new Error(`Failed to load ${lottiePath}`);
          }
          lottieData = await response.json();
        } catch (err) {
          console.error(`Failed to load Lottie animation from ${lottiePath}, skipping`);
          container.remove();
          continue;
        }

        const animation = lottie.loadAnimation({
          container,
          renderer: 'canvas',
          loop: false,
          autoplay: false,
          animationData: lottieData
        });

        const frames = [];
        const totalFrames = animation.totalFrames;

        for (let i = 0; i < totalFrames; i += 2) {
          animation.goToAndStop(i, true);
          await new Promise(resolve => setTimeout(resolve, 10));
          const canvas = container.querySelector('canvas');
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          frames.push(blob);
        }

        const frameRate = (animation.frameRate || 30) / 2;

        container.remove();

        animations.push({
          frames,
          frameRate,
          totalFrames,
          startTime: sub.start,
          endTime: sub.end,
          tag: matchingWord,
          positionIndex: wordPositionIndex++
        });
      }
    }

    hiddenContainer.remove();
    return animations;
  } catch (err) {
    console.error('Error converting Lottie to frames:', err);
    throw err;
  }
};

const getAlternatingPosition = (index, verticalPosition, verticalOffset, fontSize, animation, videoQuality, videoData) => {
  const isLargeOffset = animation === 'HormoziViralSentence4' || animation === 'GreenToRedPair' || animation === 'ThinToBold';
  
  const qualitySettings = getQualitySettings(videoQuality);
  const resolutionWidth = qualitySettings.width;
  const isSplitVideo = videoData?.videoType === 'split' && videoData?.videos?.length === 2;
  
  // Scale multiplier based on resolution
  const getScaleMultiplier = () => {
    switch (resolutionWidth) {
      case 3840: // 4K
        if (isSplitVideo) {
          return isLargeOffset ? 8 : 3; // 2x scale of 1080p split
        }
        return isLargeOffset ? 8 : 3; // 2x scale of 1080p regular
      case 1920: // 1080p (base reference)
        if (isSplitVideo) {
          return isLargeOffset ? 4 : 1.5; // Base size for split
        }
        return isLargeOffset ? 4 : 1.5; // Base size for regular
      case 1280: // 720p
        if (isSplitVideo) {
          return isLargeOffset ? 2.7 : 1; // 2/3 scale of 1080p split
        }
        return isLargeOffset ? 2.7 : 1; // 2/3 scale of 1080p regular
      default: // 480p or lower
        if (isSplitVideo) {
          return isLargeOffset ? 2 : 0.75; // 1/2 scale of 1080p split
        }
        return isLargeOffset ? 2 : 0.75; // 1/2 scale of 1080p regular
    }
  };

  // Scale font size multiplier based on resolution
  const getFontMultiplier = () => {
    if (fontSize > 37) {
      switch (resolutionWidth) {
        case 3840: // 4K
          return isSplitVideo ? 10 : 20; // 2x scale of 1080p
        case 1920: // 1080p (base reference)
          return isSplitVideo ? 5 : 10;
        case 1280: // 720p
          return isSplitVideo ? 3.3 : 6.7; // 2/3 scale of 1080p
        default: // 480p or lower
          return isSplitVideo ? 2.5 : 5; // 1/2 scale of 1080p
      }
    } else {
      switch (resolutionWidth) {
        case 3840: // 4K
          return isSplitVideo ? 8 : 16; // 2x scale of 1080p
        case 1920: // 1080p (base reference)
          return isSplitVideo ? 4 : 8;
        case 1280: // 720p
          return isSplitVideo ? 2.7 : 5.3; // 2/3 scale of 1080p
        default: // 480p or lower
          return isSplitVideo ? 2 : 4; // 1/2 scale of 1080p
      }
    }
  };

  // Get bottom offset multiplier based on resolution
  const getBottomOffsetMultiplier = () => {
    switch (resolutionWidth) {
      case 3840: // 4K
        return isSplitVideo ? 2.2 : 2.2; // 2x scale of 1080p
      case 1920: // 1080p (base reference)
        return 1.1;
      case 1280: // 720p
        return 0.73; // 2/3 scale of 1080p
      default: // 480p or lower
        return 1.1;
    }
  };

  const multiplier = getScaleMultiplier();
  const newMultiplier = getFontMultiplier() + multiplier;
  const baseOffset = verticalOffset + (fontSize / 1.5);
  const totalOffset = (fontSize * newMultiplier);
  const bottomOffsetMultiplier = getBottomOffsetMultiplier();

  // Scale horizontal spacing based on resolution
  const getHorizontalPosition = (fraction, isRight = false) => {
    // Adjust right-side positions to be more centered for higher resolutions
    if (isRight && resolutionWidth >= 1280) {
      switch (resolutionWidth) {
        case 3840: // 4K
          return `(${fraction * 0.85}*W/4-overlay_w/2)`;
        case 1920: // 1080p
          return `(${fraction * 0.85}*W/3.5-overlay_w/2)`;
        case 1280: // 720p
          return `(${fraction * 0.85}*W/3.25-overlay_w/2)`;
      }
    }
    
    // Default positioning for left side and lower resolutions
    switch (resolutionWidth) {
      case 3840: // 4K
        return `(${fraction}*W/4-overlay_w/2)`;
      case 1920: // 1080p
        return `(${fraction}*W/3.5-overlay_w/2)`;
      case 1280: // 720p
        return `(${fraction}*W/3.25-overlay_w/2)`;
      default: // 480p or other
        return `(${fraction}*W/4-overlay_w/2)`;
    }
  };

  const position = index % 4;
  
  switch (position) {
    case 0: // Top left
      return { 
        x: getHorizontalPosition(1), 
        y: `(H*${(100-verticalPosition)/105}-overlay_h/2-${totalOffset})` 
      };
    case 1: // Top right
      return { 
        x: getHorizontalPosition(3, true), 
        y: `(H*${(100-verticalPosition)/105}-overlay_h/2-${totalOffset})` 
      };
    case 2: // Bottom left
      return { 
        x: getHorizontalPosition(1), 
        y: `(H*${bottomOffsetMultiplier}*(${(93-verticalPosition)/100})-overlay_h/2+${totalOffset})` 
      };
    case 3: // Bottom right
      return { 
        x: getHorizontalPosition(3, true), 
        y: `(H*${bottomOffsetMultiplier}*(${(93-verticalPosition)/100})-overlay_h/2+${totalOffset})` 
      };
    default:
      return { 
        x: getHorizontalPosition(1), 
        y: `(H*${(100-verticalPosition)/100}-overlay_h/2-${totalOffset})` 
      };
  }
};

export default function FFmpegGenerator({
  videoData,
  subtitles = [], // Default to empty array
  subtitleStyle = {
    color: '#FFFFFF',
    backgroundColor: '#00000000',
    textOutlineColor: '#000000',
    fontSize: 50,
    textAlign: 'center',
    textTransform: 'none',
    textOutline: 'none',
    textOutlineWidth: 0,
    verticalPosition: 50,
    fontFamily: 'Luckiest Guy', // Ensure default fontFamily is set
    bold: false,
    italic: false,
    underline: false,
    strikeOut: false,
    shadowColor: '#000000',
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    shadowBlur: 0,
  },
  audioSettings,
  videoFormat, // Supported formats: 'mp4', 'webm', 'mov'
  videoQuality,
  onGenerate,
  audioStatus,
  onCancel, // Add this new prop
  hasLottie, // Add this new prop
}) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputVideo, setOutputVideo] = useState(null);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const ffmpeg = useRef(null);
  const fontLoaded = useRef(false);


  // Add new state for tracking Lottie loading progress
  const [lottieProgress, setLottieProgress] = useState(0);
  const [totalProgress, setTotalProgress] = useState(0);

  const [loadingDots, setLoadingDots] = useState('');

  useEffect(() => {
    let dotsInterval;
    if (isGenerating && totalProgress < 20) {
      dotsInterval = setInterval(() => {
        setLoadingDots(prev => {
          if (prev === '...') return '';
          return prev + '.';
        });
      }, 500); // Adjust speed of dots animation here
    }

    return () => {
      if (dotsInterval) clearInterval(dotsInterval);
    };
  }, [isGenerating, totalProgress]);

  const loadFFmpegInstance = async () => {
    ffmpeg.current = createFFmpeg({
      log: true,
      corePath:
        'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
      wasmPath:
        'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.wasm',
      coreOptions: ['-s', 'USE_PTHREADS=0'],
      arguments: ['-threads', '1'],
      worker: false,
      progress: ({ ratio }) => {
        // FFmpeg progress now accounts for 80% of total progress
        setTotalProgress(Math.round((ratio * 80) + lottieProgress));
      },
    });
    try {
      await ffmpeg.current.load();
      setReady(true);
    } catch (err) {
      console.error('Failed to load FFmpeg:', err);
      setError('Failed to load FFmpeg');
      setIsGenerating(false);
    }
  };

  const loadFont = async () => {
    try {
      // Load both Montserrat variants if using alternatingBoldThinAnimation or ThinToBold
      if (subtitleStyle.animation === 'alternatingBoldThinAnimation' || subtitleStyle.animation === 'ThinToBold') {
        const thinFontResponse = await fetch('/fonts/Montserrat Thin.ttf');
        const boldFontResponse = await fetch('/fonts/Montserrat.ttf');
        
        if (!thinFontResponse.ok || !boldFontResponse.ok) {
          throw new Error('Failed to fetch Montserrat font variants');
        }

        const thinFontData = new Uint8Array(await thinFontResponse.arrayBuffer());
        const boldFontData = new Uint8Array(await boldFontResponse.arrayBuffer());

        try {
          ffmpeg.current.FS('mkdir', '/fonts');
        } catch (err) {
          // Directory might already exist
        }

        ffmpeg.current.FS('writeFile', '/fonts/Montserrat-Thin.ttf', thinFontData);
        ffmpeg.current.FS('writeFile', '/fonts/Montserrat-Black.ttf', boldFontData);
        
        fontLoaded.current = true;
        return;
      }

      // Original font loading logic for other animations
      if (!subtitleStyle.fontFamily) return;

      const fontUrlMap = {
        'Garamond': '/fonts/Garamond.ttf',
        'Courier': '/fonts/Courier.ttf',
        'Segoe UI Emoji': '/fonts/Segoe UI Emoji.ttf',
        'Bungee': '/fonts/bungee.ttf',
        'OpenSansEmoji': '/fonts/OpenSansEmoji.ttf',
        'Noto Color Emoji': '/fonts/NotoColorEmoji.ttf',
        'Luckiest Guy': '/fonts/luckiestguy.ttf',
        'Bodoni Moda': '/fonts/Bodoni Moda.ttf',
        'Erica One': '/fonts/Erica One.ttf',
        'Montserrat': '/fonts/Montserrat.ttf',
        'Montserrat Black': '/fonts/Montserrat Black.ttf',
        'Montserrat Bold': '/fonts/Montserrat Bold.ttf',
        'Montserrat Thin': '/fonts/Montserrat Thin.ttf',   
        'ArialBlack': '/fonts/ArialBlack.ttf',
        'BookmanOldStyle': '/fonts/BookmanOldStyle.ttf',
        'ComicSansMS': '/fonts/ComicSansMS.ttf',
        'Georgia': '/fonts/georgia.ttf',
        'Helvetica': '/fonts/helvetica.ttf',
        'Impact': '/fonts/impact.ttf',
        'Palatino': '/fonts/Palatino.ttf',
        'Sigma': '/fonts/sigmar.ttf',
        'Sora': '/fonts/sora.ttf',
      };

      const fontPath = fontUrlMap[subtitleStyle.fontFamily];
      if (!fontPath) {
        throw new Error(`Font "${subtitleStyle.fontFamily}" not found.`);
      }

      const fontResponse = await fetch(fontPath);
      if (!fontResponse.ok) {
        throw new Error(`Failed to fetch font from "${fontPath}".`);
      }

      const fontArrayBuffer = await fontResponse.arrayBuffer();
      const fontData = new Uint8Array(fontArrayBuffer);

      try {
        ffmpeg.current.FS('mkdir', '/fonts');
      } catch (err) {
      }

      ffmpeg.current.FS(
        'writeFile',
        `/fonts/${subtitleStyle.fontFamily}.ttf`,
        fontData
      );

      fontLoaded.current = true;
    } catch (err) {
      console.error('Error loading font:', err);
      setError('Failed to load the required font for video generation.');
      throw err;
    }
  };

  const cancelGeneration = async () => {
    setIsCancelling(true);
    try {
      if (ffmpeg.current) {
        await ffmpeg.current.exit();
      }
    } catch (err) {
      console.error('Error cancelling FFmpeg process:', err);
    } finally {
      setIsGenerating(false);
      setIsCancelling(false);
      setProgress(0);
      onCancel(); // Call the onCancel prop
    }
  };

  const generateVideo = async () => {
    try {
      setIsGenerating(true);
      setProgress(0);
      setOutputVideo(null);
      setError(null);

      // Get quality settings early in the function
      const qualitySettings = getQualitySettings(videoQuality);
      const fixedWidth = qualitySettings.width;
      const targetFps = 30;

      // Always reinitialize FFmpeg instance
      await loadFFmpegInstance();
      await loadFont();

      const emojiTimings = subtitles.map(sub => {
        const emojiMatch = sub.text.match(/\b[0-9A-F]{4,5}\b/);
        if (emojiMatch) {
          return {
            emoji: emojiMatch[0],
            start: sub.start,
            end: sub.end
          };
        }
        return null;
      }).filter(timing => timing !== null);

      for (const timing of emojiTimings) {
        await loadImage(ffmpeg.current, `${timing.emoji}.png`, `/72/emoji_u${timing.emoji}.png`);
      }

      const assFile = generateASSFile(subtitles, subtitleStyle, setError);
      if (assFile) {
        ffmpeg.current.FS(
          'writeFile',
          'subtitles.ass',
          new TextEncoder().encode(assFile)
        );
      }
      let durationSeconds;
      let primaryVideoIndex = 0;
      if (videoData.videoType === 'single') {
        durationSeconds = videoData.videos[0].duration;
      } else {
        const primaryVideo = videoData.videos.find((video) => video.isPrimary);
        if (!primaryVideo) {
          throw new Error('No primary video selected for split video.');
        }
        durationSeconds = primaryVideo.duration;
        primaryVideoIndex = videoData.videos.indexOf(primaryVideo);
      }

      const loopCounts = videoData.videos.map((video) => {
        if (videoData.videoType === 'split') {
          if (video.isPrimary) {
            return 0;
          } else {
            const loops = Math.ceil(durationSeconds / video.duration) - 1;
            return loops > 0 ? loops : 0;
          }
        }
        return 0; // No loop for single video type
      });

      // FFmpeg Arguments
      const ffmpegArgs = [];

      // Add video inputs
      videoData.videos.forEach((video, index) => {
        if (videoData.videoType === 'split' && !video.isPrimary) {
          ffmpegArgs.push(
            '-stream_loop',
            `${loopCounts[index]}`,
            '-i',
            `input${index + 1}.mp4`
          );
        } else {
          ffmpegArgs.push('-i', `input${index + 1}.mp4`);
        }
      });

      // Parallel operations
      await Promise.all([
        (async () => {
          if (subtitles.length > 0) {
            ffmpeg.current.FS(
              'writeFile',
              'subtitles.ass',
              new TextEncoder().encode(assFile)
            );
          }
        })(),
        (async () => {
          const writeVideos = videoData.videos.map(async (video, index) => {
            const inputFileName = `input${index + 1}.mp4`;
            if (video.file) {
              const data = await fetchFile(video.file);
              ffmpeg.current.FS('writeFile', inputFileName, data);
            } else if (video.url) {
              const response = await fetch(video.url);
              if (!response.ok)
                throw new Error(`Failed to fetch video from ${video.url}`);
              const arrayBuffer = await response.arrayBuffer();
              const binaryData = new Uint8Array(arrayBuffer);
              ffmpeg.current.FS('writeFile', inputFileName, binaryData);
            }
          });
          await Promise.all(writeVideos);
        })(),
      ]);

      let filterComplex = '';
      const inputs = videoData.videos.length;
      const cropFilters = [];
      const scaledInputs = [];

      for (let i = 0; i < inputs; i++) {
        const video = videoData.videos[i];
        const crop = video.crop || { width: 100, height: 100, x: 0, y: 0 };
        const cropW = Math.round((video.width * crop.width) / 100);
        const cropH = Math.round((video.height * crop.height) / 100);
        const cropX = Math.round((video.width * crop.x) / 100);
        const cropY = Math.round((video.height * crop.y) / 100);

        const croppedLabel = `cropped${i}`;
        cropFilters.push(
          `[${i}:v]crop=${cropW}:${cropH}:${cropX}:${cropY}[${croppedLabel}]`
        );

        // For split videos, adjust the scale width based on the number of videos
        let scaleWidth = videoData.videoType === 'split' ? Math.round(fixedWidth / 2) : fixedWidth;
        
        // Ensure width is even by rounding down to nearest even number
        scaleWidth = Math.floor(scaleWidth / 2) * 2;
        
        scaledInputs.push(
          `[${croppedLabel}]scale=${scaleWidth}:-2:flags=lanczos,fps=${targetFps}[scaled${i}]`
        );
      }

      filterComplex += cropFilters.join('; ') + '; ' + scaledInputs.join('; ');

      // Modify the filter_complex construction
      if (inputs === 2 && videoData.joinType === 'vertical' && videoData.aspectRatio === '9:16' && videoData.videoType === 'split') {
        filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;

        // Calculate padding
        filterComplex += `; [v_stack]pad=iw:ih+1082:0:541:black[v_padded]`;

        if (subtitles.length > 0) {
          filterComplex += `; [v_padded]ass=subtitles.ass:fontsdir=./fonts[v_with_subs]`;
        } else {
          filterComplex += `; [v_padded]format=yuv420p[v_with_subs]`;
        }
      } else {
        // Existing logic for other cases
        if (inputs === 2) {
          const joinType = videoData.joinType;
          if (joinType === 'vertical') {
            filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;
          } else if (joinType === 'horizontal') {
            filterComplex += `; [scaled0][scaled1]vstack=inputs=2[v_stack]`;
          } else {
            filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;
          }
          if (subtitles.length > 0) {
            filterComplex += `; [v_stack]ass=subtitles.ass:fontsdir=./fonts[v_with_subs]`;
          } else {
            filterComplex += `; [v_stack]format=yuv420p[v_with_subs]`;
          }
        } else {
          // For single video input
          if (subtitles.length > 0) {
            filterComplex += `; [scaled0]ass=subtitles.ass:fontsdir=./fonts[v_with_subs]`;
          } else {
            filterComplex += `; [scaled0]format=yuv420p[v_with_subs]`;
          }
        }
      }

      // Only process Lottie if hasLottie is true AND we have animations
      if (hasLottie) {
        const lottieAnimations = await convertLottieToFrames(
          subtitleStyle, 
          subtitles, 
          videoQuality,
          videoData  // Add videoData here
        );
        
        if (lottieAnimations.length > 0) {
          // Write all frame sequences to FFmpeg
          for (let animIndex = 0; animIndex < lottieAnimations.length; animIndex++) {
            const animation = lottieAnimations[animIndex];
            
            // Create frame list for this animation
            const frameList = animation.frames.map((_, index) => {
              return `file 'lottie_${animIndex}_${index.toString().padStart(4, '0')}.png'`;
            }).join('\n');
            
            ffmpeg.current.FS('writeFile', `frames_${animIndex}.txt`, frameList);

            // Write frames for this animation
            for (let i = 0; i < animation.frames.length; i++) {
              const frameData = new Uint8Array(await animation.frames[i].arrayBuffer());
              ffmpeg.current.FS('writeFile', `lottie_${animIndex}_${i.toString().padStart(4, '0')}.png`, frameData);
            }

            // Add frame sequence input
            ffmpegArgs.push(
              '-f', 'concat',
              '-safe', '0',
              '-stream_loop', '-1',
              '-r', animation.frameRate.toString(),
              '-i', `frames_${animIndex}.txt`
            );
          }

          // Update filter complex to handle multiple overlays
          let currentInput = '[v_with_subs]';
          
          lottieAnimations.forEach((animation, index) => {
            const nextInput = index === lottieAnimations.length - 1 ? '[v_with_lottie]' : `[v_with_lottie_${index}]`;
            const verticalOffset = 120 + subtitleStyle.fontSize * 2;
            
            const position = getAlternatingPosition(
              animation.positionIndex,
              subtitleStyle.verticalPosition, 
              verticalOffset,
              subtitleStyle.fontSize,
              subtitleStyle.animation,
              videoQuality,
              videoData
            );

            filterComplex += `; [${inputs + index}:v]setpts=PTS-STARTPTS+${animation.startTime}/TB[lottie_timed_${index}];`;
            filterComplex += `${currentInput}[lottie_timed_${index}]overlay=${position.x}:${position.y}:` +
              `enable='between(t,${animation.startTime},${animation.endTime})'${nextInput}`;
            
            currentInput = nextInput;
          });

          // Add final format conversion
          filterComplex += '; [v_with_lottie]format=yuv420p[v_final]';
        } else {
          // No Lottie animations found, use regular output
          filterComplex += '; [v_with_subs]format=yuv420p[v_final]';
        }
      } else {
        filterComplex += '; [v_with_subs]format=yuv420p[v_final]';
      }

      // Add emoji inputs after Lottie frames
      emojiTimings.forEach(timing => {
        ffmpegArgs.push('-i', `${timing.emoji}.png`);
      });

      let audioFilterComplex = '';
      let containsAudio = false;
      let audioInputs = [];

      videoData.videos.forEach((video, index) => {
        const hasAudio = audioStatus[index] || false;
        const isMuted = video.muted || false;
        
        console.log(`Video ${index + 1}: Has Audio: ${hasAudio}, Is Muted: ${isMuted}`);
        
        if (hasAudio) {
          if (!isMuted) {
            containsAudio = true;
          }
          audioInputs.push(index);
        }
      });

      console.log('containsAudio:', containsAudio);
      console.log('Audio Inputs:', audioInputs);

      if (audioInputs.length > 0) {
        audioFilterComplex = audioInputs.map((index) => {
          const isMuted = videoData.videos[index].muted || false;
          return `[${index}:a]${isMuted ? 'volume=0' : 'volume=1'}[a${index}_out]`;
        }).join('; ');

        if (audioInputs.length > 1) {
          audioFilterComplex += `; ${audioInputs.map(index => `[a${index}_out]`).join('')}amix=inputs=${audioInputs.length}:duration=longest[a_final]`;
        } else {
          audioFilterComplex += `; [a${audioInputs[0]}_out]aformat=fltp:44100:stereo[a_final]`;
        }
      }

      let combinedFilterComplex = filterComplex;
      if (audioFilterComplex) {
        combinedFilterComplex += `; ${audioFilterComplex}`;
      }

      let outputExtension = 'mp4';
      let outputCodec = {
        video: 'libx264',
        audio: 'aac',
      };

      if (videoFormat === 'webm') {
        outputExtension = 'webm';
        outputCodec.video = 'libvpx';
        outputCodec.audio = 'libvorbis';
      } else if (videoFormat === 'mov') {
        outputExtension = 'mov';
        outputCodec.video = 'prores_ks'; 
        outputCodec.audio = 'aac'; 
      }
      console.log('containsAudio:', containsAudio);

      ffmpegArgs.push(
        '-filter_complex',
        combinedFilterComplex,
        '-map',
        '[v_final]'
      );

      if (audioInputs.length > 0) {
        ffmpegArgs.push('-map', '[a_final]');
        ffmpegArgs.push('-c:a', outputCodec.audio, '-b:a', '192k');
      } else {
        ffmpegArgs.push('-an'); 
      }

      ffmpegArgs.push(
        '-r',
        `${targetFps}`,
        '-vsync',
        '2',
        '-c:v',
        outputCodec.video
      );

      // Add quality-specific parameters
      if (outputCodec.video === 'libx264') {
        ffmpegArgs.push(
          '-b:v', qualitySettings.bitrate,
          '-crf', qualitySettings.crf,
          '-preset', 'ultrafast',
          '-pix_fmt', qualitySettings.pixelFormat,  // Add pixel format
          '-colorspace', qualitySettings.colorspace,
          '-color_primaries', qualitySettings.colorPrimaries,
          '-color_trc', qualitySettings.colorTrc,
          '-color_range', qualitySettings.colorRange,
          '-x264opts', `colorprim=${qualitySettings.colorPrimaries}:transfer=${qualitySettings.colorTrc}:colormatrix=${qualitySettings.colorspace}`
        );
      } else if (outputCodec.video === 'libvpx') {
        ffmpegArgs.push(
          '-b:v', qualitySettings.bitrate,
          '-crf', qualitySettings.crf,
          '-pix_fmt', qualitySettings.pixelFormat,  // Add pixel format
          '-colorspace', qualitySettings.colorspace,
          '-color_primaries', qualitySettings.colorPrimaries,
          '-color_trc', qualitySettings.colorTrc,
          '-color_range', qualitySettings.colorRange
        );
      } else if (outputCodec.video === 'prores_ks') {
        ffmpegArgs.push(
          '-profile:v',
          '3',  // High quality ProRes
          '-vendor',
          'apl0',
          '-bits_per_mb',
          '8000'
        );
      }

      ffmpegArgs.push(
        '-threads',
        '1',
        '-t',
        durationSeconds.toString(),
        `output.${outputExtension}`
      );

      // Modify the ffmpeg.run call to check for cancellation
      await new Promise((resolve, reject) => {
        ffmpeg.current.run(...ffmpegArgs)
          .then(resolve)
          .catch(reject);

        // Check for cancellation
        const cancelCheck = setInterval(() => {
          if (isCancelling) {
            clearInterval(cancelCheck);
            ffmpeg.current.exit();
            reject(new Error('Generation cancelled'));
          }
        }, 100);
      });

      const data = ffmpeg.current.FS('readFile', `output.${outputExtension}`);
      const videoBlob = new Blob([data.buffer], {
        type: `video/${outputExtension}`,
      });
      const videoUrl = URL.createObjectURL(videoBlob);
      setOutputVideo(videoUrl);
      onGenerate(videoUrl);
      setIsGenerating(false);
    } catch (err) {
      if (err.message === 'Generation cancelled') {
        console.log('Video generation was cancelled');
      } else {
        console.error('Error generating video:', err);
        setError(`Error generating video: ${err.message}`);
      }
    } finally {
      setIsGenerating(false);
      setIsCancelling(false);
    }
  };

  return (
    <div className="space-y-4 flex flex-col items-center ">
      {!isGenerating && !outputVideo && (
        <button
          onClick={generateVideo}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center gap-2"
        >
          Generate Video
          <FaPlay style={{ width: '14px', height: '14px', marginLeft: '4px',  }} />
        </button>
      )}
      {isGenerating && (
        <div className="w-full px-1">
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${totalProgress}%` }}
            ></div>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {totalProgress < 20 
              ? `Loading animations keep the window open might take a few minutes ${loadingDots}`
              : 'Generating video...'}
          </div>
          <button
            onClick={cancelGeneration}
            className="mt-2 px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      )}
      {/* Comment out error display */}
      {/* {error && <div className="text-red-500">{error}</div>} */}
      {outputVideo && <div></div>}
    </div>
  );
}