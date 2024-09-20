import React, { useState, useEffect, useRef } from 'react';
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
import { FiDownload } from 'react-icons/fi';

// Helper function to convert HEX or RGBA to ASS color format
const convertColorToASS = (color) => {
  if (color.startsWith('#')) {
    // Handle HEX format
    let hex = color.replace('#', '');

    // Ensure the hex code is 6 characters
    if (hex.length !== 6) {
      throw new Error('Invalid HEX color format. Expected #RRGGBB.');
    }

    const RR = hex.slice(0, 2);
    const GG = hex.slice(2, 4);
    const BB = hex.slice(4, 6);

    // ASS color format is &HAABBGGRR&
    // We'll set AA to 00 for full opacity
    return `&H00${BB}${GG}${RR}&`;
  } else if (color.startsWith('rgba')) {
    // Handle RGBA format
    const rgbaMatch = color.match(
      /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(\d*\.?\d+))?\s*\)$/
    );

    if (!rgbaMatch) {
      throw new Error(
        'Invalid RGBA color format. Expected rgba(r, g, b, a).'
      );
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

export default function FFmpegGenerator({
  videoData,
  subtitles,
  subtitleStyle,
  audioSettings,
  videoFormat,
  videoQuality,
  onGenerate,
}) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputVideo, setOutputVideo] = useState(null);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const ffmpeg = useRef(null);
  const fontLoaded = useRef(false);

  useEffect(() => {
    const loadFFmpegInstance = async () => {
      ffmpeg.current = createFFmpeg({
        log: true,
        corePath:
          'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js', // Use latest version
        wasmPath:
          'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.wasm',
        worker: false,
        progress: ({ ratio }) => setProgress(Math.round(ratio * 100)),
      });
      try {
        await ffmpeg.current.load();
        setReady(true);
      } catch (err) {
        console.error('Failed to load FFmpeg:', err);
        setError('Failed to load FFmpeg');
      }
    };
    loadFFmpegInstance();
  }, []);

  const loadFont = async () => {
    if (!fontLoaded.current) {
      try {
        const fontResponse = await fetch('/fonts/tahoma.ttf');
        if (!fontResponse.ok) {
          throw new Error('Failed to fetch font from /fonts/tahoma.ttf');
        }
        const fontArrayBuffer = await fontResponse.arrayBuffer();
        const fontData = new Uint8Array(fontArrayBuffer);
        ffmpeg.current.FS('writeFile', 'tahoma.ttf', fontData);
        fontLoaded.current = true;
      } catch (err) {
        console.error('Error loading font:', err);
        setError('Failed to load the required font for video generation.');
        throw err;
      }
    }
  };

  const generateASSFile = (subtitles, style) => {
    let fontColorASS, bgColorASS, outlineColorASS;

    try {
      fontColorASS = convertColorToASS(style.color);
    } catch (err) {
      console.error('Error converting font color:', err);
      setError(`Error converting font color: ${err.message}`);
      throw err;
    }

    try {
      bgColorASS = style.backgroundColor
        ? convertColorToASS(style.backgroundColor)
        : '&H00000000&'; // Transparent if not specified
    } catch (err) {
      console.error('Error converting background color:', err);
      setError(`Error converting background color: ${err.message}`);
      throw err;
    }

    try {
      outlineColorASS = style.textOutlineColor
        ? convertColorToASS(style.textOutlineColor)
        : '&H00000000&'; // Transparent if not specified
    } catch (err) {
      console.error('Error converting outline color:', err);
      setError(`Error converting outline color: ${err.message}`);
      throw err;
    }

    // Map textAlign to ASS Alignment number
    const alignment = mapTextAlignToASSAlignment(style.textAlign);

    const verticalPosition = style.verticalPosition || 50; // Default to 50 if not provided
    const marginV = Math.round((720 * verticalPosition) / 100); // Calculate MarginV based on verticalPosition

    const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Tahoma,${style.fontSize},${fontColorASS},&H000000FF&,${outlineColorASS},${bgColorASS},0,0,0,0,100,100,0,0,1,${style.textOutline === 'outline' ? style.textOutlineWidth : 2},2,${alignment},10,10,${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

    const events = subtitles
      .map((sub) => {
        const start = formatTime(sub.start);
        const end = formatTime(sub.end);
        let text = sub.text;

        // Apply text transformation based on textTransform
        if (style.textTransform === 'uppercase') {
          text = text.toUpperCase();
        } else if (style.textTransform === 'lowercase') {
          text = text.toLowerCase();
        }

        return `Dialogue: 0,${start},${end},Default,,0,0,0,,${text}`;
      })
      .join('\n');

    return header + events;
  };

  const formatTime = (seconds) => {
    const pad = (num) => num.toString().padStart(2, '0');
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(ms)}`;
  };

  const generateVideo = async () => {
    try {
      setIsGenerating(true);
      setProgress(0);
      setOutputVideo(null);
      setError(null);

      // Parallel operations: Load font, generate subtitles, and write video files
      await Promise.all([
        loadFont(),
        (async () => {
          const subtitleContent = generateASSFile(subtitles, subtitleStyle);
          const encoder = new TextEncoder();
          const subtitleData = encoder.encode(subtitleContent);
          ffmpeg.current.FS('writeFile', 'subtitles.ass', subtitleData);
        })(),
        (async () => {
          const writeVideos = videoData.videos.map(async (video, index) => {
            const inputFileName = `input${index + 1}.mp4`;
            if (video.file) {
              const data = await fetchFile(video.file);
              ffmpeg.current.FS('writeFile', inputFileName, data);
            } else if (video.url) {
              const response = await fetch(video.url);
              if (!response.ok) {
                throw new Error(`Failed to fetch video from ${video.url}`);
              }
              const arrayBuffer = await response.arrayBuffer();
              const binaryData = new Uint8Array(arrayBuffer);
              ffmpeg.current.FS('writeFile', inputFileName, binaryData);
            }
          });
          await Promise.all(writeVideos);
        })(),
      ]);

      // Construct filter_complex with consistent scaling
      let filterComplex = '';
      const inputs = videoData.videos.length;
      const cropFilters = [];
      const scaledInputs = [];
      const fixedWidth = 720; // Fixed width for consistency

      // Iterate over each video to apply cropping and scaling
      for (let i = 0; i < inputs; i++) {
        const video = videoData.videos[i];
        const crop = video.crop || { width: 100, height: 100, x: 0, y: 0 };
        const videoWidth = video.width;
        const videoHeight = video.height;

        // Calculate crop parameters in pixels
        const cropW = Math.round((videoWidth * crop.width) / 100);
        const cropH = Math.round((videoHeight * crop.height) / 100);
        const cropX = Math.round((videoWidth * crop.x) / 100);
        const cropY = Math.round((videoHeight * crop.y) / 100);

        // Define crop filter for this video
        const croppedLabel = `cropped${i}`;
        cropFilters.push(`[${i}:v]crop=${cropW}:${cropH}:${cropX}:${cropY}[${croppedLabel}]`);

        // Define scaling with fixed width while maintaining aspect ratio
        scaledInputs.push(`[${croppedLabel}]scale=${fixedWidth}:-2[scaled${i}]`);
      }

      // Combine crop and scale filters with semicolons to separate filter chains
      filterComplex += cropFilters.join('; ') + '; ' + scaledInputs.join('; ');

      // Handle single or split video scenarios
      if (inputs === 1) {
        filterComplex += `; [scaled0]ass=subtitles.ass:fontsdir=. [v_final]`;
      } else if (inputs === 2) {
        // Determine stacking direction based on joinType
        const joinType = videoData.joinType; // 'vertical' or 'horizontal'
        if (joinType === 'vertical') {
          // Side by side (hstack)
          filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;
        } else if (joinType === 'horizontal') {
          // Top and Bottom (vstack)
          filterComplex += `; [scaled0][scaled1]vstack=inputs=2[v_stack]`;
        } else {
          // Default to hstack if joinType is undefined
          filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;
        }
        filterComplex += `; [v_stack]ass=subtitles.ass:fontsdir=. [v_final]`;
      }

      // Log the constructed filter_complex for debugging
      console.log('Constructed filter_complex:', filterComplex);

      // Determine number of threads based on CPU cores
      const threads = navigator.hardwareConcurrency || 4;

      // Run FFmpeg command with the constructed filter_complex
      const ffmpegArgs = [];

      for (let i = 0; i < inputs; i++) {
        ffmpegArgs.push('-i', `input${i + 1}.mp4`);
      }

      ffmpegArgs.push(
        '-filter_complex',
        filterComplex,
        '-map',
        '[v_final]',
        '-c:a',
        'copy',
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-threads',
        `${threads}`,
        'output.mp4'
      );

      // Log the FFmpeg arguments for debugging
      console.log('FFmpeg Args:', ffmpegArgs);

      await ffmpeg.current.run(...ffmpegArgs);

      // Read the output file
      const data = ffmpeg.current.FS('readFile', 'output.mp4');
      const videoBlob = new Blob([data.buffer], { type: 'video/mp4' });
      const videoUrl = URL.createObjectURL(videoBlob);
      setOutputVideo(videoUrl);
      onGenerate(videoUrl);
      setIsGenerating(false);
    } catch (err) {
      console.error('Error generating video:', err);
      setError(`Error generating video: ${err.message}`);
      setIsGenerating(false);
    }
  };

  if (!ready) return <div>Please wait, Loading...</div>;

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
      {error && <div className="text-red-500">{error}</div>}
      {outputVideo && (
        <div className="mt-4">
          {/* You can add video preview or download link here */}
        </div>
      )}
    </div>
  );
}
