import React, { useState, useRef } from 'react';
import { FiDownload, FiShare2, FiSettings, FiMusic, FiUpload, FiPlay, FiPause, FiCpu } from 'react-icons/fi';
import { blobToBase64 } from '../utils/blobUtils';
import FFmpegGenerator from './FFmpegGenerator';

const API_BASE_URL = "https://clipping.clippergoat.com/api";

const audioPresets = [
  { id: 'upbeat', name: 'Upbeat', src: '/audio/upbeat.mp3' },
  { id: 'relaxing', name: 'Relaxing', src: '/audio/relaxing.mp3' },
  { id: 'dramatic', name: 'Dramatic', src: '/audio/dramatic.mp3' },
  { id: 'funny', name: 'Funny', src: '/audio/funny.mp3' },
];

export default function GenerateVideo({ videoData, subtitles, initialSubtitleStyle, audioSettings }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
  const [videoFormat, setVideoFormat] = useState('mp4');
  const [videoQuality, setVideoQuality] = useState('high');
  const [includeSubtitles, setIncludeSubtitles] = useState(true);
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [customAudio, setCustomAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(1); // New state for audio volume
  const audioRef = useRef(null);
  const [showFFmpegGenerator, setShowFFmpegGenerator] = useState(false);
  const [subtitleStyle, setSubtitleStyle] = useState(initialSubtitleStyle || {
    fontSize: '30',
    color: '#ffffff',
    position: '2', // 2 is bottom-center
  });

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    try {
      // Create a FormData object
      const formData = new FormData();

      // Append video file
      const videoFile = await fetch(videoData.videos[0].url).then(r => r.blob());
      formData.append('video', videoFile, 'video.mp4');

      // Append other data
      formData.append('subtitles', JSON.stringify(subtitles));
      formData.append('subtitleStyle', JSON.stringify(subtitleStyle));
      formData.append('videoFormat', videoFormat);
      formData.append('videoQuality', videoQuality);
      formData.append('includeSubtitles', includeSubtitles);

      // Send the request
      const response = await fetch('/api/generate-video', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to generate video');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const events = decoder.decode(value).split('\n\n');
        for (const event of events) {
          if (event.startsWith('data: ')) {
            const data = JSON.parse(event.slice(6));
            if (data.type === 'progress') {
              setProgress(parseFloat(data.value));
            } else if (data.type === 'complete') {
              setGeneratedVideoUrl(data.videoUrl);
              setIsGenerating(false);
            } else if (data.type === 'error') {
              throw new Error(data.message);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error generating video:', error);
      setIsGenerating(false);
    }
  };

  const handleAudioSelect = (audio) => {
    setSelectedAudio(audio);
    setCustomAudio(null);
    setAudioSettings({ type: 'preset', src: audio.src });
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
      setAudioSettings({ type: 'custom', src: URL.createObjectURL(file) });
      if (audioRef.current) {
        audioRef.current.src = URL.createObjectURL(file);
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
    setAudioSettings(prevSettings => ({ ...prevSettings, volume: newVolume }));
  };

  // Helper function to prepare video data
  const prepareVideoData = async (video) => {
    const videoBlob = await fetch(video.url).then(r => r.blob());
    const videoBase64 = await blobToBase64(videoBlob);
    return { ...video, base64: videoBase64 };
  };

  const handleGenerateWithFFmpeg = () => {
    setShowFFmpegGenerator(true);
  };

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-bold text-gray-900">Generate Video</h2>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Video Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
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
            <span className="ml-2 text-sm text-gray-700">Include subtitles in the video</span>
          </label>
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Audio Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Audio Preset
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {audioPresets.map((audio) => (
                <button
                  key={audio.id}
                  onClick={() => handleAudioSelect(audio)}
                  className={`p-4 border rounded-md text-center ${
                    selectedAudio === audio ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-500'
                  }`}
                >
                  <FiMusic className="mx-auto h-8 w-8 text-indigo-500 mb-2" />
                  <span className="text-sm font-medium text-gray-900">{audio.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Or Upload Custom Audio
            </label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500">
                <FiUpload className="mr-2 h-5 w-5 text-gray-400" />
                <span>Upload Audio</span>
                <input type="file" className="sr-only" accept="audio/*" onChange={handleCustomAudioUpload} />
              </label>
              {(selectedAudio || customAudio) && (
                <button
                  onClick={toggleAudioPlayback}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  {isPlaying ? <FiPause className="mr-2" /> : <FiPlay className="mr-2" />}
                  {isPlaying ? 'Pause' : 'Play'} Preview
                </button>
              )}
            </div>
            {customAudio && <p className="mt-2 text-sm text-gray-500">{customAudio.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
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
              <span className="text-sm text-gray-600">{Math.round(audioVolume * 100)}%</span>
            </div>
          </div>
        </div>
      </div>

      <audio ref={audioRef} className="hidden" />

      <div className="flex justify-center space-x-4">
        {/* <button
          onClick={handleGenerateVideo}
          disabled={isGenerating}
          className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isGenerating ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Generating Video...
            </span>
          ) : (
            <span className="flex items-center">
              <FiSettings className="mr-2" />
              Generate Video (Server-side)
            </span>
          )}
        </button> */}
        <button
          onClick={handleGenerateWithFFmpeg}
          className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
        >
          <span className="flex items-center">
            <FiCpu className="mr-2" />
            Generate Video
          </span>
        </button>
      </div>

      {showFFmpegGenerator && (
        <FFmpegGenerator
          videoData={videoData}
          subtitles={subtitles}
          subtitleStyle={subtitleStyle}
          audioSettings={audioSettings}
        />
      )}

      {generatedVideoUrl && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Generated Video</h3>
          <div className="aspect-w-16 aspect-h-9 mb-4">
            <video src={generatedVideoUrl} controls className="rounded-lg w-full h-full object-cover" />
          </div>
          <div className="flex justify-center space-x-4">
            <a
              href={generatedVideoUrl}
              download
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <span className="flex items-center">
                <FiDownload className="mr-2" />
                Download Video
              </span>
            </a>
            <button
              onClick={() => {/* Implement share functionality */}}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <span className="flex items-center">
                <FiShare2 className="mr-2" />
                Share Video
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}