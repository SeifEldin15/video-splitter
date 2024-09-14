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
      const fontResponse = await fetch('/tahoma.ttf');
      if (!fontResponse.ok) {
        throw new Error('Failed to fetch font from /tahoma.ttf');
      }
      const fontArrayBuffer = await fontResponse.arrayBuffer();
      const fontData = new Uint8Array(fontArrayBuffer);
      ffmpeg.current.FS('writeFile', 'tahoma.ttf', fontData);
      fontLoaded.current = true;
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

      // Construct filter_complex
      let filterComplex = '';
      if (videoData.videos.length === 1) {
        filterComplex = `[0:v]scale=1280:720[v0], ass=subtitles.ass:fontsdir=. [v_final]`;
      } else if (videoData.videos.length === 2) {
        // Assuming horizontal stacking; adjust filter if vertical stacking is needed
        filterComplex = `[0:v]scale=-2:720[v0], [1:v]scale=-2:720[v1], [v0][v1]hstack=inputs=2[v_stack], [v_stack]ass=subtitles.ass:fontsdir=. [v_final]`;
      }

      // Determine number of threads based on CPU cores
      const threads = navigator.hardwareConcurrency || 4;

      // Run FFmpeg command
      await ffmpeg.current.run(
        '-i', 'input1.mp4',
        ...(videoData.videos.length === 2 ? ['-i', 'input2.mp4'] : []),
        '-filter_complex', filterComplex,
        '-map', '[v_final]',
        '-c:a', 'copy',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-threads', `${threads}`,
        'output.mp4'
      );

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
