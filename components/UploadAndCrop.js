import React, { useState, useEffect, useCallback } from 'react';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import {
  FiUpload,
  FiTrash2,
  FiMonitor,
  FiSmartphone,
  FiSquare,
  FiFilm,
  FiColumns,
  FiAlignCenter,
  FiChevronRight,
} from 'react-icons/fi';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { useDropzone } from 'react-dropzone';
import GamePresetsSlider from './GamePresetsSlider';
import VideoAudioChecker from './VideoAudioCheck';

const aspectRatios = {
  '16:9': { value: 16 / 9, icon: FiMonitor, label: 'Landscape' },
  '9:16': { value: 9 / 16, icon: FiSmartphone, label: 'Portrait' },
  '1:1': { value: 1, icon: FiSquare, label: 'Square' },
};

const videoTypes = [
  { type: 'single', icon: FiFilm, label: 'Single Video' },
  { type: 'split', icon: FiColumns, label: 'Split Video' },
];

const splitTypes = [
  { type: 'vertical', icon: FiColumns, label: 'Side by Side' },
  { type: 'horizontal', icon: FiAlignCenter, label: 'Top and Bottom' },
];

const Dropzone = ({ onDrop, accept, position, onFileCheck, uploadedVideo }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple: false,
  });

  const labels = {
    single: 'Upload Video',
    left: 'Upload Left Video',
    right: 'Upload Right Video',
    top: 'Upload Top Video',
    bottom: 'Upload Bottom Video',
  };

  return (
    <div
      {...getRootProps()}
      className="flex justify-center items-center border-2 border-dashed custom-border2 rounded-lg cursor-pointer relative overflow-hidden"
      style={{ 
        minHeight: uploadedVideo ? 'auto' : '200px',
        width: uploadedVideo ? 'fit-content' : '100%',
        margin: uploadedVideo ? '0 auto' : 'initial',
        padding: uploadedVideo ? '16px' : '0', // Add padding when video is uploaded
      }}
    >
      <input
        {...getInputProps()}
        onChange={(e) => {
          const file = e.target.files[0];
          if (file) {
            onFileCheck(file);
            onDrop([file]);
          }
        }}
      />
      {uploadedVideo ? (
        <div className="w-full" style={{ maxHeight: '300px', overflow: 'hidden' }}>
          <video
            src={uploadedVideo.url}
            className="w-full h-auto"
            style={{ maxHeight: '300px', objectFit: 'contain' }}
            controls
          />
        </div>
      ) : (
        <div className="flex flex-col items-center text-center p-6">
          <FiUpload className="text-4xl custom-text-color2 mb-2" />
          {isDragActive ? (
            <p>Drop the video here ...</p>
          ) : (
            <p>
              {labels[position]}
              <br />
              or drag and drop
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default function UploadAndCrop({
  setVideoData,
  state,
  setState,
  onCalculatedValue,
  onSkipTranscribe,
  audioStatus,
  setAudioStatus,
}) {
  const [videos, setVideos] = useState(state?.videos || []);
  const [videoType, setVideoType] = useState(state?.videoType || null);
  const [joinType, setJoinType] = useState(state?.joinType || null);

  const [selectedAspectRatio, setSelectedAspectRatio] = useState(
    state?.selectedAspectRatio || 'null'
  );
  const [crop, setCrop] = useState(state?.crop || { x: 0, y: 0 });
  const [zoom, setZoom] = useState(state?.zoom || 1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(
    state?.croppedAreaPixels || null
  );
  const [selectedPreset, setSelectedPreset] = useState(
    state?.selectedPreset || null
  );
  const [aspectRatio, setAspectRatio] = useState(state?.aspectRatio || 16 / 9);
  const [step, setStep] = useState(state?.step || 1);
  const [maxStep, setMaxStep] = useState(state?.maxStep || 1);
  const [crops, setCrops] = useState(state?.crops || {});
  const [fileToCheck, setFileToCheck] = useState(null);
  const [audioStatusArray, setAudioStatusArray] = useState(audioStatus || []);
  const [cropSuccess, setCropSuccess] = useState(false);

  useEffect(() => {
    setState({
      videos,
      crop,
      zoom,
      croppedAreaPixels,
      selectedPreset,
      crops,
      videoType,
      joinType,
      selectedAspectRatio,
      aspectRatio,
      step,
      maxStep,
    });
  }, [
    videos,
    crop,
    zoom,
    croppedAreaPixels,
    selectedPreset,
    crops,
    videoType,
    joinType,
    selectedAspectRatio,
    aspectRatio,
    step,
    maxStep,
    setState,
  ]);

  const onCropComplete = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleVideoTypeSelect = (type) => {
    setVideoType(type);
    if (type === 'single') {
      setJoinType(null);
    }
    setVideos([]);
    setCrops({});
    setSelectedPreset(null);
  };
  console.log('joinType', joinType);
  console.log('videoType', videoType);
  console.log('selectedAspectRatio', selectedAspectRatio);

  const handleJoinTypeSelect = (type) => {
    setJoinType(type);
    setVideos([]);
    setCrops({});
    setSelectedPreset(null);
  };

  const handleAspectRatioChange = (ratio) => {
    setSelectedAspectRatio(ratio);
    const newAspectRatio = aspectRatios[ratio].value;
    setAspectRatio(newAspectRatio);
  };

  const addVideo = (videoData) => {
    setVideos((prevVideos) => {
      const updatedVideos = prevVideos.filter(
        (v) => v.position !== videoData.position
      );
      return [...updatedVideos, videoData];
    });
  };

  const handleVideoDrop = useCallback(
    (acceptedFiles, position) => {
      const file = acceptedFiles[0];
      if (file) {
        const url = URL.createObjectURL(file);
        const video = document.createElement('video');
        video.src = url;
        video.onloadedmetadata = () => {
          const durationInSeconds = video.duration;
          const calculatedValue = durationInSeconds * 30;
          console.log(`Video duration: ${durationInSeconds} seconds`);
          console.log(`Calculated value (duration * 30): ${calculatedValue}`);

          let defaultMuted = false;
          let defaultPrimary = false;

          if (videoType === 'split') {
            if (position === 'bottom' || position === 'right') {
              defaultMuted = true;
            }
            if (position === 'top' || position === 'left') {
              defaultPrimary = true;
            }
          }

          const newVideo = {
            file,
            url,
            position,
            duration: durationInSeconds,
            width: video.videoWidth,
            height: video.videoHeight,
            fileName: file.name,
            calculatedValue: calculatedValue,
            muted: defaultMuted,
            isPrimary: defaultPrimary,
          };

          if (onCalculatedValue) {
            onCalculatedValue(position, calculatedValue);
          }

          addVideo(newVideo);
          setFileToCheck(file);
        };
      }
    },
    [onCalculatedValue, videoType]
  );

  const handlePresetSelect = (preset) => {
    const videoElement = document.createElement('video');
    videoElement.src = preset.url;
    videoElement.onloadedmetadata = () => {
      let position = joinType === 'vertical' ? 'right' : 'bottom';
      let defaultMuted = false;
      let defaultPrimary = false;

      if (videoType === 'split') {
        if (position === 'bottom' || position === 'right') {
          defaultMuted = true;
        }
        if (position === 'top' || position === 'left') {
          defaultPrimary = true;
        }
      }

      const newVideo = {
        file: null,
        url: preset.url,
        position: position,
        duration: videoElement.duration,
        width: videoElement.videoWidth,
        height: videoElement.videoHeight,
        fileName: preset.name,
        muted: defaultMuted,
        isPrimary: defaultPrimary,
      };
      addVideo(newVideo);
    };
  };

  const handleRemoveVideo = (position) => {
    setVideos((prevVideos) =>
      prevVideos.filter((v) => v.position !== position)
    );
  };

  const handleCropChange = (crop, videoPosition) => {
    setCrops((prevCrops) => ({
      ...prevCrops,
      [videoPosition]: crop,
    }));
  };

  const handleCrop = () => {
    const processedVideos = videos.map((video) => ({
      file: video.file,
      url: video.url,
      position: video.position,
      width: video.width,
      height: video.height,
      crop: crops[video.position] || {
        unit: '%',
        width: 100,
        height: 100,
        x: 0,
        y: 0,
      },
      muted: video.muted,
      isPrimary: video.isPrimary,
      duration: video.duration,
    }));

    if (
      selectedPreset &&
      !videos.find(
        (v) => v.position === (joinType === 'vertical' ? 'right' : 'bottom')
      )
    ) {
      processedVideos.push({
        file: null,
        url: selectedPreset.url,
        position: joinType === 'vertical' ? 'right' : 'bottom',
        width: 1920,
        height: 1080,
        crop: { unit: '%', width: 100, height: 100, x: 0, y: 0 },
        muted:
          (videoType === 'split' &&
            (joinType === 'vertical' ? 'right' : 'bottom') === 'bottom') ||
          'left',
        isPrimary:
          (videoType === 'split' &&
            (joinType === 'vertical' ? 'right' : 'bottom') === 'right') ||
          'top',
      });
    }

    setVideoData({
      videos: processedVideos,
      videoType,
      joinType,
      aspectRatio: selectedAspectRatio,
      selectedPreset,
      primaryVideo:
        processedVideos.find((v) => v.isPrimary) || processedVideos[0],
    });

    // Set crop success to true
    setCropSuccess(true);

    setTimeout(() => {
      setCropSuccess(false);
    }, 3000);
  };

  const nextStep = () => {
    setStep((prevStep) => {
      const newStep = prevStep + 1;
      setMaxStep((prevMax) => Math.max(prevMax, newStep));
      return newStep;
    });
  };

  const prevStep = () => {
    setStep((prevStep) => {
      const newStep = prevStep - 1;
      return newStep;
    });

    if (step <= 3) {
      setVideos([]);
      setCrops({});
      setSelectedPreset(null);
    }

    window.scrollTo(0, 0);

    const scrollableContainers = document.querySelectorAll('.custom-scroll');
    scrollableContainers.forEach((container) => {
      container.scrollTop = 0;
    });
  };

  const handleStepClick = (stepNumber) => {
    if (stepNumber <= maxStep) {
      setStep(stepNumber);
      window.scrollTo(0, 0);
    }
  };

  const renderStepIndicator = () => (
    <div className="flex justify-between items-center mb-8 lg:max-w-[88%] md:max-w-[88%] mx-auto gap-1 w-full">
      {[1, 2, 3, 4, 5].map((s) => (
        <div key={s} className="flex flex-col items-center text-center w-1/2 ">
          <button
            onClick={() => handleStepClick(s)}
            disabled={s > maxStep}
            className={`lg:w-9 md:w-9 lg:h-9 md:h-9 w-6 h-6 rounded-full flex items-center justify-center ${
              s === step
                ? 'bg-blue-500 text-white cursor-pointer'
                : 'bg-gray-300 text-gray-600 cursor-pointer'
            }`}
            aria-label={`Go to step ${s}`}
          >
            {s}
          </button>
          <span className="text-xs mt-1">{stepLabels[s]}</span>
        </div>
      ))}
    </div>
  );

  const isNextButtonEnabled = () => {
    if (step === 4) {
      if (videoType === 'single') {
        return videos.length > 0;
      } else if (videoType === 'split') {
        return videos.length >= 2 || (videos.length === 1 && selectedPreset);
      }
    }
    return true;
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return renderVideoTypeSelection();
      case 2:
        return videoType === 'split'
          ? renderSplitTypeSelection()
          : renderAspectRatioSelection();
      case 3:
        return videoType === 'split'
          ? renderAspectRatioSelection()
          : renderUploadSection();
      case 4:
        return videoType === 'split'
          ? renderSplitUploadAndPreset()
          : renderCropSection();
      case 5:
        return videoType === 'split' ? renderCropSection() : null;
      default:
        return null;
    }
  };

  const renderVideoTypeSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold p-2">Select Video Type</h3>
      <div className="responsive-grid">
        {videoTypes.map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            onClick={() => {
              handleVideoTypeSelect(type);
              nextStep();
            }}
            className="box-custom-shadow flex flex-col items-center text-center justify-center p-6 border-2 rounded-lg custom-border max-w-[200px] max-h-[150px]  lg:max-w-[250px] md:max-w-[250px] w-full h-[100vh] lg:max-h-[200px] md:max-h-[200px] mt-3"
          >
            <Icon className="lg:w-12 lg:h-12 md:w-12 md:h-12 w-8 h-8 mb-2 custom-text-color2" />
            <span className="text-lg font-medium">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderSplitTypeSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold p-2">Select Split Type</h3>
      <div className="responsive-grid">
        {splitTypes.map(({ type, icon: Icon, label }) => (
          <button
            key={type}
            onClick={() => {
              handleJoinTypeSelect(type);
              nextStep();
            }}
            className="box-custom-shadow flex flex-col items-center text-center justify-center p-6 border-2 rounded-lg custom-border  duration-200 max-w-[250px] w-full h-[100vh] max-h-[200px] mt-3"
          >
            <Icon className="w-12 h-12 mb-2 custom-text-color2" />
            <span className="text-lg font-medium">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderAspectRatioSelection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold p-2">Select Aspect Ratio</h3>
      <div className="responsive-grid">
        {Object.entries(aspectRatios).map(([ratio, { icon: Icon, label }]) => (
          <button
            key={ratio}
            onClick={() => {
              handleAspectRatioChange(ratio);
              nextStep();
            }}
            className="box-custom-shadow flex flex-col items-center text-center justify-center p-6 border-2 rounded-lg custom-border  duration-200 max-w-[250px] w-full h-[100vh] max-h-[200px] mt-3"
          >
            <Icon className="w-12 h-12 mb-2 custom-text-color2" />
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
        <h3 className="text-lg font-semibold p-2">Upload First Video</h3>
        <div className="">
          {renderDropzone(joinType === 'vertical' ? 'left' : 'top')}
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold p-2">Upload Second Video</h3>
        <div className="space-y-6">
          <div>
            {renderDropzone(joinType === 'vertical' ? 'right' : 'bottom')}
          </div>
          <div className="flex items-center">
            <div className="flex-grow border-t custom-border2"></div>
            <span className="flex-shrink mx-4 font-medium">OR</span>
            <div className="flex-grow border-t custom-border2"></div>
          </div>
          <div>
            <h4 className="text-md font-medium mb-2">Select a Preset</h4>
            <GamePresetsSlider
              selectedPreset={selectedPreset}
              handlePresetSelect={handlePresetSelect}
            />
          </div>
        </div>
      </div>
    </div>
  );

  const renderUploadSection = () => (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold p-2">
        Upload Video{videoType === 'split' ? 's' : ''}
      </h3>
      <div className={videoType === 'split' ? 'grid grid-cols-2 gap-4' : ''}>
        {videoType === 'single' && renderDropzone('single')}
        {videoType === 'split' && (
          <>
            {renderDropzone(joinType === 'vertical' ? 'left' : 'top')}
            {renderDropzone(joinType === 'vertical' ? 'right' : 'bottom')}
          </>
        )}
      </div>
    </div>
  );

  const handleAudioCheck = (hasAudio, position) => {
    setAudioStatusArray((prevStatus) => {
      const newStatus = [...prevStatus];
      const index = videos.findIndex((v) => v.position === position);
      if (index !== -1) {
        newStatus[index] = hasAudio;
      } else {
        newStatus.push(hasAudio);
      }
      return newStatus;
    });
  };

  useEffect(() => {
    setAudioStatus(audioStatusArray);
  }, [audioStatusArray, setAudioStatus]);

  const renderDropzone = (position) => {
    const uploadedVideo = videos.find((v) => v.position === position);

    const isSplit = videoType === 'split';

    return (
      <div className="flex-1">
        <Dropzone
          onDrop={(acceptedFiles) => handleVideoDrop(acceptedFiles, position)}
          accept={{ 'video/*': [] }}
          position={position}
          onFileCheck={handleFileCheck}
          uploadedVideo={uploadedVideo}
        />
        {uploadedVideo && (
          <div className="mt-2">
            <p className="text-sm custom-text-color2 text-center">
              {uploadedVideo.fileName}
            </p>
            <button
              onClick={() => handleRemoveVideo(position)}
              className="mt-2 px-4 py-2 bg-red-500 text-white rounded w-full"
            >
              <FiTrash2 className="inline mr-2" />
              Remove
            </button>
            {isSplit && (
              <div className="mt-2 flex items-center">
                <input
                  type="checkbox"
                  id={`mute-${position}`}
                  checked={uploadedVideo.muted}
                  onChange={() => toggleMute(position)}
                  className="mr-2"
                />
                <label
                  htmlFor={`mute-${position}`}
                  className="text-sm custom-text-color2"
                >
                  Mute
                </label>
              </div>
            )}
            {isSplit && (
              <div className="mt-2 flex items-center">
                <input
                  type="radio"
                  id={`primary-${position}`}
                  name="primaryVideo"
                  checked={uploadedVideo.isPrimary}
                  onChange={() => setPrimary(position)}
                  className="mr-2"
                />
                <label
                  htmlFor={`primary-${position}`}
                  className="text-sm custom-text-color2"
                >
                  Primary
                </label>
              </div>
            )}
            <VideoAudioChecker
              file={uploadedVideo.file}
              onAudioCheck={(hasAudio) => handleAudioCheck(hasAudio, position)}
            />
          </div>
        )}
      </div>
    );
  };

  const toggleMute = (position) => {
    setVideos((prevVideos) =>
      prevVideos.map((video) =>
        video.position === position ? { ...video, muted: !video.muted } : video
      )
    );
  };

  const setPrimary = (position) => {
    setVideos((prevVideos) =>
      prevVideos.map((video) =>
        video.position === position
          ? { ...video, isPrimary: true }
          : { ...video, isPrimary: false }
      )
    );
  };

  const renderCropSection = () => {
    const getInitialCrop = async (video, videoType, aspectRatio, joinType) => {
      const isSplit = videoType === 'split';

      const videoElement = document.createElement('video');
      videoElement.src = video.url;

      return new Promise((resolve) => {
        videoElement.onloadedmetadata = () => {
          const videoWidth = videoElement.videoWidth;
          const videoHeight = videoElement.videoHeight;
          const videoAspect = videoWidth / videoHeight;
          const targetRatioObj = aspectRatios[aspectRatio];

          if (!targetRatioObj) {
            console.error(`Invalid aspect ratio selected: ${aspectRatio}`);
            resolve({ unit: '%', width: 100, height: 100, x: 0, y: 0 });
            return;
          }

          // **Start of Modification**
          // Override targetAspect to 1 when aspectRatio is '9:16' and split type is 'vertical'
          let targetAspect = targetRatioObj.value;
          if (aspectRatio === '9:16' && isSplit && joinType === 'vertical') {
            targetAspect = 1; // Set overall aspect ratio to 1:1
          }
          // **End of Modification**

          let crop;
          if (isSplit) {
            let splitTargetAspect;
            if (joinType === 'vertical') {
              splitTargetAspect = targetAspect / 2;
            } else {
              splitTargetAspect = targetAspect * 2;
            }

            if (videoAspect > splitTargetAspect) {
              const cropWidth = (splitTargetAspect / videoAspect) * 100;
              crop = {
                unit: '%',
                width: cropWidth,
                height: 100,
                x: (100 - cropWidth) / 2,
                y: 0,
              };
            } else {
              const cropHeight = (videoAspect / splitTargetAspect) * 100;
              crop = {
                unit: '%',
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
                unit: '%',
                width: cropWidth,
                height: 100,
                x: (100 - cropWidth) / 2,
                y: 0,
              };
            } else {
              const cropHeight = (videoAspect / targetAspect) * 100;
              crop = {
                unit: '%',
                width: 100,
                height: cropHeight,
                x: 0,
                y: (100 - cropHeight) / 2,
              };
            }
          }
          crop.width = isNaN(crop.width) ? 100 : crop.width;
          crop.height = isNaN(crop.height) ? 100 : crop.height;
          crop.x = isNaN(crop.x) ? 0 : crop.x;
          crop.y = isNaN(crop.y) ? 0 : crop.y;

          resolve(crop);
        };
      });
    };

    return (
      <div className="mt-8 space-y-4">
        <h3 className="text-lg font-semibold p-2">Crop Video</h3>
        <div className="responsive-grid2">
          {videos.map((video, index) => (
            <div
              key={index}
              className="rounded-lg p-4 flex justify-center items-center h-full custom-color2"
            >
              <div className="relative w-full max-w-xs mx-auto"> {/* Changed to max-w-xs */}
                <div className="aspect-video"> {/* Maintain aspect ratio */}
                  <ReactCrop
                    crop={
                      crops[video.position] || {
                        unit: '%',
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
                      src={video.url}
                      className="w-full h-full object-contain" 
                      controls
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
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const handleFileCheck = (file) => {
    setFileToCheck(file);
  };

  return (
    <>
      {renderStepIndicator()}
      <div className="max-w-4xl mx-auto px-4">
        <div className="rounded-lg p-4 md:p-8 custom-border">
          {renderStep()}
        </div>
        <div
          className={`mt-4 flex justify-between ${step === (videoType === 'single' ? 4 : 5) ? ' lg:w-[56%] md:w-[56%]' : ''}`}
        >
          {step > 1 && (
            <button
              onClick={prevStep}
              className="px-4 py-2 md:px-6 md:py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200 text-sm md:text-base"
            >
              Back
            </button>
          )}
          {((videoType === 'single' && step < 4) ||
            (videoType === 'split' && step < 5)) && (
            <button
              onClick={nextStep}
              disabled={!isNextButtonEnabled()}
              className="ml-auto px-4 py-2 md:px-6 md:py-3 custom-button text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
            >
              Next <FiChevronRight className="inline ml-2" />
            </button>
          )}
          {((videoType === 'single' && step === 4) ||
            (videoType === 'split' && step === 5)) && (
            <button
              onClick={handleCrop}
              disabled={
                videos.length === 0 ||
                (videoType === 'split' && videos.length < 2 && !selectedPreset)
              }
              id="generate-step-button"
              className="ml-auto px-4 py-2 md:px-6 md:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 
              disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base flex items-center"
            >
              {cropSuccess ? (
                <>
                  <span className="mr-2">✓</span>
                  Cropped
                </>
              ) : (
                'Crop Video'
              )}
            </button>
          )}
        </div>
        <div
          id="step-for-preview"
          data-join-type={joinType}
          data-video-type={videoType}
          data-video-ratio={selectedAspectRatio}
          className="hidden"
        >
          {JSON.stringify({ joinType, videoType, selectedAspectRatio })}
        </div>
      </div>
    </>
  );
}

const stepLabels = {
  1: 'Video Type',
  2: 'Split Type',
  3: 'Aspect Ratio',
  4: 'Upload & Preset',
  5: 'Crop & Generate',
};
