import React, { useState, useRef } from 'react';
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
import { FiDownload } from 'react-icons/fi';

// Add this at the top of your file, outside of any function
let colorIndex = 0;

const convertColorToASS = (color) => {
  if (color.startsWith('#')) {
    let hex = color.replace('#', '');

    if (hex.length !== 6) {
      throw new Error('Invalid HEX color format. Expected #RRGGBB.');
    }

    const RR = hex.slice(0, 2);
    const GG = hex.slice(2, 4);
    const BB = hex.slice(4, 6);

    return `&H00${BB}${GG}${RR}&`;
  } else if (color.startsWith('rgba')) {
    // Handle RGBA format
    const rgbaMatch = color.match(
      /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(\d*\.?\d+))?\s*\)$/
    );

    if (!rgbaMatch) {
      throw new Error('Invalid RGBA color format. Expected rgba(r, g, b, a).');
    }

    const r = parseInt(rgbaMatch[1], 10);
    const g = parseInt(rgbaMatch[2], 10);
    const b = parseInt(rgbaMatch[3], 10);
    let a = 1; // Default alpha

    if (rgbaMatch[4] !== undefined) {
      a = parseFloat(rgbaMatch[4]);
      if (isNaN(a) || a < 0 || a > 1) {
        throw new Error(
          'Invalid alpha value in RGBA color. Expected a number between 0 and 1.'
        );
      }
    }

    // Convert alpha from [0,1] to [00, FF], inverted for ASS (00 is opaque, FF is transparent)
    const AA = (255 - Math.round(a * 255)).toString(16).padStart(2, '0');

    // Convert RGB to HEX
    const RR = r.toString(16).padStart(2, '0').toUpperCase();
    const GG = g.toString(16).padStart(2, '0').toUpperCase();
    const BB = b.toString(16).padStart(2, '0').toUpperCase();

    return `&H${AA}${BB}${GG}${RR}&`;
  } else {
    throw new Error(
      'Unsupported color format. Please use HEX (#RRGGBB) or RGBA (rgba(r, g, b, a)) formats.'
    );
  }
};

// Helper function to map textAlign to ASS Alignment numbers
const mapTextAlignToASSAlignment = (textAlign) => {
  switch (textAlign) {
    case 'left':
      return '1'; // Bottom Left
    case 'center':
      return '2'; // Bottom Center
    case 'right':
      return '3'; // Bottom Right
    default:
      return '2'; // Default to Bottom Center if undefined
  }
};

