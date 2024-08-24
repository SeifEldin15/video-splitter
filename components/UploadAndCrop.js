import React, { useState, useRef } from 'react';
import { Player } from '@remotion/player';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { FiUpload, FiTrash2, FiChevronDown, FiCheck } from 'react-icons/fi';
import { MyComposition } from './MyComposition';

const aspectRatios = {
  '16:9': 16 / 9,
  '9:16': 9 / 16,
  '1:1': 1,
};

const gamePresets = [
  { name: 'Fortnite', aspectRatio: '16:9' },
  { name: 'Minecraft', aspectRatio: '16:9' },
  { name: 'Among Us', aspectRatio: '16:9' },
  { name: 'PUBG Mobile', aspectRatio: '9:16' },
];

export default function UploadAndCrop({ setVideoData }) {
  const [videos, setVideos] = useState([]);
  const [joinType, setJoinType] = useState(null);
  const [crop, setCrop] = useState({ unit: '%', width: 100, height: 100 });
  const [selectedAspectRatio, setSelectedAspectRatio] = useState('16:9');
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const videoRef = useRef(null);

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
    updatedVideos[index].crop = newCrop;
    setVideos(updatedVideos);
  };

  const handleJoinTypeSelect = (type) => {
    setJoinType(type);
  };

  const handleAspectRatioChange = (ratio) => {
    setSelectedAspectRatio(ratio);
    setCrop({ ...crop, aspect: aspectRatios[ratio] });
  };

  const handlePresetSelect = (preset) => {
    setSelectedPreset(preset);
    setSelectedAspectRatio(preset.aspectRatio);
    setCrop({ ...crop, aspect: aspectRatios[preset.aspectRatio] });
  };

  const handleNext = () => {
    // Process the videos and crops, then call setVideoData
    const processedVideos = videos.map(video => ({
      file: video.file,
      crop: video.crop,
    }));
    setVideoData({
      videos: processedVideos,
      joinType,
      aspectRatio: selectedAspectRatio,
    });
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Upload & Crop</h2>
      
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

      <div className="relative">
        <button
          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          className="w-full text-left px-4 py-2 bg-white border rounded flex items-center justify-between"
        >
          {selectedPreset ? selectedPreset.name : 'Select Game Preset'}
          <FiChevronDown />
        </button>
        {isDropdownOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow-lg">
            {gamePresets.map((preset) => (
              <button
                key={preset.name}
                onClick={() => {
                  handlePresetSelect(preset);
                  setIsDropdownOpen(false);
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                {preset.name}
              </button>
            ))}
          </div>
        )}
      </div>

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

      <div className="space-y-4">
        {videos.map((video, index) => (
          <div key={index} className="border rounded p-4">
            <ReactCrop
              crop={video.crop}
              onChange={(newCrop) => handleCropChange(newCrop, index)}
              aspect={aspectRatios[selectedAspectRatio]}
            >
              <video
                ref={videoRef}
                src={video.url}
                style={{ maxWidth: '100%' }}
                controls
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

      {videos.length > 0 && (
        <div className="mt-4">
          <h3 className="text-lg font-semibold mb-2">Preview</h3>
          <Player
            component={MyComposition}
            durationInFrames={300}
            fps={30}
            compositionWidth={1920}
            compositionHeight={1080}
            style={{
              width: '100%',
              height: 'auto',
            }}
            inputProps={{
              videos: videos.map(v => ({ url: v.url, crop: v.crop })),
              joinType,
              aspectRatio: selectedAspectRatio,
            }}
          />
        </div>
      )}

      <div className="flex justify-between">
        <button
          onClick={() => setVideos([])}
          className="px-4 py-2 bg-gray-200 rounded"
        >
          Back
        </button>
        <button
          onClick={handleNext}
          disabled={videos.length === 0}
          className="px-4 py-2 bg-indigo-600 text-white rounded disabled:opacity-50"
        >
          <FiCheck className="inline mr-2" />
          Next
        </button>
      </div>
    </div>
  );
}