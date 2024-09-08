import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  FiUpload,
  FiTrash2,
  FiRefreshCw,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";

const bottomVideoOptions = [
  { category: "Subway Surfers", url: "/presets/subway-720x640.mp4" },
  {
    category: "Minecraft - Garden Mine",
    url: "/presets/GardenMineMinecraft20.mp4",
  },
];

export default function UploadAndCropCleaner({
  setVideoData,
  state,
  setState,
}) {
  const [videos, setVideos] = useState(state?.videos || []);
  const [videoType] = useState("split");
  const [joinType] = useState("horizontal");
  const [selectedAspectRatio] = useState("9:16");
  const [aspectRatio] = useState(9 / 16);
  const [selectedBottomVideo, setSelectedBottomVideo] = useState(
    state?.selectedBottomVideo || bottomVideoOptions[0]
  );
  const [splitPercentage, setSplitPercentage] = useState(
    state?.splitPercentage || 80
  );
  const [mirrorTop, setMirrorTop] = useState(state?.mirrorTop || false);
  const [mirrorBottom, setMirrorBottom] = useState(
    state?.mirrorBottom || false
  );
  const [zoomTop, setZoomTop] = useState(state?.zoomTop || 1);
  const [zoomBottom, setZoomBottom] = useState(state?.zoomBottom || 1);
  const videoRef = useRef(null);
  const bottomVideoRef = useRef(null);
  const containerRef = useRef(null);

  const updatePreview = useCallback(() => {
    if (videoRef.current && bottomVideoRef.current) {
      const containerHeight = containerRef.current.clientHeight;
      const topHeight = (splitPercentage / 100) * containerHeight;
      const bottomHeight = containerHeight - topHeight;

      videoRef.current.style.transform = `scaleX(${
        mirrorTop ? -1 : 1
      }) scale(${zoomTop})`;
      videoRef.current.style.height = `${topHeight}px`;
      videoRef.current.style.objectFit = "cover";

      bottomVideoRef.current.style.transform = `scaleX(${
        mirrorBottom ? -1 : 1
      }) scale(${zoomBottom})`;
      bottomVideoRef.current.style.height = `${bottomHeight}px`;
      bottomVideoRef.current.style.objectFit = "cover";
    }
  }, [splitPercentage, mirrorTop, mirrorBottom, zoomTop, zoomBottom]);

  useEffect(() => {
    updatePreview();
  }, [updatePreview]);

  useEffect(() => {
    setState((prevState) => ({
      ...prevState,
      videos,
      videoType,
      joinType,
      selectedAspectRatio,
      aspectRatio,
      selectedBottomVideo,
      splitPercentage,
      mirrorTop,
      mirrorBottom,
      zoomTop,
      zoomBottom,
    }));

    setVideoData((prevData) => ({
      ...prevData,
      videos,
      videoType,
      joinType,
      selectedAspectRatio,
      aspectRatio,
      selectedBottomVideo,
      splitPercentage,
      mirrorTop,
      mirrorBottom,
      zoomTop,
      zoomBottom,
    }));
  }, [
    videos,
    selectedBottomVideo,
    splitPercentage,
    mirrorTop,
    mirrorBottom,
    zoomTop,
    zoomBottom,
    setState,
    setVideoData,
    videoType,
    joinType,
    selectedAspectRatio,
    aspectRatio,
  ]);

  const handleVideoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.src = url;
      video.onloadedmetadata = () => {
        const newVideo = {
          file,
          url,
          position: "top",
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
        };
        setVideos([newVideo]);
      };
    }
  };

  const handleRemoveVideo = () => {
    setVideos([]);
  };

  const handleBottomVideoSelect = (option) => {
    setSelectedBottomVideo(option);
  };

  const handleSplitPercentageChange = (e) => {
    setSplitPercentage(parseInt(e.target.value));
  };

  const handlePlayPause = () => {
    if (videoRef.current.paused) {
      videoRef.current.play();
      bottomVideoRef.current.play();
    } else {
      videoRef.current.pause();
      bottomVideoRef.current.pause();
    }
  };

  const handleTimeUpdate = (event) => {
    const currentTime = event.target.currentTime;
    if (event.target === videoRef.current) {
      bottomVideoRef.current.currentTime = currentTime;
    } else {
      videoRef.current.currentTime = currentTime;
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h2 className="text-3xl font-bold mb-8">Create Your Split Video</h2>
      <div className="bg-white shadow-md rounded-lg p-8">
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Select Bottom Video</h3>
              <select
                value={selectedBottomVideo.category}
                onChange={(e) =>
                  handleBottomVideoSelect(
                    bottomVideoOptions.find(
                      (option) => option.category === e.target.value
                    )
                  )
                }
                className="block w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
              >
                {bottomVideoOptions.map((option) => (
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
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Split Percentage</h3>
              <div className="flex items-center space-x-4">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={splitPercentage}
                  onChange={handleSplitPercentageChange}
                  className="w-full"
                />
                <span>{splitPercentage}%</span>
              </div>
            </div>
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Video Options</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Top Video</h4>
                  <button
                    onClick={() => setMirrorTop(!mirrorTop)}
                    className={`px-4 py-2 rounded ${
                      mirrorTop
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                  >
                    <FiRefreshCw className="inline mr-2" />
                    Mirror
                  </button>
                  <div className="flex items-center mt-2">
                    <button
                      onClick={() => setZoomTop(Math.max(zoomTop - 0.1, 1))}
                      className="px-2 py-1 bg-gray-200 rounded-l"
                    >
                      <FiZoomOut />
                    </button>
                    <span className="px-4 py-1 bg-gray-100">
                      {zoomTop.toFixed(1)}x
                    </span>
                    <button
                      onClick={() => setZoomTop(Math.min(zoomTop + 0.1, 2))}
                      className="px-2 py-1 bg-gray-200 rounded-r"
                    >
                      <FiZoomIn />
                    </button>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Bottom Video</h4>
                  <button
                    onClick={() => setMirrorBottom(!mirrorBottom)}
                    className={`px-4 py-2 rounded ${
                      mirrorBottom
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                  >
                    <FiRefreshCw className="inline mr-2" />
                    Mirror
                  </button>
                  <div className="flex items-center mt-2">
                    <button
                      onClick={() =>
                        setZoomBottom(Math.max(zoomBottom - 0.1, 1))
                      }
                      className="px-2 py-1 bg-gray-200 rounded-l"
                    >
                      <FiZoomOut />
                    </button>
                    <span className="px-4 py-1 bg-gray-100">
                      {zoomBottom.toFixed(1)}x
                    </span>
                    <button
                      onClick={() =>
                        setZoomBottom(Math.min(zoomBottom + 0.1, 2))
                      }
                      className="px-2 py-1 bg-gray-200 rounded-r"
                    >
                      <FiZoomIn />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Preview</h3>
            <div className="border rounded-lg p-4 bg-gray-100">
              <div
                ref={containerRef}
                className="relative aspect-[9/16] overflow-hidden"
              >
                <video
                  ref={videoRef}
                  src={
                    videos.length > 0 ? videos[0].url : selectedBottomVideo.url
                  }
                  className="w-full object-cover"
                  style={{
                    height: `${splitPercentage}%`,
                    transform: `scaleX(${
                      mirrorTop ? -1 : 1
                    }) scale(${zoomTop})`,
                    transformOrigin: "center center",
                  }}
                  onTimeUpdate={handleTimeUpdate}
                  muted={videos.length === 0}
                />
                <video
                  ref={bottomVideoRef}
                  src={selectedBottomVideo.url}
                  className="w-full object-cover absolute bottom-0 left-0"
                  style={{
                    height: `${100 - splitPercentage}%`,
                    transform: `scaleX(${
                      mirrorBottom ? -1 : 1
                    }) scale(${zoomBottom})`,
                    transformOrigin: "center center",
                  }}
                  onTimeUpdate={handleTimeUpdate}
                  muted
                />
              </div>
              <div className="mt-4">
                <button
                  onClick={handlePlayPause}
                  className="px-4 py-2 bg-blue-500 text-white rounded"
                >
                  Play/Pause
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
