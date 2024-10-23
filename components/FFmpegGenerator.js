import React, { useState, useRef, useEffect } from 'react';
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
import { FiDownload, FiX } from 'react-icons/fi';
import { mapAnimationToASS } from '../utils/mapAnimationToASS';
import {
  splitSubtitleIntoWords,
  revealWords,
  displayWords,
  revealWordsOneByOne,
  generateColorSequence,
  alternatingColorsAnimation,
  alternatingColorsPairAnimation,
  TrendingAli,
  triColorChar,
  Wavycolors,
} from '../utils/ffmpegCustomAnimations';
import { formatTime } from '../utils/timeUtils';
import { convertColorToASS } from '../utils/colorUtils';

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

const generateASSFile = (subtitles, style, setError, videoQuality, videoData) => {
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
    const scaleFactor = baseWidth / 1420; // Base scaling on the actual video width
    finalFontSize = Math.round(style.fontSize * scaleFactor * 3.5);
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
    Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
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

const getQualitySettings = (quality) => {
  switch (quality) {
    case 'low':
      return {
        resolution: '854:480',
        bitrate: '1000k',
        bufsize: '2000k',
        width: 854,
        height: 480
      };
    case 'ultrafast':
      return {
        resolution: '1280:720',
        bitrate: '2500k',
        bufsize: '5000k',
        width: 1280,
        height: 720
      };
    case 'high':
      return {
        resolution: '1920:1080',
        bitrate: '5000k',
        bufsize: '10000k',
        width: 1920,
        height: 1080
      };
    case 'ultra':
      return {
        resolution: '3840:2160',
        bitrate: '20000k',
        bufsize: '40000k',
        width: 3840,
        height: 2160
      };
    default:
      return {
        resolution: '1280:720',
        bitrate: '2500k',
        bufsize: '5000k',
        width: 1280,
        height: 720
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
    fontSize: 64,
    textAlign: 'center',
    textTransform: 'none',
    textOutline: 'outline',
    textOutlineWidth: 2,
    verticalPosition: 50,
    fontFamily: 'Arial Black', // Ensure default fontFamily is set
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
  const [isCancelling, setIsCancelling] = useState(false);
  const ffmpeg = useRef(null);
  const fontLoaded = useRef(false);

  console.log('FFmpeg32 audio status:', audioStatus);

  const [showGenerateButton, setShowGenerateButton] = useState(true);

  useEffect(() => {
    const checkGeneratedVideo = () => {
      const generatedVideoElement = document.getElementById('generatedvideo');
      setShowGenerateButton(!generatedVideoElement);
    };

    checkGeneratedVideo();

    // Optional: Add event listener for dynamic changes
    const observer = new MutationObserver(checkGeneratedVideo);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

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
        'Courier New': '/fonts/Courier New.ttf',
        Bungee: '/fonts/bungee.ttf',
        'Bodoni Moda': '/fonts/Bodoni Moda.ttf',
        'Luckiest Guy': '/fonts/luckiestguy.ttf',
        'Arial Black': '/fonts/Arial Black.ttf',
        'Bookman Old Style': '/fonts/Bookman Old Style.ttf',
        'Comic Sans MS': '/fonts/Comic Sans MS.ttf',
        Georgia: '/fonts/georgia.ttf',
        Helvetica: '/fonts/helvetica.ttf',
        Impact: '/fonts/impact.ttf',
        'Palatino Linotype': '/fonts/Palatino Linotype.ttf',
        sigmar: '/fonts/sigmar.ttf',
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

      // Always reinitialize FFmpeg instance
      await loadFFmpegInstance();

      await loadFont();

      const emojiTimings = subtitles
        .map((sub) => {
          const emojiMatch = sub.text.match(/\b[0-9A-F]{4,5}\b/);
          if (emojiMatch) {
            return {
              emoji: `emoji_u${emojiMatch[0].toLowerCase()}.png`, // Modified here
              start: sub.start,
              end: sub.end,
            };
          }
          return null;
        })
        .filter((timing) => timing !== null);

      for (const timing of emojiTimings) {
        await loadImage(
          ffmpeg.current,
          timing.emoji,
          `/72/${timing.emoji}` // Modified path
        );
        console.log(`Emoji ${timing.emoji} loaded successfully.`);
      }

      const assFile = generateASSFile(subtitles, subtitleStyle, setError, videoQuality, videoData);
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
      const fixedWidth = 720;
      const targetFps = 30;
      const qualitySettings = getQualitySettings(videoQuality);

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

        // Maintain aspect ratio while scaling
        if (videoData.aspectRatio === '9:16') {
          // For vertical videos
          const targetHeight = qualitySettings.width; // Swap width and height
          const targetWidth = Math.round(targetHeight * (9/16));
          scaledInputs.push(
            `[${croppedLabel}]scale=${targetWidth}:${targetHeight},fps=${targetFps}[scaled${i}]`
          );
        } else {
          // For horizontal videos
          scaledInputs.push(
            `[${croppedLabel}]scale=${qualitySettings.width}:${qualitySettings.height},fps=${targetFps}[scaled${i}]`
          );
        }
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

      if (emojiTimings.length > 0) {
        let lastOutput = 'v_with_subs';
        emojiTimings.forEach((timing, index) => {
          const imageSize = subtitleStyle.fontSize * 1.5 + 12;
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

      let audioFilterComplex = '';
      let containsAudio = false;
      let audioInputs = [];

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
        outputCodec.video,
        '-preset',
        'ultrafast',
        '-threads',
        '1',
        '-t',
        durationSeconds.toString(),
        `output.${outputExtension}`
      );

      emojiTimings.forEach((timing) => {
        ffmpegArgs.push('-i', timing.emoji);
      });

      // Modify the ffmpeg.run call to check for cancellation
      await new Promise((resolve, reject) => {
        ffmpeg.current
          .run(...ffmpegArgs)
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
    <div className="space-y-4 flex flex-col items-center w-full ">
      {!isGenerating && showGenerateButton && (
        <button
          onClick={generateVideo}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 "
        >
          Generate Video
        </button>
      )}
      {isGenerating && (
        <div className="w-full">
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <button
            onClick={cancelGeneration}
            className="mt-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      )}
      {error && <div className="text-red-500">{error}</div>}
      {outputVideo && <div></div>}
    </div>
  );
}
