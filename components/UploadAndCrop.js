import React, { useState, useEffect, useCallback } from 'react';
import { Player } from '@remotion/player';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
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
  FiChevronLeft,
} from 'react-icons/fi';
import { MyComposition2 } from './MyComposition2';
import Slider from 'react-slick';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';
import { useDropzone } from 'react-dropzone';

const CustomArrow = ({ direction, onClick }) => {
  const isLeft = direction === 'left';
  return (
    <button
      onClick={onClick}
      className={`absolute top-1/2 -translate-y-1/2 ${isLeft ? 'left-2' : 'right-2'} custom-slider-btn
                  z-10 bg-opacity-50 hover:bg-opacity-75 transition-all 
                  rounded-full p-2 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      aria-label={isLeft ? 'Previous' : 'Next'}
    >
      {isLeft ? (
        <FiChevronLeft className="" />
      ) : (
        <FiChevronRight className="" />
      )}
    </button>
  );
};

const GamePresetsSlider = ({
  gamePresets,
  selectedPreset,
  handlePresetSelect,
}) => {
  const settings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 4,
    slidesToScroll: 2,
    prevArrow: <CustomArrow direction="left" />,
    nextArrow: <CustomArrow direction="right" />,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 600,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        },
      },
    ],
  };
  return (
    <div className="relative ">
      <Slider {...settings}>
        {gamePresets.map((preset) => (
          <div key={preset.name} className="px-2 ml-6 ">
            <button
              onClick={() => handlePresetSelect(preset)}
              className={`flex flex-col items-center text-center justify-center p-2 border-2 rounded-lg transition-colors duration-200 w-[150px]  ml-[-3px]  ${
                selectedPreset?.name === preset.name
                  ? 'custom-border'
                  : 'custom-border'
              }`}
            >
              <img
                src={preset.thumbnail}
                alt={preset.name}
                className="w-full h-20 object-cover rounded mb-2"
              />
              <span className="text-sm font-medium text-center">
                {preset.name}
              </span>
            </button>
          </div>
        ))}
      </Slider>
    </div>
  );
};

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

const gamePresets = [
  {
    name: 'Castle Mine 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Castle_Mine_1.webm',
    thumbnail: '/presets/gif/Castle_Mine_1.gif',
  },
  {
    name: 'Castle Mine 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Castle_Mine_2.webm',
    thumbnail: '/presets/gif/Castle_Mine_2.gif',
  },
  {
    name: 'Castle Mine 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Castle_Mine_3.webm',
    thumbnail: '/presets/gif/Castle_Mine_3.gif',
  },
  {
    name: 'Castle Mine 4',
    aspectRatio: '16:9',
    url: '/presets/webm/Castle_Mine_4.webm',
    thumbnail: '/presets/gif/Castle_Mine_4.gif',
  },
  {
    name: 'Edge Run Mine 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Edge_Run_Mine_1.webm',
    thumbnail: '/presets/gif/Edge_Run_Mine_1.gif',
  },
  {
    name: 'Edge Run Mine 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Edge_Run_Mine_2.webm',
    thumbnail: '/presets/gif/Edge_Run_Mine_2.gif',
  },
  {
    name: 'Edge Run Mine 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Edge_Run_Mine_3.webm',
    thumbnail: '/presets/gif/Edge_Run_Mine_3.gif',
  },
  {
    name: 'GTA Mclaren 1',
    aspectRatio: '16:9',
    url: '/presets/webm/GTA_Mclaren_1.webm',
    thumbnail: '/presets/gif/GTA_Mclaren_1.gif',
  },
  {
    name: 'GTA Mclaren 2',
    aspectRatio: '16:9',
    url: '/presets/webm/GTA_Mclaren_2.webm',
    thumbnail: '/presets/gif/GTA_Mclaren_2.gif',
  },
  {
    name: 'GTA Mclaren 3',
    aspectRatio: '16:9',
    url: '/presets/webm/GTA_Mclaren_3.webm',
    thumbnail: '/presets/gif/GTA_Mclaren_3.gif',
  },
  {
    name: 'Garden Mine 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Garden_Mine_1.webm',
    thumbnail: '/presets/gif/Garden_Mine_1.gif',
  },
  {
    name: 'Graden Mine 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Graden_Mine_2.webm',
    thumbnail: '/presets/gif/Graden_Mine_2.gif',
  },
  {
    name: 'Graden Mine 20 sec',
    aspectRatio: '16:9',
    url: '/presets/webm/Graden_Mine_20_sec.webm',
    thumbnail: '/presets/gif/Graden_Mine_20_sec.gif',
  },
  {
    name: 'Graden Mine 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Graden_Mine_3.webm',
    thumbnail: '/presets/gif/Graden_Mine_3.gif',
  },
  {
    name: 'Lava Mine 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Lava_Mine_1.webm',
    thumbnail: '/presets/gif/Lava_Mine_1.gif',
  },
  {
    name: 'Lava Mine 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Lava_Mine_2.webm',
    thumbnail: '/presets/gif/Lava_Mine_2.gif',
  },
  {
    name: 'Lava Mine 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Lava_Mine_3.webm',
    thumbnail: '/presets/gif/Lava_Mine_3.gif',
  },
  {
    name: 'Lava Mine 4',
    aspectRatio: '16:9',
    url: '/presets/webm/Lava_Mine_4.webm',
    thumbnail: '/presets/gif/Lava_Mine_4.gif',
  },
  {
    name: 'Mobile Game 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Mobile_Game_1.webm',
    thumbnail: '/presets/gif/Mobile_Game_1.gif',
  },
  {
    name: 'Mobile Game 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Mobile_Game_2.webm',
    thumbnail: '/presets/gif/Mobile_Game_2.gif',
  },
  {
    name: 'Mobile Game 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Mobile_Game_3.webm',
    thumbnail: '/presets/gif/Mobile_Game_3.gif',
  },
  {
    name: 'Ocean Mine 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Ocean_Mine_1.webm',
    thumbnail: '/presets/gif/Ocean_Mine_1.gif',
  },
  {
    name: 'Ocean Mine 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Ocean_Mine_2.webm',
    thumbnail: '/presets/gif/Ocean_Mine_2.gif',
  },
  {
    name: 'Ocean Mine 30 sec',
    aspectRatio: '16:9',
    url: '/presets/webm/Ocean_Mine_30_sec.webm',
    thumbnail: '/presets/gif/Ocean_Mine_30_sec.gif',
  },
  {
    name: 'Ocean Mines 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Ocean_Mines_3.webm',
    thumbnail: '/presets/gif/Ocean_Mines_3.gif',
  },
  {
    name: 'Santa Subway 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Santa_Subway_1.webm',
    thumbnail: '/presets/gif/Santa_Subway_1.gif',
  },
  {
    name: 'Santa Subway 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Santa_Subway_2.webm',
    thumbnail: '/presets/gif/Santa_Subway_2.gif',
  },
  {
    name: 'Santa Subway 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Santa_Subway_3.webm',
    thumbnail: '/presets/gif/Santa_Subway_3.gif',
  },
  {
    name: 'Snow Subway 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Snow_Subway_1.webm',
    thumbnail: '/presets/gif/Snow_Subway_1.gif',
  },
  {
    name: 'Snow Subway 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Snow_Subway_2.webm',
    thumbnail: '/presets/gif/Snow_Subway_2.gif',
  },
  {
    name: 'Snow Subway 3',
    aspectRatio: '16:9',
    url: '/presets/webm/Snow_Subway_3.webm',
    thumbnail: '/presets/gif/Snow_Subway_3.gif',
  },
  {
    name: 'Snow Subway 30 sec',
    aspectRatio: '16:9',
    url: '/presets/webm/Snow_Subway_30_sec.webm',
    thumbnail: '/presets/gif/Snow_Subway_30_sec.gif',
  },
  {
    name: 'Town Subway 1',
    aspectRatio: '16:9',
    url: '/presets/webm/Town_Subway_1.webm',
    thumbnail: '/presets/gif/Town_Subway_1.gif',
  },
  {
    name: 'Town Subway 2',
    aspectRatio: '16:9',
    url: '/presets/webm/Town_Subway_2.webm',
    thumbnail: '/presets/gif/Town_Subway_2.gif',
  },
  {
    name: 'Town Subway 20 Sec',
    aspectRatio: '16:9',
    url: '/presets/webm/Town_Subway_20_Sec.webm',
    thumbnail: '/presets/gif/Town_Subway_20_Sec.gif',
  },
];

const Dropzone = ({ onDrop, accept, position }) => {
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
      className="flex justify-center items-center border-2 border-dashed custom-border2 rounded-lg p-6 cursor-pointer"
    >
      <input {...getInputProps()} />
      <div className="flex flex-col items-center text-center">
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
    </div>
  );
};

export default function UploadAndCrop({
  setVideoData,
  state,
  setState,
  showPreview,
  onCalculatedValue,
  onSkipTranscribe,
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

  const handleVideoUpload = (event, position) => {
    const file = event.target.files[0];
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
          if (position === 'bottom' || position === 'left') {
            defaultMuted = true;
          }
          if (position === 'top' || position === 'right') {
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
            if (position === 'bottom' || position === 'left') {
              defaultMuted = true;
            }
            if (position === 'top' || position === 'right') {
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
        if (position === 'bottom' || position === 'left') {
          defaultMuted = true;
        }
        if (position === 'top' || position === 'right') {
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

  const handleNext = () => {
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
        processedVideos.find((v) => v.isPrimary) || processedVideos[0], // Include primary video info
    });

    showPreview();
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
        return renderAspectRatioSelection();
      case 4:
        return videoType === 'split'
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
              gamePresets={gamePresets}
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
      {videos.length > 0 && renderCropSection()}
    </div>
  );

  const renderDropzone = (position) => {
    const uploadedVideo = videos.find((v) => v.position === position);

    const isSplit = videoType === 'split';

    const primaryOptions = videos.filter(
      (v) => isSplit && (v.position === 'top' || v.position === 'right')
    );

    return (
      <div className="flex-1">
        <Dropzone
          onDrop={(acceptedFiles) => handleVideoDrop(acceptedFiles, position)}
          accept={{ 'video/*': [] }}
          position={position}
        />
        {uploadedVideo && (
          <div className="mt-2">
            <p className="text-sm custom-text-color2">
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
        <div className="responsive-grid2 ">
          {videos.map((video, index) => (
            <div
              key={index}
              className=" rounded-lg p-4 flex justify-center items-center  h-full  custom-color2	"
            >
              <div className="relative w-full aspect-video ">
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
                    className="w-full h-full"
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
          ))}
        </div>
      </div>
    );
  };

  return (
    <>
      {renderStepIndicator()}
      <div className="max-w-4xl mx-auto px-4">
        <div className="rounded-lg p-4 md:p-8 custom-border">
          {renderStep()}
        </div>
        <div
          className={`mt-4 flex justify-between ${step === 5 ? ' lg:w-[59%] md:w-[59%]' : ''}`}
        >
          {step > 1 && (
            <button
              onClick={prevStep}
              className="px-4 py-2 md:px-6 md:py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors duration-200 text-sm md:text-base"
            >
              Back
            </button>
          )}
          {step < 5 && (
            <button
              onClick={nextStep}
              disabled={!isNextButtonEnabled()}
              className="ml-auto px-4 py-2 md:px-6 md:py-3 custom-button text-white rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
            >
              Next <FiChevronRight className="inline ml-2" />
            </button>
          )}
          {step === 5 && (
            <>
              <button
                onClick={handleNext}
                disabled={
                  videos.length === 0 ||
                  (videoType === 'split' &&
                    videos.length < 2 &&
                    !selectedPreset)
                }
                id="generate-step-button"
                className="ml-auto px-4 py-2 md:px-6 md:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
              >
                Preview Video &nbsp;
              </button>
              <button
                onClick={onSkipTranscribe}
                className="ml-4 px-4 py-2 md:px-6 md:py-3 bg-red-400 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 text-sm md:text-base"
              >
                Direct Generate
              </button>
            </>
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
