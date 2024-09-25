import React, { useState, useRef } from 'react';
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
  },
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
        'Garamond': '/fonts/Garamond.ttf',
        'Courier': '/fonts/Courier.ttf',
        'Bungee': '/fonts/bungee.ttf',
        'Luckiest Guy': '/fonts/luckiestguy.ttf',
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

      // Attempt to create the '/fonts' directory
      try {
        ffmpeg.current.FS('mkdir', '/fonts');
        console.log('Created /fonts directory in FFmpeg FS.');
      } catch (err) {
        // Directory already exists
        console.log('/fonts directory already exists in FFmpeg FS.');
      }

      // Write the font file into the '/fonts' directory
      ffmpeg.current.FS('writeFile', `/fonts/${subtitleStyle.fontFamily}.ttf`, fontData);
      console.log(`Loaded font "${subtitleStyle.fontFamily}.ttf" into FFmpeg FS.`);
      fontLoaded.current = true;
    } catch (err) {
      console.error('Error loading font:', err);
      setError('Failed to load the required font for video generation.');
      throw err;
    }
  };

  const generateASSFile = (subtitles, style) => {
    if (subtitles.length === 0) return null; // Skip if no subtitles

    let fontColorASS, bgColorASS, outlineColorASS;

    try {
      fontColorASS = convertColorToASS(style.color);
      bgColorASS = style.backgroundColor ? convertColorToASS(style.backgroundColor) : '&H00000000&';
      outlineColorASS = style.textOutlineColor ? convertColorToASS(style.textOutlineColor) : '&H00000000&';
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
      .map((sub) => {
        const start = formatTime(sub.start);
        const end = formatTime(sub.end);
        let text = sub.text;

        if (style.textTransform === 'uppercase') text = text.toUpperCase();
        else if (style.textTransform === 'lowercase') text = text.toLowerCase();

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

      // Load FFmpeg if not already loaded
      if (!ffmpeg.current) {
        await loadFFmpegInstance();
      }

      // Load the selected font
      await loadFont();

      // Load subtitles with the selected font
      const assFile = generateASSFile(subtitles, subtitleStyle);
      if (assFile) {
        ffmpeg.current.FS('writeFile', 'subtitles.ass', new TextEncoder().encode(assFile));
      }

      // Parallel operations
      await Promise.all([
        loadFont(),
        (async () => {
          if (subtitles.length > 0) {
            const subtitleContent = generateASSFile(subtitles, subtitleStyle);
            const encoder = new TextEncoder();
            const subtitleData = encoder.encode(subtitleContent);
            ffmpeg.current.FS('writeFile', 'subtitles.ass', subtitleData);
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
              if (!response.ok) throw new Error(`Failed to fetch video from ${video.url}`);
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
        cropFilters.push(`[${i}:v]crop=${cropW}:${cropH}:${cropX}:${cropY}[${croppedLabel}]`);
        scaledInputs.push(`[${croppedLabel}]scale=${fixedWidth}:-2,fps=${targetFps}[scaled${i}]`); // Added fps filter
      }

      filterComplex += cropFilters.join('; ') + '; ' + scaledInputs.join('; ');

      // Handle Video Stacking
      if (inputs === 1) {
        if (subtitles.length > 0) {
          filterComplex += `; [scaled0]ass=subtitles.ass:fontsdir=./fonts [v_final]`;
        } else {
          filterComplex += `; [scaled0]format=yuv420p [v_final]`;
        }
      } else if (inputs === 2) {
        const joinType = videoData.joinType;
        if (joinType === 'vertical') {
          filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;
        } else if (joinType === 'horizontal') {
          filterComplex += `; [scaled0][scaled1]vstack=inputs=2[v_stack]`;
        } else {
          filterComplex += `; [scaled0][scaled1]hstack=inputs=2[v_stack]`;
        }
        if (subtitles.length > 0) {
          filterComplex += `; [v_stack]ass=subtitles.ass:fontsdir=./fonts [v_final]`;
        } else {
          filterComplex += `; [v_stack]format=yuv420p [v_final]`;
        }
      }

      console.log('Constructed filter_complex:', filterComplex);

      // **Modified Audio Filtering Logic Starts Here**
      let audioFilterComplex = '';
      if (inputs > 0) {
        if (inputs === 2) {
          const joinType = videoData.joinType;
          if (joinType === 'vertical') {
            // Mute the bottom video's audio (input1)
            audioFilterComplex = `[0:a]volume=1[a0_out]; [1:a]volume=0[a1_out]; [a0_out][a1_out]amix=inputs=2:duration=longest [a_final]`;
          } else if (joinType === 'horizontal') {
            // Mute the left video's audio (input0)
            audioFilterComplex = `[0:a]volume=0[a0_out]; [1:a]volume=1[a1_out]; [a0_out][a1_out]amix=inputs=2:duration=longest [a_final]`;
          } else {
            // Default behavior: Mix all audio streams without muting
            const audioInputs = videoData.videos.map((_, index) => `[${index}:a]`).join('');
            audioFilterComplex = `${audioInputs}amix=inputs=${inputs}:duration=longest [a_final]`;
          }
        } else {
          // Existing behavior for other number of inputs
          const audioInputs = videoData.videos.map((_, index) => `[${index}:a]`);
          if (audioInputs.length === 1) {
            audioFilterComplex = `${audioInputs[0]}aformat=fltp:44100:stereo[a_final]`;
          } else {
            audioFilterComplex = `${audioInputs.join('')}amix=inputs=${inputs}:duration=longest [a_final]`;
          }
        }
      }
      // **Modified Audio Filtering Logic Ends Here**

      // Combine video and audio filter_complex
      let combinedFilterComplex = filterComplex;
      if (audioFilterComplex) {
        combinedFilterComplex += `; ${audioFilterComplex}`;
      }

      // FFmpeg Arguments
      const ffmpegArgs = [];

      for (let i = 0; i < inputs; i++) {
        ffmpegArgs.push('-i', `input${i + 1}.mp4`);
      }

      ffmpegArgs.push(
        '-filter_complex',
        combinedFilterComplex,
        '-map',
        '[v_final]',
        '-map',
        '[a_final]',
        '-r',
        `${targetFps}`, // Set output frame rate
        '-vsync',
        '2', // Handle frame duplication
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-c:a',
        'aac',
        '-b:a',
        '192k',
        '-threads',
        '1', // Set threads to 1
        'output.mp4'
      );

      console.log('FFmpeg Args:', ffmpegArgs);

      await ffmpeg.current.run(...ffmpegArgs);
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
          
        </div>
      )}
    </div>
  );
}