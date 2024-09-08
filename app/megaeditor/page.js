'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { MyComposition2 } from '../../components/MyComposition2';
import UploadAndCrop from '../../components/UploadAndCrop';
import Transcribe from '../../components/Transcribe';
import GenerateVideo from '../../components/GenerateVideo';
import { FiUpload, FiVideo, FiFileText, FiCheck, FiEdit2, FiMic } from 'react-icons/fi';
import dynamic from 'next/dynamic';

// Dynamically import SubtitleStyling component
const SubtitleStyling = dynamic(() => import('../../components/SubtitleStyling'), {
  ssr: false,
});

const steps = [
  { name: 'Upload & Crop', icon: FiUpload },
  { name: 'Transcribe', icon: FiMic },
  { name: 'Subtitle Styling', icon: FiEdit2 },
  { name: 'Generate', icon: FiVideo },
];

export default function MegaEditor() {
  const [currentStep, setCurrentStep] = useState(0);
  const [videoData, setVideoData] = useState(null);
  const [subtitles, setSubtitles] = useState([]);
  const [subtitleStyle, setSubtitleStyle] = useState({
    fontSize: '64px',
    verticalPosition: 50,
  });
  const [playerRef, setPlayerRef] = useState(null);
  const [audioSettings, setAudioSettings] = useState(null);

  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [transcribeState, setTranscribeState] = useState(null);
  const [subtitleStylingState, setSubtitleStylingState] = useState(null);
  const [generateVideoState, setGenerateVideoState] = useState(null);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadAndCrop
            setVideoData={setVideoData}
            state={uploadAndCropState}
            setState={setUploadAndCropState}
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

    videos.forEach(video => {
      const crop = video.crop || { unit: '%', width: 100, height: 100, x: 0, y: 0 };
      const cropWidth = (video.width || 1920) * (crop.width / 100);
      const cropHeight = (video.height || 1080) * (crop.height / 100);

      if (videoData.videoType === 'split') {
        if (videoData.joinType === 'vertical') {
          totalWidth += cropWidth;
          totalHeight = Math.max(totalHeight, cropHeight);
        } else { // horizontal
          totalWidth = Math.max(totalWidth, cropWidth);
          totalHeight += cropHeight;
        }
      } else { // single video
        totalWidth = cropWidth;
        totalHeight = cropHeight;
      }
    });

    // Ensure minimum dimensions and maintain aspect ratio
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

    // Add extra height for split videos based on aspect ratio and join type
    if (videoData.videoType === 'split') {
      if (videoData.joinType === 'vertical') {


        totalHeight += -900;
        // if (Math.abs(aspectRatio - (9 / 16)) < 0.01) {
        //   totalHeight += 900; // Adjust this value as needed for 9:16
        // } else if (Math.abs(aspectRatio - (16 / 9)) < 1) {
        //   totalHeight += 1200; // Adjust this value as needed for 16:9
        // } else if (Math.abs(aspectRatio - 1) < 0.01) {
        //   totalHeight += 600; // Adjust this value as needed for 1:1
        // }
      } else { // horizontal
        if (Math.abs(aspectRatio - (9 / 16)) < 0.5) {
          totalHeight += 600; // Adjust this value as needed for 9:16
        } else if (Math.abs(aspectRatio - (16 / 9)) < 0.01) {
          totalHeight += 200; // Adjust this value as needed for 16:9
        } else if (Math.abs(aspectRatio - 1) < 0.01) {
          totalHeight += 400; // Adjust this value as needed for 1:1
        }
      }
    }

    return { 
      width: Math.round(totalWidth) || 1920, 
      height: Math.round(totalHeight) || 1080 
    };
  };

  const getCropStyle = () => {
    if (!videoData || !videoData.videos || videoData.videos.length === 0) return {};

    const video = videoData.videos[0];
    const crop = video.crop || { unit: '%', width: 100, height: 100, x: 0, y: 0 };

    const cropPercentage = {
      x: crop.unit === 'px' ? (crop.x / video.width) * 100 : crop.x,
      y: crop.unit === 'px' ? (crop.y / video.height) * 100 : crop.y,
      width: crop.unit === 'px' ? (crop.width / video.width) * 100 : crop.width,
      height: crop.unit === 'px' ? (crop.height / video.height) * 100 : crop.height,
    };

    return {
      clipPath: `inset(${cropPercentage.y}% ${100 - cropPercentage.x - cropPercentage.width}% ${100 - cropPercentage.y - cropPercentage.height}% ${cropPercentage.x}%)`,
    };
  };

  return (
    <div className='main-content-container'>
<div class="video-editor-header-container">
            <h1 class="video-editor-header">
                Video Editor
            </h1>
            <p>(beta)</p>
        </div>
    <div className="min-h-screen">
      <div className="   rounded-xl shadow-lg overflow-hidden">
      <nav class="nav-bar">
            <button class="nav-button-active">Uploads & Crop</button>
            <div class="line"></div>
            <button class="nav-button-active">Transcribe & edit captions</button>
            <div class="line"></div>
            <button class="nav-button-active">Edit Caption & effects and animations</button>
            <div class="line"></div>
            <button class="nav-button">Generate & Download video</button>
        </nav>

        <div className="">
          <div className="flex flex-col lg:flex-row lg:space-x-8 p-2">
            <div className=' rounded-lg   mt-6 w-full '>
            <div className="pl-4 w-full custom-color box-custom-shadow rounded-lg  max-h-[740px]  overflow-scroll overflow-x-hidden custom-scroll">
              <h2 className="text-3xl font-bold mb-2 pt-8 ml-[22px]">Create Your Video</h2>
              <div className="  p-6 rounded-lg  mt-2">
                {renderStep()}
              </div>
            </div></div>
            <div className="w-full lg:w-1/2 custom-color box-custom-shadow rounded-lg mt-6">
              <div className=" p-6 rounded-lg ">
                <h2 className="text-xl font-semibold  mb-4 text-center glow-text">Preview</h2>
                {videoData ? (
                  <div style={{ position: 'relative', width: '100%', paddingTop: `${(getCompositionDimensions().height / getCompositionDimensions().width) * 100}%` }}>
                    <Player
                      ref={setPlayerRefCallback}
                      component={MyComposition2}
                      durationInFrames={300}
                      fps={30}
                      compositionWidth={getCompositionDimensions().width}
                      compositionHeight={getCompositionDimensions().height}
                      style={{
                        width: '100%',
                        height: '100%',
                        position: 'absolute',
                        top: 0,
                        left: 0,
                      }}
                      inputProps={{
                        videoData: videoData,
                        subtitles: subtitles,
                        subtitleStyle: subtitleStyle,
                        audioSettings: audioSettings,
                      }}
                      controls
                      loop
                      autoPlay
                      allowFullscreen
                      clickToPlay
                      doubleClickToFullscreen
                    />
                  </div>
                ) : (
                  <p className="text-gray-500"></p>
                )}
                {/* ... Restart and Play/Pause buttons ... */}
              </div>   <section class="preview-side h-[610px]">
                  <div class="phone-frame">
                      <div class="screen">
                          <div class="notch"></div>
                          <div class="content">
                          {/* Preview content goes here */}
                          </div>
                      </div>
                  </div>
                  <div class="credit-info">
                      <span>Your Credits: 3910</span>
                      <span class="credits-needed">Credits Needed: 1</span>
                      <span>Remaining Credits: 3909</span>
                  </div>
              </section>
            </div>
          </div>

          <div className="mt-12 flex justify-between">
            {currentStep > 0 && (
              <button
                onClick={prevStep}
                className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-black bg-white  focus:outline-none  transition-colors duration-200"
              >
                Back
              </button>
            )}
            <button
              onClick={nextStep}
              disabled={currentStep === steps.length - 1}
              className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white custom-button  focus:outline-none  disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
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
    </div>
  );
}