import React, { useState, useEffect, useCallback, useRef } from "react";
import { Player } from "@remotion/player";
import ReactCrop from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import {
  FiUpload,
  FiTrash2,
  FiCheck,
  FiMonitor,
  FiSmartphone,
  FiSquare,
  FiFilm,
  FiColumns,
  FiAlignCenter,
  FiChevronRight,
  FiRotateCw,
  FiZoomIn,
  FiZoomOut,
} from "react-icons/fi";
import { MyComposition2 } from "./MyComposition2";

const aspectRatios = {
  "16:9": { value: 16 / 9, icon: FiMonitor, label: "Landscape" },
  "9:16": { value: 9 / 16, icon: FiSmartphone, label: "Portrait" },
  "1:1": { value: 1, icon: FiSquare, label: "Square" },
};

const videoTypes = [
  { type: "single", icon: FiFilm, label: "Single Video" },
  { type: "split", icon: FiColumns, label: "Split Video" },
];

const splitTypes = [
  { type: "vertical", icon: FiColumns, label: "Side by Side" },
  { type: "horizontal", icon: FiAlignCenter, label: "Top and Bottom" },
];

const gamePresets = [
  {
    name: "Subway Surfers",
    aspectRatio: "16:9",
    url: "/presets/subway-720x640.mp4",
  },
  {
    name: "Minecraft",
    aspectRatio: "16:9",
    url: "https://assets.clippergoat.com/editor-assets/videos/subway-720x640.mp4",
  },
  { name: "Among Us", aspectRatio: "16:9", url: "/presets/among-us.mp4" },
  { name: "PUBG Mobile", aspectRatio: "9:16", url: "/presets/pubg-mobile.mp4" },
];

