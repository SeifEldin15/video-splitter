import React, { useState, useRef } from 'react';
import {
  FiDownload,
  FiShare2,
  FiSettings,
  FiMusic,
  FiUpload,
  FiPlay,
  FiPause,
} from 'react-icons/fi';
import { blobToBase64 } from '../utils/blobUtils';
import FFmpegGenerator from './FFmpegGenerator'; // Import FFmpegGenerator component

const audioPresets = [
  { id: 'none', name: 'None', src: null },
  { id: '0923', name: '0923', src: '/music/0923.mp3' },
  { id: 'audio5', name: 'audio5', src: '/music/audio5.mp3' },
  { id: 'lazycow', name: 'lazycow', src: '/music/lazycow.mp3' },
  { id: 'lofi', name: 'lofi', src: '/music/lofi.mp3' },
  { id: 'relaxed', name: 'relaxed', src: '/music/relaxed.mp3' },
  { id: 'smartlife', name: 'smartlife', src: '/music/smartlife.mp3' },
  { id: 'soft', name: 'soft', src: '/music/soft.mp3' },
  { id: 'sportstrap', name: 'sportstrap', src: '/music/sportstrap.mp3' },
  { id: 'summer', name: 'summer', src: '/music/summer.mp3' },
  { id: 'trapmafia', name: 'trapmafia', src: '/music/trapmafia.mp3' },
];