// Helper function to map animation to ASS override tags
const mapAnimationToASS = (animation, duration, startTime) => {
  switch (animation) {
    case 'fadeIn':
      return `\\fad(${duration},0)`;
    case 'fadeOut':
      return `\\fad(0,${duration})`;
    case 'slideIn':
      return `\\move(0,${startTime.y},1280,${startTime.y},0,${duration})`; // Slide from left
    case 'slideOut':
      return `\\move(1280,${startTime.y},0,${startTime.y},0,${duration})`; // Slide to left
    case 'bounce':
      return `\\t(0,${duration},\\frz20\\frz0)`; // Simple bounce effect
    case 'zoomIn':
      return `\\t(0,${duration},\\fscx0\\fscy0\\fscx100\\fscy100)`; // Zoom in from 0% to 100%
    case 'rotateIn':
      return `\\t(0,${duration},\\frz360\\frz0)`; // Rotate 360 degrees
    case 'flipIn':
      return `\\t(0,${duration},\\fscx0\\fscx100)`; // Flip horizontally
    case 'shakeX':
      return `\\t(0,${duration},\\fscx80\\fscx120\\fscx100)`; // Shake horizontally
    case 'shakeY':
      return `\\t(0,${duration},\\fscy80\\fscy120\\fscy100)`; // Shake vertically
    case 'rubberBand':
      return `\\t(0,${duration / 2},\\fscx110\\fscy90)\\t(${duration / 2},${duration},\\fscx100\\fscy100)`; // Rubber band effect
    case 'swing':
      return `\\t(0,${duration / 4},\\frz20)\\t(${duration / 4},${duration / 2},\\frz-20)\\t(${duration / 2},${duration},\\frz0)`; // Swing effect
    case 'tada':
      return `\\t(0,${duration / 3},\\fscx120\\fscy120\\frz5)\\t(${duration / 3},${(duration * 2) / 3},\\fscx80\\fscy80\\frz-5)\\t(${(duration * 2) / 3},${duration},\\fscx100\\fscy100\\frz0)`; // Tada effect
    case 'wobble':
      return `\\t(0,${duration / 5},\\frz15)\\t(${duration / 5},${(duration * 2) / 5},\\frz-12)\\t(${(duration * 2) / 5},${(duration * 3) / 5},\\frz9)\\t(${(duration * 3) / 5},${(duration * 4) / 5},\\frz-6)\\t(${(duration * 4) / 5},${duration},\\frz0)`; // Wobble effect
    case 'jello':
      return `\\t(0,${duration / 6},\\fscx116\\fscy84)\\t(${duration / 6},${duration / 3},\\fscx92\\fscy108)\\t(${duration / 3},${duration / 2},\\fscx104\\fscy96)\\t(${duration / 2},${(duration * 2) / 3},\\fscx98\\fscy102)\\t(${(duration * 2) / 3},${(duration * 5) / 6},\\fscx101\\fscy99)\\t(${(duration * 5) / 6},${duration},\\fscx100\\fscy100)`; // Jello effect
    case 'glitch':
      return `\\t(0,${duration},\\fscx100\\fscy100\\fsp10\\fsp-10\\fsp0)`; // Simple glitch effect
    case 'typewriter':
      return `\\k${duration}`; // Typewriter effect (requires additional processing in subtitle generation)
    case 'neonPulse':
      return `\\t(0,${duration / 2},\\3c&HFFFFFF&\\bord5)\\t(${duration / 2},${duration},\\3c&H000000&\\bord2)`; // Neon pulse effect
    default:
      return '';
  }
};

