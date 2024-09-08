import React, { useState, useRef } from 'react';
import { FiDownload, FiShare2, FiSettings, FiMusic, FiUpload, FiPlay, FiPause } from 'react-icons/fi';
import { blobToBase64 } from '../utils/blobUtils';

const API_BASE_URL = "https://clipping.clippergoat.com/api";

const audioPresets = [
  { id: 'upbeat', name: 'Upbeat', src: '/audio/upbeat.mp3' },
  { id: 'relaxing', name: 'Relaxing', src: '/audio/relaxing.mp3' },
  { id: 'dramatic', name: 'Dramatic', src: '/audio/dramatic.mp3' },
  { id: 'funny', name: 'Funny', src: '/audio/funny.mp3' },
];

export default function GenerateVideo({ videoData, subtitles, subtitleStyle, audioSettings }) {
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
  

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    try {
      // Prepare video data (only the first video)
      const videoWithBase64 = await prepareVideoData(videoData.videos[0]);
  
      const response = await fetch(`${API_BASE_URL}/generate-video`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          videoData: {
            ...videoData,
            videos: [videoWithBase64],
          },
          subtitles,
          subtitleStyle,
          videoFormat,
          videoQuality: videoQuality || 'medium',
          includeSubtitles,
          credentials: "include",
        }),
      });
  
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to generate video: ${response.status} ${response.statusText}. ${errorText}`);
      }
  
      const data = await response.json();
      setGeneratedVideoUrl(data.videoUrl);
    } catch (error) {
      console.error('Error generating video:', error);
      // Handle error (e.g., show error message to user)
    } finally {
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

  return (
    <div className="space-y-8">
      {/* <h2 className="text-2xl font-bold ">Generate Video</h2> */}
      
      <div className=" p-6 rounded-lg custom-border">
        <h3 className="text-lg font-semibold  mb-4">Video Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium  mb-2">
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
            <label className="block text-sm font-medium  mb-2">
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
            <span className="ml-2 text-sm ">Include subtitles in the video</span>
          </label>
        </div>
      </div>

      <div className=" p-6 rounded-lg custom-border">
        <h3 className="text-lg font-semibold  mb-4">Audio Settings</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium  mb-2">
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
                  <span className="text-sm font-medium ">{audio.name}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium  mb-2">
              Or Upload Custom Audio
            </label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center px-4 py-2  rounded-md  text-white text-sm font-medium    focus-within:ring-2 focus-within:ring-offset-2 custom-button">
                <FiUpload className="mr-2 h-5 w-5 " />
                <span>Upload Audio</span>
                <input type="file" className="sr-only" accept="audio/*" onChange={handleCustomAudioUpload} />
              </label>
              {(selectedAudio || customAudio) && (
                <button
                  onClick={toggleAudioPlayback}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-black bg-white  focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  {isPlaying ? <FiPause className="mr-2" /> : <FiPlay className="mr-2" />}
                  {isPlaying ? 'Pause' : 'Play'} Preview
                </button>
              )}
            </div>
            {customAudio && <p className="mt-2 text-sm text-gray-500">{customAudio.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium  mb-2">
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

      <div className="flex justify-center">
        <button
          onClick={handleGenerateVideo}
          disabled={isGenerating}
          className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white custom-button disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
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
              Generate Video
            </span>
          )}
        </button>
      </div>

      {generatedVideoUrl && (
        <div className=" p-6 rounded-lg custom-border">
          <h3 className="text-lg font-semibold  mb-4">Generated Video</h3>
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