export default function GenerateVideo({
  videoData,
  subtitles,
  subtitleStyle,
  audioStatus,
}) {
  const [videoFormat, setVideoFormat] = useState('mp4');
  const [videoQuality, setVideoQuality] = useState('high');
  const [includeSubtitles, setIncludeSubtitles] = useState(true);
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [customAudio, setCustomAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(1); // State for audio volume
  const [audioSettings, setAudioSettings] = useState({
    type: null,
    src: null,
    volume: 1,
  }); // Initialize audioSettings state
  const audioRef = useRef(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null); // State to hold the generated video URL

  // New states for progress and generation status
  const [ffmpegProgress, setFfmpegProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [ffmpegError, setFfmpegError] = useState(null);

  // Ref to interact with FFmpegGenerator
  const ffmpegRef = useRef(null);

  const [isCancelling, setIsCancelling] = useState(false);

  const handleAudioSelect = (audio) => {
    setSelectedAudio(audio);
    setCustomAudio(null);
    setAudioSettings({ type: 'preset', src: audio.src, volume: audioVolume });
    if (audioRef.current) {
      audioRef.current.src = audio.src;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleCustomAudioUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCustomAudio(file);
      setSelectedAudio(null);
      const objectURL = URL.createObjectURL(file);
      setAudioSettings({ type: 'custom', src: objectURL, volume: audioVolume });
      if (audioRef.current) {
        audioRef.current.src = objectURL;
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const toggleAudioPlayback = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setAudioVolume(newVolume);
    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
    setAudioSettings((prevSettings) => ({
      ...prevSettings,
      volume: newVolume,
    }));
  };

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    setFfmpegProgress(0);
    setFfmpegError(null);
    setGeneratedVideoUrl(null);
    setIsCancelling(false);
    if (ffmpegRef.current) {
      try {
        await ffmpegRef.current.generateVideo();
      } catch (err) {
        setFfmpegError(err.message);
      } finally {
        setIsGenerating(false);
        setIsCancelling(false);
      }
    }
  };

  const handleCancelGeneration = () => {
    setIsCancelling(true);
    if (ffmpegRef.current) {
      ffmpegRef.current.cancelGeneration();
    }
  };

  return (
    <div className="space-y-8">
      {/* Video Settings */}
      <div className="p-6 rounded-lg custom-border">
        <h3 className="text-lg font-semibold mb-4">Video Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Video Format
            </label>
            <select
              value={videoFormat}
              onChange={(e) => setVideoFormat(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="mp4">MP4</option>
              <option value="webm">WebM</option>
              <option value="mov">MOV</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Video Quality
            </label>
            <select
              value={videoQuality}
              onChange={(e) => setVideoQuality(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="low">Low (480p)</option>
              <option value="medium">Medium (720p)</option>
              <option value="high">High (1080p)</option>
              <option value="ultra">Ultra HD (4K)</option>
            </select>
          </div>
        </div>
        <div className="mt-4">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={includeSubtitles}
              onChange={(e) => setIncludeSubtitles(e.target.checked)}
              className="form-checkbox h-5 w-5 text-indigo-600"
            />
            <span className="ml-2 text-sm">Include subtitles in the video</span>
          </label>
        </div>
      </div>

      {/* Audio Settings */}
      <div className="p-6 rounded-lg custom-border">
        <h3 className="text-lg font-semibold mb-4">Audio Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Select Audio Preset
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {audioPresets.map((audio) => (
                <button
                  key={audio.id}
                  onClick={() => handleAudioSelect(audio)}
                  className={`p-4 border rounded-md text-center ${
                    selectedAudio === audio ? 'custom-border3' : 'custom-border'
                  }`}
                >
                  <FiMusic className="mx-auto h-8 w-8 custom-text-color2 mb-2" />
                  <span className="text-sm font-medium">{audio.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">
              Or Upload Custom Audio
            </label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center px-4 py-2 rounded-md text-white text-sm font-medium focus-within:ring-2 focus-within:ring-offset-2 custom-button">
                <FiUpload className="mr-2 h-5 w-5" />
                <span>Upload Audio</span>
                <input
                  type="file"
                  className="sr-only"
                  accept="audio/*"
                  onChange={handleCustomAudioUpload}
                />
              </label>
              {(selectedAudio || customAudio) && (
                <button
                  onClick={toggleAudioPlayback}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-black bg-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  {isPlaying ? (
                    <FiPause className="mr-2" />
                  ) : (
                    <FiPlay className="mr-2" />
                  )}
                  {isPlaying ? 'Pause' : 'Play'} Preview
                </button>
              )}
            </div>
            {customAudio && (
              <p className="mt-2 text-sm text-gray-500">{customAudio.name}</p>
            )}
          </div>

          {/* Conditionally Rendered Background Audio Volume Slider */}
          {(selectedAudio || customAudio) && (
            <div>
              <label className="block text-sm font-medium mb-2">
                Background Audio Volume
              </label>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={audioVolume}
                  onChange={handleVolumeChange}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
                <span className="text-sm text-gray-600">
                  {Math.round(audioVolume * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <audio ref={audioRef} className="hidden" />

      {/* Generate Video Button and Progress Bar */}
      <div className="flex flex-col items-center">
        <button
          onClick={handleGenerateVideo}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 mb-4"
          disabled={isGenerating || isCancelling}
        >
          {isGenerating ? 'Generating...' : 'Generate Video with FFmpeg'}
        </button>
        {isGenerating && (
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${ffmpegProgress}%` }}
            ></div>
          </div>
        )}
        {isGenerating && !isCancelling && (
          <button
            onClick={handleCancelGeneration}
            className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 mt-4"
          >
            Cancel Video Generation
          </button>
        )}
        {isCancelling && (
          <p className="text-yellow-500 mt-2">Cancelling video generation...</p>
        )}
        {ffmpegError && <div className="text-red-500 mt-2">{ffmpegError}</div>}
      </div>

      {/* FFmpegGenerator Component */}
      <FFmpegGenerator
        ref={ffmpegRef}
        videoData={videoData}
        subtitles={subtitles}
        subtitleStyle={subtitleStyle}
        audioSettings={audioSettings}
        videoFormat={videoFormat}
        audioStatus={audioStatus}
        videoQuality={videoQuality}
        onGenerate={(videoUrl) => {
          setGeneratedVideoUrl(videoUrl);
          setIsGenerating(false);
        }}
        onProgress={(progress) => setFfmpegProgress(progress)}
        onCancel={() => {
          setIsGenerating(false);
          setIsCancelling(false);
          setFfmpegError('Video generation cancelled');
        }}
      />

      {/* Display Generated Video */}
      {generatedVideoUrl && (
        <div className="p-6 rounded-lg custom-border">
          <h3 className="text-lg font-semibold mb-4">Generated Video</h3>
          <div className="aspect-w-16 aspect-h-9 mb-4">
            <video
              src={generatedVideoUrl}
              controls
              className="rounded-lg w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-center space-x-4">
            <a
              href={generatedVideoUrl}
              download={`generated_video.${videoFormat}`}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <FiDownload className="mr-2" />
              Download Video
            </a>
            <button
              onClick={() => {
                /* Implement share functionality */
              }}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <FiShare2 className="mr-2" />
              Share Video
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
