import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FiUpload, FiTrash2 } from 'react-icons/fi';
import bottomVideoOptions from './bottomVideoOptions';

const UploadAndCropCleaner = React.memo(({ setVideoData, state, setState }) => {
  console.log('UploadAndCropCleaner rendered', { state, setState });

  const [videos, setVideos] = useState(state?.videos || []);
  const [selectedBottomVideo, setSelectedBottomVideo] = useState(
    state?.selectedBottomVideo || bottomVideoOptions[0]
  );

  // Log initial state of selectedBottomVideo
  useEffect(() => {
    console.log('Initial selectedBottomVideo:', selectedBottomVideo);
  }, []);

  const updateState = useCallback(() => {
    console.log('updateState called');
    const newState = {
      videos,
      selectedBottomVideo,
    };
    console.log('New state to be set:', newState);
    if (typeof setState !== 'function') {
      console.error('setState is not a function', setState);
      return;
    }
    try {
      setState(newState);
      setVideoData(newState);
      console.log('State updated successfully');
    } catch (error) {
      console.error('Error updating state:', error);
    }
  }, [videos, selectedBottomVideo, setState, setVideoData]);

  useEffect(() => {
    console.log('UploadAndCropCleaner useEffect triggered');
    updateState();
  }, [videos, selectedBottomVideo, updateState]);

  const handleVideoUpload = useCallback((event) => {
    console.log('handleVideoUpload called');
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const video = document.createElement('video');
      video.src = url;
      video.onloadedmetadata = () => {
        const newVideo = {
          file,
          url,
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
        };
        setVideos([newVideo]);
        console.log('New video set:', newVideo);
      };
    }
  }, []);

  const handleRemoveVideo = useCallback(() => {
    console.log('handleRemoveVideo called');
    setVideos([]);
  }, []);

  const handleBottomVideoSelect = useCallback((option) => {
    console.log('handleBottomVideoSelect called', option);
    setSelectedBottomVideo(option);
  }, []);

  const memoizedBottomVideoOptions = useMemo(() => bottomVideoOptions, []);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="bg-gray-600 shadow-md rounded-lg p-8">
        <div className="space-y-8">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Select Bottom Video</h3>
            <select
              value={selectedBottomVideo.category}
              onChange={(e) => {
                const newOption = memoizedBottomVideoOptions.find(
                  (option) => option.category === e.target.value
                );
                console.log('New bottom video selected:', newOption);
                handleBottomVideoSelect(newOption);
              }}
              className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            >
              {memoizedBottomVideoOptions.map((option) => (
                <option key={option.category} value={option.category}>
                  {option.category}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Upload Top Video</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="flex-1">
                {videos.length === 0 ? (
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
                        <span className="text-sm text-gray-500">
                          Upload Top Video
                        </span>
                      </div>
                    </label>
                  </div>
                ) : (
                  <button
                    onClick={handleRemoveVideo}
                    className="mt-2 px-4 py-2 bg-red-500 text-white rounded w-full"
                  >
                    <FiTrash2 className="inline mr-2" />
                    Remove Video
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default UploadAndCropCleaner;
