import React, { useState, useRef, useEffect } from 'react';
import { Player } from '@remotion/player';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { FiUpload, FiTrash2, FiChevronDown, FiCheck } from 'react-icons/fi';
import { MyComposition2 } from './MyComposition2';

const aspectRatios = {
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  '1:1': 1,
};

const gamePresets = [
  { name: 'Subway Surfers', aspectRatio: '16:9', url: '/presets/subway-720x640.mp4' },
  { name: 'Minecraft', aspectRatio: '16:9', url: 'https://assets.clippergoat.com/editor-assets/videos/subway-720x640.mp4' },
  { name: 'Among Us', aspectRatio: '16:9', url: '/presets/among-us.mp4' },
  { name: 'PUBG Mobile', aspectRatio: '9:16', url: '/presets/pubg-mobile.mp4' },
];

export default function UploadAndCrop({ setVideoData, state, setState }) {
  const [videos, setVideos] = useState(state?.videos || []);
  const [videoType, setVideoType] = useState(state?.videoType || null);
  const [joinType, setJoinType] = useState(state?.joinType || null);
  const [crop, setCrop] = useState({ unit: '%', width: 100, height: 100 });
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('16:9');
  const [selectedPreset, setSelectedPreset] = useState(state?.selectedPreset || null);
  const videoRef = useRef(null);
  const [videoDimensions, setVideoDimensions] = useState({ width: 0, height: 0 });
  const [aspectRatio, setAspectRatio] = useState(16 / 9);

  useEffect(() => {
    setState({
      videos,
      videoType,
      joinType,
      selectedPreset,
      aspectRatio,
    });
  }, [videos, videoType, joinType, selectedPreset, aspectRatio]);

  const handleVideoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const newVideo = {
        file,
        url: URL.createObjectURL(file),
        crop: { unit: '%', width: 100, height: 100 },
      };
      setVideos([...videos, newVideo]);
    }
  };

  const handleRemoveVideo = (index) => {
    const newVideos = [...videos];
    URL.revokeObjectURL(newVideos[index].url);
    newVideos.splice(index, 1);
    setVideos(newVideos);
  };

  const handleCropChange = (newCrop, index) => {
    const updatedVideos = [...videos];
    const video = updatedVideos[index];
    
    // Ensure the crop doesn't go smaller than the original video dimensions
    const minWidth = (videoDimensions.width / video.naturalWidth) * 100;
    const minHeight = (videoDimensions.height / video.naturalHeight) * 100;
    
    const adjustedCrop = {
      ...newCrop,
      width: Math.max(newCrop.width, minWidth),
      height: Math.max(newCrop.height, minHeight),
      x: Math.min(newCrop.x, 100 - minWidth),
      y: Math.min(newCrop.y, 100 - minHeight),
    };

    video.crop = adjustedCrop;
    setVideos(updatedVideos);
  };

  const handleVideoLoad = (event, index) => {
    const video = event.target;
    setVideoDimensions({ width: video.videoWidth, height: video.videoHeight });
    
    const updatedVideos = [...videos];
    updatedVideos[index].naturalWidth = video.videoWidth;
    updatedVideos[index].naturalHeight = video.videoHeight;
    
    // Calculate initial crop based on current aspect ratio
    const initialCrop = calculateCrop(video.videoWidth, video.videoHeight, aspectRatio);
    updatedVideos[index].crop = initialCrop;
    
    setVideos(updatedVideos);
  };

  const handleVideoTypeSelect = (type) => {
    setVideoType(type);
    if (type === 'split') {
      setJoinType(null);
    } else {
      setJoinType(null);
      setSelectedPreset(null);
    }
  };

  const handleJoinTypeSelect = (type) => {
    setJoinType(type);
    setSelectedPreset(null);
  };

  const handleAspectRatioChange = (ratio) => {
    setSelectedAspectRatio(ratio);
    const newAspectRatio = aspectRatios[ratio];
    setAspectRatio(newAspectRatio);

    // Update crop for all videos
    const updatedVideos = videos.map(video => {
      const { naturalWidth, naturalHeight } = video;
      const newCrop = calculateCrop(naturalWidth, naturalHeight, newAspectRatio);
      return { ...video, crop: newCrop };
    });

    setVideos(updatedVideos);
  };

  const calculateCrop = (width, height, aspectRatio) => {
    let newWidth, newHeight;

    if (width / height > aspectRatio) {
      // Video is wider than the aspect ratio
      newHeight = height;
      newWidth = height * aspectRatio;
    } else {
      // Video is taller than the aspect ratio
      newWidth = width;
      newHeight = width / aspectRatio;
    }

    const x = (width - newWidth) / 2;
    const y = (height - newHeight) / 2;

    return {
      unit: '%',
      width: (newWidth / width) * 100,
      height: (newHeight / height) * 100,
      x: (x / width) * 100,
      y: (y / height) * 100,
    };
  };

  const handlePresetSelect = (preset) => {
    setSelectedPreset(preset);
    const newVideo = {
      file: null,
      url: preset.url,
      crop: { unit: '%', width: 100, height: 100 },
    };
    setVideos([...videos, newVideo]);
  };

  const handleNext = () => {
    const processedVideos = videos.map(video => ({
      file: video.file,
      url: video.url,
      crop: video.crop,
    }));
    setVideoData({
      videos: processedVideos,
      videoType,
      joinType,
      aspectRatio: selectedAspectRatio,
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Upload & Crop</h2>
      
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">1. Select Video Type</h3>
        <div className="flex space-x-4">
          <button
            onClick={() => handleVideoTypeSelect('single')}
            className={`px-4 py-2 rounded ${videoType === 'single' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
          >
            Single Video
          </button>
          <button
            onClick={() => handleVideoTypeSelect('split')}
            className={`px-4 py-2 rounded ${videoType === 'split' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
          >
            Split Video
          </button>
        </div>
      </div>

      {videoType === 'split' && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">2. Select Split Type</h3>
          <div className="flex space-x-4">
            <button
              onClick={() => handleJoinTypeSelect('vertical')}
              className={`px-4 py-2 rounded ${joinType === 'vertical' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
            >
              Vertical Split
            </button>
            <button
              onClick={() => handleJoinTypeSelect('horizontal')}
              className={`px-4 py-2 rounded ${joinType === 'horizontal' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
            >
              Horizontal Split
            </button>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">3. Select Aspect Ratio</h3>
        <div className="flex space-x-4">
          {Object.keys(aspectRatios).map((ratio) => (
            <button
              key={ratio}
              onClick={() => handleAspectRatioChange(ratio)}
              className={`px-4 py-2 rounded ${selectedAspectRatio === ratio ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">4. Upload Video</h3>
        <div className="flex justify-center items-center border-2 border-dashed border-gray-300 rounded-lg p-6">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="video/*"
              onChange={handleVideoUpload}
              className="hidden"
            />
            <div className="flex flex-col items-center">
              <FiUpload className="text-4xl text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">Upload video or drag and drop</span>
            </div>
          </label>
        </div>
      </div>

      {videos.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Uploaded Video</h3>
          {videos.map((video, index) => (
            <div key={index} className="border rounded p-4">
              <ReactCrop
                crop={video.crop}
                onChange={(newCrop) => handleCropChange(newCrop, index)}
                aspect={aspectRatio}
                minWidth={100}
                minHeight={100}
              >
                <video
                  ref={videoRef}
                  src={video.url}
                  style={{ maxWidth: '100%' }}
                  controls
                  onLoadedMetadata={(e) => handleVideoLoad(e, index)}
                />
              </ReactCrop>
              <button
                onClick={() => handleRemoveVideo(index)}
                className="mt-2 px-4 py-2 bg-red-500 text-white rounded"
              >
                <FiTrash2 className="inline mr-2" />
                Remove
              </button>
            </div>
          ))}
        </div>
      )}

      {videoType === 'split' && joinType && videos.length === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">5. Select Game Preset for Second Video</h3>
          <div className="grid grid-cols-2 gap-4">
            {gamePresets.map((preset) => (
              <div key={preset.name} className="border rounded p-4">
                <video src={preset.url} style={{ width: '100%' }} controls />
                <p className="mt-2 text-sm text-gray-600">{preset.name}</p>
                <button
                  onClick={() => handlePresetSelect(preset)}
                  className="mt-2 px-4 py-2 bg-indigo-600 text-white rounded w-full"
                >
                  Select
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {videos.length > 0 && (
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-2">Preview</h3>
          <Player
            component={MyComposition2}
            durationInFrames={300}
            fps={30}
            compositionWidth={1920}
            compositionHeight={1080}
            style={{
              width: '100%',
              height: 'auto',
            }}
            inputProps={{
              videos: videos.map(v => v.url),
              videoType,
              joinType,
              aspectRatio: selectedAspectRatio,
              subtitles: [],
              subtitleStyle: {},
            }}
          />
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => {
            setVideos([]);
            setVideoType(null);
            setJoinType(null);
            setSelectedPreset(null);
          }}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Reset
        </button>
        <button
          onClick={handleNext}
          disabled={videos.length === 0 || (videoType === 'split' && videos.length < 2)}
          className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
        >
          <FiCheck className="inline mr-2" />
          Next
        </button>
      </div>
    </div>
  );
}