const formatTime = (seconds) => {
  const pad = (num) => num.toString().padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 100);
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(ms)}`;
};

// New function to split subtitle text into words
const splitSubtitleIntoWords = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const duration = end - start;
  const timePerWord = duration / words.length;

  return words.map((word, index) => ({
    word,
    start: start + index * timePerWord,
    end: start + (index + 1) * timePerWord,
  }));
};
const revealWords = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;

  return words
    .map((word, index) => {
      const wordStart = start + index * timePerWord;
      const wordEnd = start + (index + 1) * timePerWord;

      const visibleWords = words.slice(0, index).join(' ');
      let newWord;

      if (style && style.animation === 'HormoziViralSentence') {
        const randomColor = generateRandomColor();
        newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${randomColor}&}${word}`;
      } else if (style && style.animation === 'quickfox') {
        const yellowColor = 'rgba(248, 231, 28, 1)'; // Yellow color in RGBA format
        const yellowColorASS = convertColorToASS(yellowColor);
      } else {
        newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)}${word}`;
      }

      return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${visibleWords}${visibleWords ? ' ' : ''}${newWord}`;
    })
    .join('\n');
};
// New function to display words one by one without opacity
const displayWords = (subtitle, start, end) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;

  return words
    .map((_, index) => {
      const sentenceUpToNow = words.slice(0, index + 1).join(' ');
      const wordStart = start + index * timePerWord;
      const wordEnd = start + (index + 1) * timePerWord;

      // Use \t tag to instantly change from invisible to visible
      return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,{\\alpha&HFF&\\t(0,1,\\alpha&H00&)}${sentenceUpToNow}`;
    })
    .join('\n');
};

// New function to reveal words one by one
const revealWordsOneByOne = (subtitle, start, end, style) => {
  const words = subtitle.text.split(' ');
  const totalDuration = end - start;
  const timePerWord = totalDuration / words.length;

  return words
    .map((word, index) => {
      const wordStart = start + index * timePerWord;
      const wordEnd = start + (index + 1) * timePerWord;

      let newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)}${word}`;

      if (style && style.animation === 'HormoziViralSentence') {
        const orderedColor = generateRandomColor();
        newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${orderedColor}&}${word}`;
      } else if (style && style.animation === 'quickfox') {
        const yellowColor = 'rgba(248, 231, 28, 1)';
        const yellowColorASS = convertColorToASS(yellowColor);
        newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${yellowColorASS}}${word}`;
      } else if (style && style.animation === 'HormoziViralWord') {
        const randomColor = generateRandomColor();
        newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c&H${randomColor}&}${word}`;
      } else if (style && style.animation === 'quickfox4') {
        const yellowColor = 'rgba(248, 231, 28, 1)';
        const yellowColorASS = convertColorToASS(yellowColor);
        newWord = `{\\alpha&HFF&\\t(0,100,\\alpha&H00&)\\c${yellowColorASS}}${word}`;
      }
      return `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${newWord}`;
    })
    .join('\n');
};

// Function to generate a sequence of alternating colors based on the number of words
const generateColorSequence = (wordCount) => {
  const colors = ['FF0000', '00FF00', '0000FF', 'FFFF00', 'FF00FF', '00FFFF']; // Hex codes for Red, Green, Blue, Yellow, Magenta, Cyan
  return Array(wordCount)
    .fill()
    .map((_, i) => colors[i % colors.length]);
};

// Function to create the alternating colors animation
// Takes in a subtitle object, start and end times for the animation
const alternatingColorsAnimation = (subtitle, start, end) => {
  // Split the subtitle text into individual words
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; // Total animation duration
  const timePerWord = totalDuration / words.length; // Time each word will take to change color

  // Generate a color sequence for the number of words
  const colors = generateColorSequence(words.length);

  let events = []; // To store the generated ASS dialogue events

  // Loop through each word and create color-changing events
  words.forEach((word, index) => {
    const wordStart = start + index * timePerWord; // When the color change for this word should start
    const wordEnd = start + (index + 1) * timePerWord; // When this word's color change ends

    // Convert the generated hex color to ASS format (\c&HBBGGRR&)
    const colorASS = convertColorToASS(`#${colors[index]}`);
    const whiteASS = convertColorToASS('#FFFFFF'); // Reset to white after the word changes color

    // Create the ASS-formatted text where only the current word changes color
    // We wrap the current word in ASS tags for color change, while others remain default
    const coloredText = words
      .map(
        (w, i) => (i === index ? `{\\c${colorASS}}${w}{\\c${whiteASS}}` : w) // Apply color to the current word
      )
      .join(' '); // Join the words back into a sentence with spaces

    // Create the event for the time this word is colored
    events.push(
      `Dialogue: 0,${formatTime(wordStart)},${formatTime(wordEnd)},Default,,0,0,0,,${coloredText}`
    );
  });

  return events.join('\n'); // Return the events formatted as a string for the ASS file
};

// Function to create the alternating colors animation for pairs of words
const alternatingColorsPairAnimation = (subtitle, start, end) => {
  // Split the subtitle text into individual words
  const words = subtitle.text.split(' ');
  const totalDuration = end - start; // Total animation duration
  const wordPairs = [];

  // Group words into pairs
  for (let i = 0; i < words.length; i += 2) {
    if (i + 1 < words.length) {
      wordPairs.push(words[i] + ' ' + words[i + 1]);
    } else {
      wordPairs.push(words[i]); // Handle odd number of words
    }
  }

  const timePerPair = totalDuration / wordPairs.length; // Time each pair will take to change color

  // Generate a color sequence for the number of pairs
  const colors = generateColorSequence(wordPairs.length);

  let events = []; // To store the generated ASS dialogue events

  // Loop through each pair and create color-changing events
  wordPairs.forEach((pair, index) => {
    const pairStart = start + index * timePerPair; // When the color change for this pair should start
    const pairEnd = start + (index + 1) * timePerPair; // When this pair's color change ends

    // Convert the generated hex color to ASS format (\c&HBBGGRR&)
    const colorASS = convertColorToASS(`#${colors[index]}`);
    const whiteASS = convertColorToASS('#FFFFFF'); // Reset to white after the pair changes color

    // Create the ASS-formatted text where only the current pair changes color
    const coloredText = wordPairs
      .map(
        (w, i) => (i === index ? `{\\c${colorASS}}${w}{\\c${whiteASS}}` : w) // Apply color to the current pair
      )
      .join(' '); // Join the pairs back into a sentence with spaces

    // Create the event for the time this pair is colored
    events.push(
      `Dialogue: 0,${formatTime(pairStart)},${formatTime(pairEnd)},Default,,0,0,0,,${coloredText}`
    );
  });

  return events.join('\n'); // Return the events formatted as a string for the ASS file
};

