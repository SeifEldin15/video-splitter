import React, { useState, useEffect, useRef } from 'react';
import { createFFmpeg, fetchFile } from '@ffmpeg/ffmpeg';
import { FiDownload } from 'react-icons/fi';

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
        corePath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js', // Use latest version
        wasmPath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.wasm',
        workerPath: 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.11.0/dist/ffmpeg-core.worker.js',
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
    const header = `[Script Info]
ScriptType: v4.00+
PlayResX: 1280
PlayResY: 720
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,Tahoma,${style.fontSize},&H${style.color.slice(1)}&,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,10,10,443,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;
    const events = subtitles
      .map((sub) => {
        const start = formatTime(sub.start);
        const end = formatTime(sub.end);
        return `Dialogue: 0,${start},${end},Default,,0,0,0,,${sub.text}`;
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

      // Construct filter_complex with cropping
      let filterComplex = '';
      const inputs = videoData.videos.length;
      const cropFilters = [];
      const scaledInputs = [];

      // Iterate over each video to apply cropping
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

        // Define scaling if necessary (e.g., to maintain consistent dimensions)
        // Here, scaling is optional based on your requirements
        // For demonstration, we'll scale cropped videos to have height 720 while maintaining aspect ratio
        scaledInputs.push(`[${croppedLabel}]scale=-2:720[scaled${i}]`);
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
          <a
            href={outputVideo}
            download="output.mp4"
            className="flex items-center text-blue-600 hover:underline"
          >
            <FiDownload className="mr-2" /> Download Video
          </a>
        </div>
      )}
    </div>
  );
}
