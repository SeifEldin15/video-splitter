import React, { useState, useEffect, useRef } from 'react';
import { FiDownload } from 'react-icons/fi';

export default function FFmpegGenerator({ videoData, subtitles, subtitleStyle, audioSettings }) {
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [outputVideo, setOutputVideo] = useState(null);
  const [error, setError] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const videoRef = useRef(null);
  const ffmpegRef = useRef(null);

  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/@ffmpeg/ffmpeg@0.11.6/dist/ffmpeg.min.js';
    script.async = true;
    script.onload = () => {
      if (typeof window.FFmpeg !== 'undefined') {
        ffmpegRef.current = window.FFmpeg.createFFmpeg({ 
          log: true,
          progress: ({ ratio }) => {
            setProgress(Math.round(ratio * 100));
          },
        });
        load();
      } else {
        setError('Failed to load FFmpeg');
      }
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const load = async () => {
    try {
      await ffmpegRef.current.load();
      setReady(true);
    } catch (error) {
      console.error('Failed to load FFmpeg:', error);
      setError('Failed to load FFmpeg');
    }
  };

  const generateVideo = async () => {
    try {
      setIsGenerating(true);
      setProgress(0);
      setOutputVideo(null);
      setError(null);

      const { fetchFile } = window.FFmpeg;
      const ffmpeg = ffmpegRef.current;

      // Write input files
      console.log('Writing input video file...');
      ffmpeg.FS('writeFile', 'input.mp4', await fetchFile(videoData.videos[0].url));

      // Write font file
      console.log('Writing font file...');
      const fontResponse = await fetch('/tahoma.ttf');
      const fontArrayBuffer = await fontResponse.arrayBuffer();
      ffmpeg.FS('writeFile', 'tahoma.ttf', new Uint8Array(fontArrayBuffer));

      // Generate subtitle file
      console.log('Generating subtitle file...');
      const assContent = generateASSFile(subtitles, subtitleStyle);
      ffmpeg.FS('writeFile', 'subtitles.ass', assContent);

      // Debug: Read and log the subtitle file content
      const writtenSubtitles = ffmpeg.FS('readFile', 'subtitles.ass');
      console.log('Written subtitle content:', new TextDecoder().decode(writtenSubtitles));

      // Prepare FFmpeg command using subtitles filter and drawtext filter for timestamp
      let command = [
        '-i', 'input.mp4',
        '-vf', `ass=subtitles.ass:fontsdir=.,
                 drawtext=fontfile=tahoma.ttf:fontsize=${subtitleStyle.fontSize - 4}:fontcolor=${subtitleStyle.color.slice(1)}:box=1:boxcolor=black@0.5:boxborderw=3:x=10:y=10:text='%{pts\\:hms}'`,
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-c:a', 'copy',
        'output.mp4'
      ];

      if (audioSettings && audioSettings.src) {
        console.log('Writing audio file...');
        ffmpeg.FS('writeFile', 'audio.mp3', await fetchFile(audioSettings.src));

        command = [
          '-i', 'input.mp4',
          '-i', 'audio.mp3',
          '-filter_complex', `[1:a]volume=${audioSettings.volume}[a1];[0:a][a1]amix=inputs=2:duration=longest[a];
                             [0:v]ass=subtitles.ass:fontsdir=.,
                             drawtext=fontfile=tahoma.ttf:fontsize=${subtitleStyle.fontSize - 4}:fontcolor=${subtitleStyle.color.slice(1)}:box=1:boxcolor=black@0.5:boxborderw=3:x=10:y=10:text='%{pts\\:hms}'[v]`,
          '-map', '[v]',
          '-map', '[a]',
          '-c:v', 'libx264',
          '-preset', 'ultrafast',
          'output.mp4'
        ];
      }

      console.log('Running FFmpeg command:', command.join(' '));
      await ffmpeg.run(...command);

      setProgress(100);

      console.log('Reading output file...');
      const data = ffmpeg.FS('readFile', 'output.mp4');
      const blob = new Blob([data.buffer], { type: 'video/mp4' });
      setOutputVideo(URL.createObjectURL(blob));
    } catch (error) {
      console.error('Error generating video:', error);
      setError(`Error generating video: ${error.message}`);
      setProgress(0);
    } finally {
      setIsGenerating(false);
    }
  };

  function generateASSFile(subtitles, style) {
    const header = `[Script Info]
    ScriptType: v4.00+
    PlayResX: 720
    PlayResY: 886
    ScaledBorderAndShadow: yes

    [V4+ Styles]
    Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
    Style: Default,Tahoma,${style.fontSize},&H${style.color.slice(1)}&,&H000000FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,2,2,2,10,10,10,1

    [Events]
    Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
    `;

    const events = subtitles.map((sub, index) => {
      const start = formatTime(sub.start);
      const end = formatTime(sub.end);
      return `Dialogue: 0,${start},${end},Default,,0,0,0,,${sub.text}`;
    }).join('\n');

    return header + events;
  }

  function formatTime(seconds) {
    const pad = (num) => num.toString().padStart(2, '0');
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(ms)}`;
  }

  if (!ready) return <div>Loading FFmpeg...</div>;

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

      {error && (
        <div className="text-red-500">{error}</div>
      )}

      {outputVideo && (
        <div className="space-y-4">
          <video ref={videoRef} src={outputVideo} controls className="w-full" />
          <a
            href={outputVideo}
            download="generated_video.mp4"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <FiDownload className="mr-2" />
            Download Video
          </a>
        </div>
      )}
    </div>
  );
}