// Modify the generateASSFile function to accept setError as a parameter
const generateASSFile = (subtitles, style, setError) => {
  if (subtitles.length === 0) return null; // Skip if no subtitles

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
  const marginV = Math.round((720 * style.verticalPosition) / 100);

  const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${style.fontFamily},${style.fontSize},${fontColorASS},&H000000FF&,${outlineColorASS},${bgColorASS},0,0,0,0,100,100,0,0,1,${style.textOutlineWidth * 2},2,${alignment},10,10,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = subtitles
    .flatMap((sub) => {
      const start = sub.start;
      const end = sub.end;
      let text = sub.text;

      // Remove hex codes from the text
      text = text.replace(/\b[0-9A-F]{4,5}\b/g, '');

      if (style.textTransform === 'uppercase') text = text.toUpperCase();
      else if (style.textTransform === 'lowercase') text = text.toLowerCase();

      if (style.animation === 'HormoziViralSentence2') {
        return alternatingColorsAnimation({ ...sub, text }, start, end);
      } else if (style.animation === 'GreenToRedPair') {
        return alternatingColorsPairAnimation({ ...sub, text }, start, end);
      } else if (style.animation === 'hormoziViral') {
        const words = splitSubtitleIntoWords(sub, start, end);

        return words.map(({ word, start: wordStart, end: wordEnd }) => {
          const randomColor = generateRandomColor();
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

// Utility to keep track of loaded images
const loadedImages = new Set();

// Function to load an image by name
const loadImage = async (ffmpeg, name, path) => {
  try {
    // Check if the image is already loaded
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

export default function FFmpegGenerator({
  videoData,
  subtitles = [], // Default to empty array
  subtitleStyle = {
    color: '#FFFFFF',
    backgroundColor: '#00000000',
    textOutlineColor: '#000000',
    fontSize: 64,
    textAlign: 'center',
    textTransform: 'none',
    textOutline: 'outline',
    textOutlineWidth: 2,
    verticalPosition: 50,
    fontFamily: 'ArialBlack', // Ensure default fontFamily is set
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
}) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputVideo, setOutputVideo] = useState(null);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);
  const ffmpeg = useRef(null);
  const fontLoaded = useRef(false);

  console.log('FFmpeg32 audio status:', audioStatus);

  const loadFFmpegInstance = async () => {
    ffmpeg.current = createFFmpeg({
      log: true,
      corePath:
        'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js',
      wasmPath:
        'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.wasm',
      // Disable WebWorkers
      coreOptions: ['-s', 'USE_PTHREADS=0'],
      // Ensure threads are set to 1
      arguments: ['-threads', '1'],
      worker: false,
      progress: ({ ratio }) => setProgress(Math.round(ratio * 100)),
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
      if (!subtitleStyle.fontFamily) return;

      const fontUrlMap = {
        Garamond: '/fonts/Garamond.ttf',
        Courier: '/fonts/Courier.ttf',
        'Segoe UI Emoji': '/fonts/Segoe UI Emoji.ttf',
        Bungee: '/fonts/bungee.ttf',
        OpenSansEmoji: '/fonts/OpenSansEmoji.ttf',
        'Noto Color Emoji': '/fonts/NotoColorEmoji.ttf',
        'Luckiest Guy': '/fonts/luckiestguy.ttf',
        ArialBlack: '/fonts/ArialBlack.ttf',
        BookmanOldStyle: '/fonts/BookmanOldStyle.ttf',
        ComicSansMS: '/fonts/ComicSansMS.ttf',
        Georgia: '/fonts/georgia.ttf',
        Helvetica: '/fonts/helvetica.ttf',
        Impact: '/fonts/impact.ttf',
        Palatino: '/fonts/Palatino.ttf',
        Sigma: '/fonts/sigmar.ttf',
        Sora: '/fonts/sora.ttf',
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
      } catch (err) {}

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

  const cancelGeneration = () => {
    if (ffmpeg.current) {
      ffmpeg.current.exit();
      setIsCancelled(true);
      setIsGenerating(false);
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
      setIsCancelled(false);

      // Load FFmpeg if not already loaded
      if (!ffmpeg.current) {
        await loadFFmpegInstance();
      }

      // Load the selected font
      await loadFont();

      // Parse subtitle timings for emojis
      const emojiTimings = subtitles
        .map((sub) => {
          const emojiMatch = sub.text.match(/\b[0-9A-F]{4,5}\b/);
          if (emojiMatch) {
            return {
              emoji: emojiMatch[0],
              start: sub.start,
              end: sub.end,
            };
          }
          return null;
        })
        .filter((timing) => timing !== null);

      // Load emoji images
      for (const timing of emojiTimings) {
        await loadImage(
          ffmpeg.current,
          `${timing.emoji}.png`,
          `/emojispng/${timing.emoji}.png`
        );
      }

      // Generate ASS file with hex codes removed
      const assFile = generateASSFile(subtitles, subtitleStyle, setError);
      if (assFile) {
        ffmpeg.current.FS(
          'writeFile',
          'subtitles.ass',
          new TextEncoder().encode(assFile)
        );
      }
      // Determine duration based on primary video or single video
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

      // Calculate loop counts for secondary videos
      const loopCounts = videoData.videos.map((video) => {
        if (videoData.videoType === 'split') {
          if (video.isPrimary) {
            return 0; // No loop for primary video
          } else {
            // Calculate how many times to loop the secondary video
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

      // Construct filter_complex for video
      let filterComplex = '';
      const inputs = videoData.videos.length;
      const cropFilters = [];
      const scaledInputs = [];
      const fixedWidth = 720;
      const targetFps = 30; // Define target frame rate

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

        // Apply stream_loop via -stream_loop, so no need for loop filter here
        scaledInputs.push(
          `[${croppedLabel}]scale=${fixedWidth}:-2,fps=${targetFps}[scaled${i}]`
        );
      }

      filterComplex += cropFilters.join('; ') + '; ' + scaledInputs.join('; ');

      // Modify the filter_complex construction
      if (
        inputs === 2 &&
        videoData.joinType === 'vertical' &&
        videoData.aspectRatio === '9:16' &&
        videoData.videoType === 'split'
      ) {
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

      // Modify the image overlay part of the filter complex
      if (emojiTimings.length > 0) {
        let lastOutput = 'v_with_subs';
        emojiTimings.forEach((timing, index) => {
          const imageSize = subtitleStyle.fontSize * 1.5;
          const verticalPosition = Math.round(
            (720 * subtitleStyle.verticalPosition) / 100
          );

          filterComplex +=
            `; [${inputs + index}:v]scale=${imageSize}:${imageSize}[scaled_image${index}]; ` +
            `[${lastOutput}][scaled_image${index}]overlay=(main_w-overlay_w)/2:${870 - verticalPosition}:` +
            `enable='between(t,${timing.start},${timing.end})'[v_with_emoji${index}]`;

          lastOutput = `v_with_emoji${index}`;
        });

        filterComplex += `; [${lastOutput}]format=yuv420p[v_final]`;
      } else {
        filterComplex += `; [v_with_subs]format=yuv420p[v_final]`;
      }

      // **Modified Audio Filtering Logic Starts Here**
      let audioFilterComplex = '';
      let containsAudio = false;
      let audioInputs = [];

      // Check if at least one video has audio and is not muted
      videoData.videos.forEach((video, index) => {
        const hasAudio = audioStatus[index] || false;
        const isMuted = video.muted || false;

        console.log(
          `Video ${index + 1}: Has Audio: ${hasAudio}, Is Muted: ${isMuted}`
        );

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
        audioFilterComplex = audioInputs
          .map((index) => {
            const isMuted = videoData.videos[index].muted || false;
            return `[${index}:a]${isMuted ? 'volume=0' : 'volume=1'}[a${index}_out]`;
          })
          .join('; ');

        if (audioInputs.length > 1) {
          audioFilterComplex += `; ${audioInputs.map((index) => `[a${index}_out]`).join('')}amix=inputs=${audioInputs.length}:duration=longest[a_final]`;
        } else {
          audioFilterComplex += `; [a${audioInputs[0]}_out]aformat=fltp:44100:stereo[a_final]`;
        }
      }

      // Combine video and audio filter_complex
      let combinedFilterComplex = filterComplex;
      if (audioFilterComplex) {
        combinedFilterComplex += `; ${audioFilterComplex}`;
      }

      // Determine output format-specific parameters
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
        outputCodec.video = 'prores_ks'; // Example codec for MOV
        outputCodec.audio = 'aac'; // AAC is commonly supported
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
        ffmpegArgs.push('-an'); // No audio
      }

      ffmpegArgs.push(
        '-r',
        `${targetFps}`,
        '-vsync',
        '2',
        '-c:v',
        outputCodec.video,
        '-preset',
        'ultrafast',
        '-threads',
        '1',
        '-t',
        durationSeconds.toString(),
        `output.${outputExtension}`
      );

      // Modify ffmpeg arguments to include all emoji images
      emojiTimings.forEach((timing) => {
        ffmpegArgs.push('-i', `${timing.emoji}.png`);
      });

      // Modify the ffmpeg.run to check for cancellation
      const runPromise = ffmpeg.current.run(...ffmpegArgs);

      // Create a cancellation promise
      const cancelPromise = new Promise((_, reject) => {
        const checkCancellation = setInterval(() => {
          if (isCancelled) {
            clearInterval(checkCancellation);
            reject(new Error('Video generation cancelled'));
          }
        }, 100);
      });

      // Race between the run promise and the cancellation promise
      await Promise.race([runPromise, cancelPromise]);

      if (!isCancelled) {
        const data = ffmpeg.current.FS('readFile', `output.${outputExtension}`);
        const videoBlob = new Blob([data.buffer], {
          type: `video/${outputExtension}`,
        });
        const videoUrl = URL.createObjectURL(videoBlob);
        setOutputVideo(videoUrl);
        onGenerate(videoUrl);
        setIsGenerating(false);
      }
    } catch (err) {
      if (err.message === 'Video generation cancelled') {
        setError('Video generation cancelled');
      } else {
        console.error('Error generating video:', err);
        setError(`Error generating video: ${err.message}`);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-4">
      {!isGenerating && (
        <button
          onClick={generateVideo}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          Generate Video with FFmpeg
        </button>
      )}
      {isGenerating && (
        <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
          <div
            className="bg-blue-600 h-2.5 rounded-full"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      )}
      {isGenerating && (
        <button
          onClick={cancelGeneration}
          className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200"
        >
          Cancel Video Generation
        </button>
      )}
      {error && <div className="text-red-500">{error}</div>}
      {outputVideo && <div></div>}
    </div>
  );
}

const generateRandomColor = () => {
  const colors = [
    'FF0000', // Red
    '30FF30', // Specified shade of green
    '0000FF', // Blue
  ];
  const color = colors[colorIndex];
  colorIndex = (colorIndex + 1) % colors.length; // Move to next color, loop back to start if needed

  // Convert from RGB to BGR for ASS format
  return color.match(/.{2}/g).reverse().join('');
};
