"use client";

import React, { useState, useCallback, useEffect } from "react";
import { Player, PlayerRef } from "@remotion/player";
import { MyComposition2 } from "../../components/MyComposition2";
import UploadAndCrop from "../../components/UploadAndCrop";
import Transcribe from "../../components/Transcribe";

import SubtitleStyling from "../../components/SubtitleStyling";
import GenerateVideo from "../../components/GenerateVideo";
import {
  FiUpload,
  FiVideo,
  FiFileText,
  FiCheck,
  FiEdit2,
  FiMic,
} from "react-icons/fi";

const steps = [
  { name: "Upload & Crop", icon: FiUpload },
  { name: "Transcribe", icon: FiMic },
  { name: "Subtitle Styling", icon: FiEdit2 },
  { name: "Generate", icon: FiVideo },
];

const PREVIEW_IMAGE_SINGLE =
  "https://via.assets.so/img.jpg?w=400&h=150&tc=blue&bg=%23cecece";
export default function MegaEditor() {
  const [calculatedValues, setCalculatedValues] = useState({});
  const [isVisible, setIsVisible] = useState(false);
  const handleCalculatedValue = (position, value) => {
    setCalculatedValues(prevValues => ({
      ...prevValues,
      [position]: value,
    }));
    console.log(`Received calculatedValue for ${position}:`, value);
    
    // Update durationInFrames when the position corresponds to it
    setDurationInFrames(Math.floor(value));
  };

  useEffect(() => {
    const checkVisibility = () => {
      if (typeof window === "undefined" || typeof document === "undefined") {
        return;
      }
    
      const generateStepButton = document.getElementById("generate-step-button");
    
      if (!generateStepButton) {
        setIsVisible(false);
        return;
      }
    
      // Check if the element is visible on the page
      const isVisible = generateStepButton.offsetParent !== null;
      setIsVisible(isVisible);
    };
    
    
    checkVisibility();

    const observer = new MutationObserver(checkVisibility);
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("scroll", checkVisibility);
    window.addEventListener("resize", checkVisibility);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
    };
  }, []);

  const sections = [
    "Uploads & Crop",
    "Transcribe & edit captions",
    "Edit Caption & effects and animations",
    "Generate & Download video",
  ];

  const [activeSection, setActiveSection] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
    setActiveSection((prev) => Math.min(prev + 1, sections.length - 1));

    window.scrollTo(0, 0);

    const scrollableContainers = document.querySelectorAll(".custom-scroll");
    scrollableContainers.forEach((container) => {
      container.scrollTop = 0;
    });
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    setActiveSection((prev) => Math.max(prev - 1, 0));

    window.scrollTo(0, 0);

    setTimeout(() => {
      const scrollableContainers = document.querySelectorAll(".custom-scroll");
      scrollableContainers.forEach((container) => {
        container.scrollTop = 0;
      });

      const mainContentContainer = document.querySelector(
        ".main-content-container"
      );
      if (mainContentContainer) {
        mainContentContainer.scrollTop = 0;
      }

      const otherContainers = [
        document.querySelector(".video-editor-header-container"),
        document.querySelector(".preview-side"),
      ];

      otherContainers.forEach((container) => {
        if (container) {
          container.scrollTop = 0;
        }
      });
    }, 0);
  };
  const [videoData, setVideoData] = useState(null);
  const [subtitles, setSubtitles] = useState([]);
  const [subtitleStyle, setSubtitleStyle] = useState({
    fontSize: '64px', // Increased from the default (usually 24px)
    verticalPosition: 50, // Add this line for the new slider
  });
  const [playerRef, setPlayerRef] = useState(null);
  const [audioSettings, setAudioSettings] = useState(null);

  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [transcribeState, setTranscribeState] = useState(null);
  const [subtitleStylingState, setSubtitleStylingState] = useState(null);
  const [generateVideoState, setGenerateVideoState] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [showVideoInPreview, setShowVideoInPreview] = useState(false);

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadAndCrop
            setVideoData={setVideoData}
            state={uploadAndCropState}
            setState={setUploadAndCropState}
            onCalculatedValue={handleCalculatedValue}
            showPreview={() => setShowModal(true)}
          />
        );
      case 1:
        return (
          <Transcribe
            videoData={videoData}
            setSubtitles={setSubtitles}
            prevStep={prevStep}
            state={transcribeState}
            setState={setTranscribeState}
          />
        );
      case 2:
        return (
          <SubtitleStyling
            videoData={videoData}
            subtitles={subtitles}
            setSubtitleStyle={setSubtitleStyle}
            state={subtitleStylingState}
            setState={setSubtitleStylingState}
          />
        );
      case 3:
        return (
          <GenerateVideo
            videoData={videoData}
            subtitles={subtitles}
            subtitleStyle={subtitleStyle}
            audioSettings={audioSettings}
          />
        );
      default:
        return null;
    }
  };

  const setPlayerRefCallback = useCallback((ref) => {
    setPlayerRef(ref);
  }, []);

  const getCompositionDimensions = () => {
    if (!videoData || !videoData.videos || videoData.videos.length === 0) {
      return { width: 1920, height: 1080 }; // Default size
    }

    const videos = videoData.videos;
    let totalWidth = 0;
    let totalHeight = 0;

    videos.forEach((video) => {
      const crop = video.crop || {
        unit: "%",
        width: 100,
        height: 100,
        x: 0,
        y: 0,
      };
      const cropWidth = (video.width || 1920) * (crop.width / 100);
      const cropHeight = (video.height || 1080) * (crop.height / 100);

      if (videoData.videoType === "split") {
        if (videoData.joinType === "vertical") {
          totalWidth += cropWidth;
          totalHeight = Math.max(totalHeight, cropHeight);
        } else {
          // horizontal
          totalWidth = Math.max(totalWidth, cropWidth);
          totalHeight += cropHeight;
        }
      } else {
        // single video
        totalWidth = cropWidth;
        totalHeight = cropHeight;
      }
    });

    const minWidth = 640;
    const minHeight = 360;
    let aspectRatio = totalWidth / totalHeight;

    if (totalWidth < minWidth || isNaN(totalWidth)) {
      totalWidth = minWidth;
      totalHeight = totalWidth / aspectRatio;
    }

    if (totalHeight < minHeight || isNaN(totalHeight)) {
      totalHeight = minHeight;
      totalWidth = totalHeight * aspectRatio;
    }

    if (videoData.videoType === "split") {
      if (videoData.joinType === "vertical") {
        totalHeight += -900;
      } else {
        // horizontal
        if (Math.abs(aspectRatio - 9 / 16) < 0.5) {
          totalHeight += 600;
        } else if (Math.abs(aspectRatio - 16 / 9) < 0.01) {
          totalHeight += 200;
        } else if (Math.abs(aspectRatio - 1) < 0.01) {
          totalHeight += 400;
        }
      }
    }

    return {
      width: Math.round(totalWidth) || 1920,
      height: Math.round(totalHeight) || 1080,
    };
  };

  const getCropStyle = () => {
    if (!videoData || !videoData.videos || videoData.videos.length === 0)
      return {};

    const video = videoData.videos[0];
    const crop = video.crop || {
      unit: "%",
      width: 100,
      height: 100,
      x: 0,
      y: 0,
    };

    const cropPercentage = {
      x: crop.unit === "px" ? (crop.x / video.width) * 100 : crop.x,
      y: crop.unit === "px" ? (crop.y / video.height) * 100 : crop.y,
      width: crop.unit === "px" ? (crop.width / video.width) * 100 : crop.width,
      height:
        crop.unit === "px" ? (crop.height / video.height) * 100 : crop.height,
    };

    return {
      clipPath: `inset(${cropPercentage.y}% ${
        100 - cropPercentage.x - cropPercentage.width
      }% ${100 - cropPercentage.y - cropPercentage.height}% ${
        cropPercentage.x
      }%)`,
    };
  };
  const [isGenerated, setIsGenerated] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [durationInFrames, setDurationInFrames] = useState(1); // Default value

  // useEffect(() => {
  //   setIsClient(true);
  //   const hiddenInput21 = document.getElementById('testtestteste');
  //   console.log(hiddenInput21);
  //   if (hiddenInput21) {
  //     const calculatedValue = parseInt(hiddenInput21.value); // Changed from ariaValueMax to value
  //     setDurationInFrames(calculatedValue);
  //     console.log(calculatedValue); // Log the correct value
  //   }
  // }, []);

  const renderPreviewContent = () => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
      setIsClient(true);
    }, []);

    useEffect(() => {
      if ((showModal || showVideoInPreview) && videoData) {
        setIsGenerated(true);
      } else {
        setIsGenerated(false);
      }
    }, [showModal, showVideoInPreview, videoData]);


    if (!isClient) {
      return null;
    }

    const previewDiv = document.getElementById("step-for-preview");
    const videoType = previewDiv
      ? previewDiv.getAttribute("data-video-type")
      : "single";
    const joinType = previewDiv
      ? previewDiv.getAttribute("data-join-type")
      : null;
      if ((showModal || showVideoInPreview) && videoData) {
        return (
          <Player
          component={MyComposition2}
          durationInFrames={durationInFrames} // This now uses the updated state
          fps={30}
          compositionWidth={getCompositionDimensions().width}
          compositionHeight={getCompositionDimensions().height}
          style={{
            width: "100%",
            height: "100%",
          }}
          inputProps={{
            videoData,
            subtitles,
            subtitleStyle,
            audioSettings,
          }}
          controls
          loop
          muted={true}
        />
        );
      }
    

    if (videoType === "single") {
      return (
        <img
          src={PREVIEW_IMAGE_SINGLE}
          alt="Single video preview"
          className="w-full h-full object-cover"
        />
      );
    }

    if (videoType === "split") {
      if (joinType === "vertical") {
        return (
          <div className="flex h-full">
            <img
              src={PREVIEW_IMAGE_SINGLE}
              alt="Split video preview 1"
              className="w-1/2 h-full object-cover"
            />
            <img
              src={PREVIEW_IMAGE_SINGLE}
              alt="Split video preview 2"
              className="w-1/2 h-full object-cover"
            />
          </div>
        );
      }

      if (joinType === "horizontal") {
        return (
          <div className="flex flex-col h-full w-full">
            <img
              src={PREVIEW_IMAGE_SINGLE}
              alt="Split video preview 1"
              className="h-full object-cover"
            />
            <img
              src={PREVIEW_IMAGE_SINGLE}
              alt="Split video preview 2"
              className="h-full object-cover"
            />
          </div>
        );
      }
    }

    // Default case if no valid data is found
    return null;
  };


  const skipToGenerateVideo = () => {
    setCurrentStep(3); // Set to GenerateVideo step
    setActiveSection(3); // Set active section to GenerateVideo
    setSubtitles([]); // Clear subtitles
    setSubtitleStyle({
      color: '#FFFFFF',
      backgroundColor: '#00000000',
      textOutlineColor: '#000000',
      fontSize: 64,
      textAlign: 'center',
      textTransform: 'none',
      textOutline: 'outline',
      textOutlineWidth: 2,
      verticalPosition: 50,
    }); // Reset subtitleStyle to default
    window.scrollTo(0, 0);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadAndCrop
            setVideoData={setVideoData}
            state={uploadAndCropState}
            setState={setUploadAndCropState}
            showPreview={() => setShowModal(true)}
            onSkipTranscribe={skipToGenerateVideo}
          />
        );
      case 1:
        return (
          <Transcribe
            videoData={videoData}
            setSubtitles={setSubtitles}
            prevStep={prevStep}
            state={transcribeState}
            setState={setTranscribeState}
          />
        );
      case 2:
        return (
          <SubtitleStyling
            videoData={videoData}
            subtitles={subtitles}
            setSubtitleStyle={setSubtitleStyle}
            state={subtitleStylingState}
            setState={setSubtitleStylingState}
          />
        );
      case 3:
        return (
          <GenerateVideo
            videoData={videoData}
            subtitles={subtitles}
            subtitleStyle={subtitleStyle}
            audioSettings={audioSettings}
          />
        );
      default:
        return null;
    }
  };

  const setPlayerRefCallback = useCallback((ref) => {
    setPlayerRef(ref);
  }, []);

  const getCompositionDimensions = () => {
    if (!videoData || !videoData.aspectRatio) {
      return { width: 1920, height: 1080 }; // Default size
    }

    const aspectRatio = parseAspectRatio(videoData.aspectRatio);
    const baseWidth = 1280; // You can choose a base width
    const baseHeight = Math.round(baseWidth / aspectRatio);

    return { width: baseWidth, height: baseHeight };
  };

  const parseAspectRatio = (ratio) => {
    const [width, height] = ratio.split(':').map(Number);
    return width / height;
  };


  return (
    <div className="main-content-container">
      <div className="min-h-screen">
        <div className="rounded-xl overflow-hidden">
          <nav className="nav-bar">
            {sections.map((section, index) => (
              <React.Fragment key={index}>
                <button
                  className={`px-4 py-2 rounded ${
                    index <= activeSection ? "nav-button-active" : "nav-button"
                  }`}
                >
                  {section}
                </button>
                {index < sections.length - 1 && (
                  <div
                    className={index < activeSection ? "line" : "line2"}
                  ></div>
                )}
              </React.Fragment>
            ))}
          </nav>
          {showModal && (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[9999]">
      <div className="relative bg-white rounded-lg w-11/12 max-w-4xl h-[90vh] flex flex-col p-4">
        <h2 className="text-2xl font-bold mb-4">Video Preview</h2>
        {videoData ? (
          <div className="flex-grow relative w-full">
            <Player
              ref={setPlayerRefCallback}
              component={MyComposition2}
              durationInFrames={durationInFrames}
              fps={30}
              compositionWidth={getCompositionDimensions().width}
              compositionHeight={getCompositionDimensions().height}
              style={{
                width: "100%",
                height: "100%",
                position: "absolute",
                top: 0,
                left: 0,
              }}
              inputProps={{
                videoData,
                subtitles,
                subtitleStyle,
                audioSettings,
              }}
              controls
              loop
              muted={true}
              allowFullscreen
              clickToPlay
              doubleClickToFullscreen
            />
          </div>
        ) : (
          <p className="text-gray-500">No video data available</p>
        )}
        <button
          onClick={() => {
            setShowModal(false);
            setShowVideoInPreview(true);
          }}
          className="mt-4 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 self-end"
        >
          Close
        </button>
      </div>
    </div>
  )}
          <div className="">
            <div className="flex flex-col lg:flex-row lg:space-x-8 p-2">
              <div className="rounded-lg mt-6 w-full">
                <div
                  className={`lg:pl-4 md:pl-4 ${
                    currentStep === 0 ? "" : "pb-9"
                  }  relative w-full custom-color box-custom-shadow rounded-lg lg:h-[670px]  overflow-scroll overflow-x-hidden custom-scroll`}
                >
                  <h2 className="text-3xl font-bold mb-2 pt-8 ml-[22px]">
                    Create Your Video
                  </h2>
                  <div className="p-6 rounded-lg mt-2">
                    {renderStep()}
                    <div
                      className={`flex justify-end    ${
                        currentStep === 0 ? "lg:top-[-68px] md:top-[-68px]" : ""
                      } w-[95%] relative pb-4 mt-5 max-w-4xl mx-auto w-full lg:flex-row md:flex-row flex-col `}
                    >
                      {currentStep > 0 && (
                        <button
                          onClick={prevStep}
                          className="absolute left-0 px-6 py-3 border border-transparent text-base font-medium rounded-md text-black bg-white focus:outline-none transition-colors duration-200"
                        >
                          Back
                        </button>
                      )}
                  <button
                    onClick={nextStep}
                    disabled={currentStep === 0 && !isGenerated}
                    className={`
                      ${currentStep === 0 ? (isVisible ? "block" : "hidden") : "block"}
                      lg:absolute md:absolute px-6 py-3 border border-transparent text-base font-medium 
                      rounded-md text-white custom-button focus:outline-none
                      ${currentStep === 0 && !isGenerated ? "opacity-50 cursor-not-allowed bg-gray-400" : ""}
                      transition-colors duration-200
                    `}
                  >
                    {currentStep === steps.length - 1 ? (
                      <span className="flex items-center">
                        <FiCheck className="mr-2" />
                        Finish
                      </span>
                    ) : (
                      <span className="flex items-center">
                        {steps[currentStep + 1].icon({ className: "mr-2" })}
                        Next: {steps[currentStep + 1].name}
                      </span>
                    )}
                  </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="w-full lg:w-1/2 custom-color box-custom-shadow rounded-lg mt-6 pt-4">
                <section className="preview-side h-[650px]">
                  <h2 className="text-xl font-semibold mb-4 text-center">
                    Preview
                  </h2>
                  <div className="phone-frame">
                    <div className="screen">
                      <div className="content custom-color2">{renderPreviewContent()}</div>
                    </div>
                  </div>
                  <div className="credit-info custom-border">
                    <span>Your Credits: 3910</span>
                    <span className="credits-needed">Credits Needed: 1</span>
                    <span>Remaining Credits: 3909</span>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
