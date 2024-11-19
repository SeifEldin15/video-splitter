import React, { useState, useRef } from 'react';
import {
  FiUpload,
  FiPlay,
  FiPause,
} from 'react-icons/fi';
import FFmpegGenerator from './FFmpegGenerator'; 
import AudioPresetSelector from './AudioPresetSelector'; 

export default function GenerateVideo({
  videoData,
  subtitles,
  subtitleStyle,
  audioStatus,
  hasLottie,
}) {
  const [videoFormat, setVideoFormat] = useState('mp4');
  const [videoQuality, setVideoQuality] = useState('high');
  const [includeSubtitles, setIncludeSubtitles] = useState(true);
  const [selectedAudio, setSelectedAudio] = useState(null);
  const [customAudio, setCustomAudio] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioVolume, setAudioVolume] = useState(1); 
  const [audioSettings, setAudioSettings] = useState({
    type: null,
    src: null,
    volume: 1,
  }); 
  const audioRef = useRef(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null); 

  const [ffmpegProgress, setFfmpegProgress] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [ffmpegError, setFfmpegError] = useState(null);

  const ffmpegRef = useRef(null);

  const [isCancelled, setIsCancelled] = useState(false);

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
    if (ffmpegRef.current) {
      try {
        await ffmpegRef.current.generateVideo({
          videoQuality, // Pass the videoQuality to the FFmpegGenerator
          includeSubtitles,
        });
      } catch (err) {
        setFfmpegError(err.message);
        setIsGenerating(false);
      }
    }
  };

  const handleCancelGeneration = () => {
    setIsCancelled(true);
    setIsGenerating(false);
    setFfmpegProgress(0);
    setFfmpegError(null);
  };


  return (
    <div className="space-y-8">
      {/* Video Settings */}
      <div className="p-6 rounded-lg custom-border ">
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
          <AudioPresetSelector
            selectedAudio={selectedAudio}
            onSelectAudio={handleAudioSelect}
          />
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
                <div className="w-full h-2 bg-gray-200 rounded-lg relative">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={audioVolume}
                    onChange={handleVolumeChange}
                    className="absolute w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <div 
                    className="h-full bg-blue-600 rounded-lg relative"
                    style={{ width: `${audioVolume * 100}%` }}
                  />
                </div>
                <span className="text-sm text-gray-600">
                  {Math.round(audioVolume * 100)}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      <audio ref={audioRef} className="hidden" />

      <div className="flex flex-col items-center">

        {isGenerating && (
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${ffmpegProgress}%` }}
            ></div>
          </div>
        )}
        {ffmpegError && <div className="text-red-500 mt-2">{ffmpegError}</div>}
      </div>
      <FFmpegGenerator
        ref={ffmpegRef}
        videoData={videoData}
        subtitles={subtitles}
        subtitleStyle={subtitleStyle}
        audioSettings={audioSettings}
        videoFormat={videoFormat}
        audioStatus={audioStatus}
        hasLottie={hasLottie}
        videoQuality={videoQuality} // Ensure this prop is passed
        includeSubtitles={includeSubtitles} // Pass this prop as well
        onGenerate={(videoUrl) => {
          setGeneratedVideoUrl(videoUrl);
          setIsGenerating(false);
        }}
        imageStyle={{
          offsetX: 0,   // No horizontal offset; centered with subtitles
          offsetY: -10, // Moves the image 10 pixels above the subtitles
        }}
        onProgress={(progress) => setFfmpegProgress(progress)}
        onCancel={handleCancelGeneration}
      />

      {generatedVideoUrl && (
        <div className="p-6 rounded-lg custom-border">
          <h3 className="text-lg font-semibold mb-4">Generated Video</h3>
          <div className="max-w-xs mx-auto mb-4">
            <div className={`relative ${
              videoData.resolution === '16:9' ? 'aspect-w-16 aspect-h-9' :
              videoData.resolution === '9:16' ? 'aspect-w-9 aspect-h-16' :
              videoData.resolution === '1:1' ? 'aspect-w-1 aspect-h-1' :
              'aspect-w-16 aspect-h-9' // default fallback
            }`}>
              <video
                src={generatedVideoUrl}
                controls
                className="rounded-lg w-full h-full object-contain"
                id="generatedvideo"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
