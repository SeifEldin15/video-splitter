'use client';

import React, { useState, useRef, useCallback } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

export default function VideoJoiner() {
  const [leftVideo, setLeftVideo] = useState(null);
  const [rightVideo, setRightVideo] = useState(null);
  const [outputVideo, setOutputVideo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [leftVideoPreview, setLeftVideoPreview] = useState(null);
  const [rightVideoPreview, setRightVideoPreview] = useState(null);
  const [leftVideoCrop, setLeftVideoCrop] = useState({
    unit: '%',
    width: 100,
    aspect: 640 / 720,
  });
  const [rightVideoCrop, setRightVideoCrop] = useState({
    unit: '%',
    width: 100,
    aspect: 640 / 720,
  });
  const leftVideoRef = useRef(null);
  const rightVideoRef = useRef(null);

  const handleVideoChange = (position, file) => {
    if (position === 'left') {
      setLeftVideo(file);
      setLeftVideoPreview(file ? URL.createObjectURL(file) : null);
    } else {
      setRightVideo(file);
      setRightVideoPreview(file ? URL.createObjectURL(file) : null);
    }
  };

  const handleCropChange = (newCrop, position) => {
    if (position === 'left') {
      setLeftVideoCrop(newCrop);
    } else {
      setRightVideoCrop(newCrop);
    }
  };

  const handleCropComplete = (crop, videoRef) => {
    if (videoRef.current && crop.width && crop.height) {
      const video = videoRef.current;
      const scaleX = video.videoWidth / video.offsetWidth;
      const scaleY = video.videoHeight / video.offsetHeight;
      return {
        x: Math.round(crop.x * scaleX),
        y: Math.round(crop.y * scaleY),
        width: Math.round(crop.width * scaleX),
        height: Math.round(crop.height * scaleY),
      };
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!leftVideo || !rightVideo) return;

    setIsProcessing(true);
    const formData = new FormData();
    formData.append('leftVideo', leftVideo);
    formData.append('rightVideo', rightVideo);

    const leftCropData = handleCropComplete(leftVideoCrop, leftVideoRef);
    const rightCropData = handleCropComplete(rightVideoCrop, rightVideoRef);

    formData.append('leftCrop', JSON.stringify(leftCropData));
    formData.append('rightCrop', JSON.stringify(rightCropData));

    try {
      const response = await fetch('/api/join-horizontally', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Video processing failed');

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setOutputVideo(url);
    } catch (error) {
      console.error('Error processing videos:', error);
      alert('An error occurred while processing the videos.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="main-content-container">
      <div class="video-editor-header-container">
        <h1 class="video-editor-header">Video Editor</h1>
        <p>(beta)</p>
      </div>

      <div className="min-h-screen custom-color from-purple-100 to-indigo-200 py-12 px-4 sm:px-6 lg:px-8">
        <div className=" mx-auto custom-color rounded-xl shadow-md overflow-hidden">
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {['left', 'right'].map((position) => (
                <div
                  key={position}
                  className="custom-color custom-border p-6 rounded-lg"
                >
                  <label
                    htmlFor={`${position}Video`}
                    className="block text-lg font-medium custom-text-color mb-4"
                  >
                    {position.charAt(0).toUpperCase() + position.slice(1)}{' '}
                    Video:
                  </label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 custom-border2 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      {position === 'left' && leftVideoPreview ? (
                        <ReactCrop
                          crop={leftVideoCrop}
                          onChange={(newCrop) =>
                            handleCropChange(newCrop, 'left')
                          }
                          onComplete={(crop) => setLeftVideoCrop(crop)}
                          aspect={640 / 720}
                        >
                          <video
                            src={leftVideoPreview}
                            controls
                            ref={leftVideoRef}
                            className="w-full h-auto max-h-96 object-contain rounded-lg"
                          />
                        </ReactCrop>
                      ) : position === 'right' && rightVideoPreview ? (
                        <ReactCrop
                          crop={rightVideoCrop}
                          onChange={(newCrop) =>
                            handleCropChange(newCrop, 'right')
                          }
                          onComplete={(crop) => setRightVideoCrop(crop)}
                          aspect={640 / 720}
                        >
                          <video
                            src={rightVideoPreview}
                            controls
                            ref={rightVideoRef}
                            className="w-full h-auto max-h-96 object-contain rounded-lg"
                          />
                        </ReactCrop>
                      ) : (
                        <>
                          <svg
                            className="mx-auto h-12 w-12 custom-text-color2"
                            stroke="currentColor"
                            fill="none"
                            viewBox="0 0 48 48"
                            aria-hidden="true"
                          >
                            <path
                              d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                          <div className="flex text-sm ">
                            <label
                              htmlFor={`${position}Video`}
                              className="relative cursor-pointer rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                            >
                              <span>Upload a file</span>
                              <input
                                id={`${position}Video`}
                                name={`${position}Video`}
                                type="file"
                                accept="video/*"
                                onChange={(e) =>
                                  handleVideoChange(
                                    position,
                                    e.target.files?.[0] || null
                                  )
                                }
                                className="sr-only"
                                required
                              />
                            </label>
                            <p className="pl-1">or drag and drop</p>
                          </div>
                          <p className="text-xs custom-text-color">
                            MP4, MOV up to 10MB
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <div>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition duration-150 ease-in-out"
                >
                  {isProcessing ? (
                    <>
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    'Join Videos'
                  )}
                </button>
              </div>
            </form>
          </div>
          {outputVideo && (
            <div className="bg-gray-50 px-4 py-5 sm:p-6">
              <h2 className="text-lg font-medium custom-text-color mb-4">
                Output Video:
              </h2>
              <div className="flex justify-center">
                <video
                  src={outputVideo}
                  controls
                  className="w-full max-w-md rounded-lg shadow-md"
                />
              </div>
              <div className="mt-4 flex justify-center">
                <a
                  href={outputVideo}
                  download="joined_video.mp4"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  <svg
                    className="-ml-1 mr-2 h-5 w-5"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Download Joined Video
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