export default function UploadAndCrop({ setVideoData, state, setState }) {
  const [videos, setVideos] = useState(state?.videos || []);
  const [videoType, setVideoType] = useState(state?.videoType || null);
  const [joinType, setJoinType] = useState(state?.joinType || null);
  const [selectedAspectRatio, setSelectedAspectRatio] = useState(
    state?.selectedAspectRatio || "9:16"
  );
  const [crop, setCrop] = useState(
    state?.crop || { unit: "%", x: 0, y: 0, width: 100, height: 100 }
  );
  const [zoom, setZoom] = useState(state?.zoom || 1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(
    state?.croppedAreaPixels || null
  );
  const [selectedPreset, setSelectedPreset] = useState(
    state?.selectedPreset || null
  );
  const [aspectRatio, setAspectRatio] = useState(state?.aspectRatio || 9 / 16);
  const [step, setStep] = useState(state?.step || 1);
  const [crops, setCrops] = useState(state?.crops || {});
  const [splitPercentage, setSplitPercentage] = useState(
    state?.splitPercentage || 50
  );
  const [isTopVideoFlipped, setIsTopVideoFlipped] = useState(
    state?.isTopVideoFlipped || false
  );
  const videoRefs = useRef({});

  useEffect(() => {
    setState({
      videos,
      videoType,
      joinType,
      selectedAspectRatio,
      crop,
      zoom,
      croppedAreaPixels,
      selectedPreset,
      aspectRatio,
      step,
      crops,
      splitPercentage,
      isTopVideoFlipped,
    });
  }, [
    videos,
    videoType,
    joinType,
    selectedAspectRatio,
    crop,
    zoom,
    croppedAreaPixels,
    selectedPreset,
    aspectRatio,
    step,
    crops,
    splitPercentage,
    isTopVideoFlipped,
    setState,
  ]);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleVideoTypeSelect = (type) => {
    setVideoType(type);
    if (type === "single") {
      setJoinType(null);
    }
  };

  const handleJoinTypeSelect = (type) => {
    setJoinType(type);
  };

  const handleAspectRatioChange = (ratio) => {
    setSelectedAspectRatio(ratio);
    const newAspectRatio = aspectRatios[ratio].value;
    setAspectRatio(newAspectRatio);
  };

  const handleVideoUpload = (event, position) => {
    const file = event.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.src = url;
      video.onloadedmetadata = () => {
        const newVideo = {
          file,
          url,
          position,
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
        };
        setVideos((prevVideos) => {
          const updatedVideos = [...prevVideos];
          const existingIndex = updatedVideos.findIndex(
            (v) => v.position === position
          );
          if (existingIndex !== -1) {
            updatedVideos[existingIndex] = newVideo;
          } else {
            updatedVideos.push(newVideo);
          }
          return updatedVideos;
        });
      };
    }
  };

  const handleRemoveVideo = (position) => {
    setVideos((prevVideos) =>
      prevVideos.filter((v) => v.position !== position)
    );
  };

  const handlePresetSelect = (preset) => {
    setSelectedPreset(preset);
    const newVideo = {
      file: null,
      url: preset.url,
      position: joinType === "vertical" ? "right" : "bottom",
      crop: { unit: "%", width: 100, height: 100 },
    };
    setVideos((prevVideos) => {
      const updatedVideos = prevVideos.filter(
        (v) => v.position !== newVideo.position
      );
      return [...updatedVideos, newVideo];
    });
  };

  const handleCropChange = (crop, videoPosition) => {
    setCrops((prevCrops) => ({
      ...prevCrops,
      [videoPosition]: crop,
    }));
  };

  const handleNext = () => {
    const processedVideos = videos.map((video) => ({
      file: video.file,
      url: video.url,
      position: video.position,
      width: video.width,
      height: video.height,
      crop: crops[video.position] || {
        unit: "%",
        width: 100,
        height: 100,
        x: 0,
        y: 0,
      },
    }));

    if (
      selectedPreset &&
      !videos.find(
        (v) => v.position === (joinType === "vertical" ? "right" : "bottom")
      )
    ) {
      processedVideos.push({
        file: null,
        url: selectedPreset.url,
        position: joinType === "vertical" ? "right" : "bottom",
        width: 1920,
        height: 1080,
        crop: { unit: "%", width: 100, height: 100, x: 0, y: 0 },
      });
    }

    setVideoData({
      videos: processedVideos,
      videoType,
      joinType,
      aspectRatio: selectedAspectRatio,
      selectedPreset,
      splitPercentage,
      isTopVideoFlipped,
    });
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const isNextButtonEnabled = () => {
    if (step === 4) {
      if (videoType === "single") {
        return videos.length > 0;
      } else if (videoType === "split") {
        return videos.length >= 2 || (videos.length === 1 && selectedPreset);
      }
    }
    return true;
  };

  const renderStepIndicator = () => (
    <div className="flex justify-between items-center mb-8">
      {[1, 2, 3, 4, 5].map((s) => (
        <div key={s} className="flex flex-col items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              s <= step
                ? "bg-indigo-600 text-white"
                : "bg-gray-200 text-gray-600"
            }`}
          >
            {s}
          </div>
          <span className="text-xs mt-1">{stepLabels[s]}</span>
        </div>
      ))}
    </div>
  );

  const renderStep = () => {
    switch (step) {
      case 1:
        return renderVideoTypeSelection();
      case 2:
        return videoType === "split"
          ? renderSplitTypeSelection()
          : renderAspectRatioSelection();
      case 3:
        return renderAspectRatioSelection();
      case 4:
        return videoType === "split"
          ? renderSplitUploadAndPreset()
          : renderUploadSection();
      case 5:
        return renderCropSection();
      default:
        return null;
    }
  };

  const renderVideoTypeSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Select Video Type</h3>
      <div className="grid grid-cols-2 gap-4">
        {videoTypes.map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            onClick={() => {
              handleVideoTypeSelect(type);
              nextStep();
            }}
            className="flex flex-col items-center justify-center p-6 border-2 rounded-lg hover:border-indigo-600 transition-colors duration-200"
          >
            <Icon className="w-12 h-12 mb-2 text-indigo-600" />
            <span className="text-lg font-medium">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderSplitTypeSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Select Split Type</h3>
      <div className="grid grid-cols-2 gap-4">
        {splitTypes.map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            onClick={() => {
              handleJoinTypeSelect(type);
              nextStep();
            }}
            className="flex flex-col items-center justify-center p-6 border-2 rounded-lg hover:border-indigo-600 transition-colors duration-200"
          >
            <Icon className="w-12 h-12 mb-2 text-indigo-600" />
            <span className="text-lg font-medium">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderAspectRatioSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Select Aspect Ratio</h3>
      <div className="grid grid-cols-3 gap-4">
        {Object.entries(aspectRatios).map(([ratio, { icon: Icon, label }]) => (
          <button
            key={ratio}
            onClick={() => {
              handleAspectRatioChange(ratio);
              nextStep();
            }}
            className="flex flex-col items-center justify-center p-6 border-2 rounded-lg hover:border-indigo-600 transition-colors duration-200"
          >
            <Icon className="w-12 h-12 mb-2 text-indigo-600" />
            <span className="text-lg font-medium">{label}</span>
            <span className="text-sm mt-1">{ratio}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderSplitUploadAndPreset = () => (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Split Percentage</h3>
        <input
          type="range"
          min="10"
          max="90"
          value={splitPercentage}
          onChange={(e) => setSplitPercentage(Number(e.target.value))}
          className="w-full"
        />
        <div className="text-center">{splitPercentage}%</div>
      </div>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Upload First Video</h3>
        <div className="grid grid-cols-1 gap-4">
          {renderUploadButton(joinType === "vertical" ? "left" : "top")}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Second Video Options</h3>
        <div className="space-y-6">
          <div>
            <h4 className="text-md font-medium mb-2">Upload Second Video</h4>
            {renderUploadButton(joinType === "vertical" ? "right" : "bottom")}
          </div>
          <div className="flex items-center">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink mx-4 text-gray-600 font-medium">
              OR
            </span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>
          <div>
            <h4 className="text-md font-medium mb-2">Select a Preset</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {gamePresets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handlePresetSelect(preset)}
                  className={`flex flex-col items-center justify-center p-2 border-2 rounded-lg transition-colors duration-200 ${
                    selectedPreset?.name === preset.name
                      ? "border-indigo-600 bg-indigo-50"
                      : "hover:border-indigo-600"
                  }`}
                >
                  <img
                    src={preset.thumbnail || preset.url}
                    alt={preset.name}
                    className="w-full h-20 object-cover rounded mb-2"
                  />
                  <span className="text-sm font-medium text-center">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderUploadSection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">
        Upload Video{videoType === "split" ? "s" : ""}
      </h3>
      <div
        className={`grid ${
          videoType === "split" ? "grid-cols-2" : "grid-cols-1"
        } gap-4`}
      >
        {videoType === "single" && renderUploadButton("single")}
        {videoType === "split" && (
          <>
            {renderUploadButton(joinType === "vertical" ? "left" : "top")}
            {renderUploadButton(joinType === "vertical" ? "right" : "bottom")}
          </>
        )}
      </div>
      {videos.length > 0 && renderCropSection()}
    </div>
  );

  const renderUploadButton = (position) => {
    const labels = {
      single: "Upload Video",
      left: "Upload Left Video",
      right: "Upload Right Video",
      top: "Upload Top Video",
      bottom: "Upload Bottom Video",
    };

    return (
      <div className="flex-1">
        <div className="flex justify-center items-center border-2 border-dashed border-gray-300 rounded-lg p-6">
          <label className="cursor-pointer">
            <input
              type="file"
              accept="video/*"
              onChange={(e) => handleVideoUpload(e, position)}
              className="hidden"
            />
            <div className="flex flex-col items-center">
              <FiUpload className="text-4xl text-gray-400 mb-2" />
              <span className="text-sm text-gray-500">{labels[position]}</span>
            </div>
          </label>
        </div>
        {videos.find((v) => v.position === position) && (
          <button
            onClick={() => handleRemoveVideo(position)}
            className="mt-2 px-4 py-2 bg-red-500 text-white rounded w-full"
          >
            <FiTrash2 className="inline mr-2" />
            Remove
          </button>
        )}
      </div>
    );
  };

  const renderCropSection = () => {
    const getInitialCrop = (video, videoType, aspectRatio, joinType) => {
      const isSplit = videoType === "split";

      const videoElement = document.createElement("video");
      videoElement.src = video.url;

      return new Promise((resolve) => {
        videoElement.onloadedmetadata = () => {
          const videoWidth = videoElement.videoWidth;
          const videoHeight = videoElement.videoHeight;
          const videoAspect = videoWidth / videoHeight;
          const targetAspect = aspectRatios[aspectRatio].value;

          let crop;
          if (isSplit) {
            let splitTargetAspect;
            if (joinType === "vertical") {
              splitTargetAspect = targetAspect / 2;
            } else {
              splitTargetAspect = targetAspect * 2;
            }

            if (videoAspect > splitTargetAspect) {
              const cropWidth = (splitTargetAspect / videoAspect) * 100;
              crop = {
                unit: "%",
                width: cropWidth,
                height: 100,
                x: (100 - cropWidth) / 2,
                y: 0,
              };
            } else {
              const cropHeight = (videoAspect / splitTargetAspect) * 100;
              crop = {
                unit: "%",
                width: 100,
                height: cropHeight,
                x: 0,
                y: (100 - cropHeight) / 2,
              };
            }
          } else {
            if (videoAspect > targetAspect) {
              const cropWidth = (targetAspect / videoAspect) * 100;
              crop = {
                unit: "%",
                width: cropWidth,
                height: 100,
                x: (100 - cropWidth) / 2,
                y: 0,
              };
            } else {
              const cropHeight = (videoAspect / targetAspect) * 100;
              crop = {
                unit: "%",
                width: 100,
                height: cropHeight,
                x: 0,
                y: (100 - cropHeight) / 2,
              };
            }
          }
          resolve(crop);
        };
      });
    };

    const handleVideoTimeUpdate = (e, position) => {
      const currentTime = e.target.currentTime;
      Object.keys(videoRefs.current).forEach((key) => {
        if (key !== position && videoRefs.current[key]) {
          videoRefs.current[key].currentTime = currentTime;
        }
      });
    };

    const handleVideoPlayPause = (isPlaying, position) => {
      Object.keys(videoRefs.current).forEach((key) => {
        if (key !== position && videoRefs.current[key]) {
          if (isPlaying) {
            videoRefs.current[key].play();
          } else {
            videoRefs.current[key].pause();
          }
        }
      });
    };

    const handleZoom = (delta, videoPosition) => {
      const video = videos.find((v) => v.position === videoPosition);
      const currentCrop = crops[videoPosition] || {
        unit: "%",
        width: 100,
        height: 100,
        x: 0,
        y: 0,
      };

      // Calculate new crop dimensions
      const newWidth = Math.max(100, Math.min(currentCrop.width + delta, 200));
      const newHeight = Math.max(
        100,
        Math.min(currentCrop.height + delta, 200)
      );

      // Adjust x and y to keep the crop centered
      const newX = Math.max(
        0,
        Math.min(
          currentCrop.x - (newWidth - currentCrop.width) / 2,
          100 - newWidth
        )
      );
      const newY = Math.max(
        0,
        Math.min(
          currentCrop.y - (newHeight - currentCrop.height) / 2,
          100 - newHeight
        )
      );

      const newCrop = {
        ...currentCrop,
        width: newWidth,
        height: newHeight,
        x: newX,
        y: newY,
      };

      handleCropChange(newCrop, videoPosition);
    };

    return (
      <div className="mt-8 space-y-4">
        <h3 className="text-lg font-semibold">Crop Video</h3>
        {videos.map((video, index) => (
          <div key={index} className="border rounded-lg p-4 bg-gray-100">
            <div className="relative aspect-video">
              <ReactCrop
                crop={
                  crops[video.position] || {
                    unit: "%",
                    width: 100,
                    height: 100,
                    x: 0,
                    y: 0,
                  }
                }
                onChange={(_, percentCrop) =>
                  handleCropChange(percentCrop, video.position)
                }
                aspect={aspectRatios[selectedAspectRatio].value}
                locked={true}
              >
                <video
                  ref={(el) => (videoRefs.current[video.position] = el)}
                  src={video.url}
                  className="w-full h-full object-contain"
                  controls
                  onTimeUpdate={(e) => handleVideoTimeUpdate(e, video.position)}
                  onPlay={() => handleVideoPlayPause(true, video.position)}
                  onPause={() => handleVideoPlayPause(false, video.position)}
                  style={
                    video.position === "top" && isTopVideoFlipped
                      ? { transform: "scaleX(-1)" }
                      : {}
                  }
                  onLoadedMetadata={(e) => {
                    getInitialCrop(
                      video,
                      videoType,
                      selectedAspectRatio,
                      joinType
                    ).then((initialCrop) => {
                      handleCropChange(initialCrop, video.position);
                    });
                  }}
                />
              </ReactCrop>
            </div>
            <div className="mt-2 flex justify-center space-x-4">
              <button
                onClick={() => handleZoom(-5, video.position)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                <FiZoomOut className="inline mr-2" />
                Zoom Out
              </button>
              <button
                onClick={() => handleZoom(5, video.position)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
              >
                <FiZoomIn className="inline mr-2" />
                Zoom In
              </button>
            </div>
          </div>
        ))}
        {videoType === "split" && joinType === "horizontal" && (
          <div className="flex items-center justify-between">
            <span>Flip top video:</span>
            <button
              onClick={() => setIsTopVideoFlipped(!isTopVideoFlipped)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
            >
              <FiRotateCw className="inline mr-2" />
              {isTopVideoFlipped ? "Unflip" : "Flip"}
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-8">Create Your Video</h2>
      {renderStepIndicator()}
      <div className="bg-white shadow-md rounded-lg p-8">{renderStep()}</div>
      <div className="mt-8 flex justify-between">
        {step > 1 && (
          <button
            onClick={prevStep}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200"
          >
            Back
          </button>
        )}
        {step < 5 && (
          <button
            onClick={nextStep}
            disabled={!isNextButtonEnabled()}
            className="ml-auto px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next <FiChevronRight className="inline ml-2" />
          </button>
        )}
        {step === 5 && (
          <button
            onClick={handleNext}
            disabled={
              videos.length === 0 ||
              (videoType === "split" && videos.length < 2 && !selectedPreset)
            }
            className="ml-auto px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FiCheck className="inline mr-2" />
            Preview Video
          </button>
        )}
      </div>
    </div>
  );
}

const stepLabels = {
  1: "Video Type",
  2: "Split Type",
  3: "Aspect Ratio",
  4: "Upload & Preset",
  5: "Crop",
};
