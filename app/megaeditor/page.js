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
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">Mega Editor</h1>
          
          <div className="mb-12">
            <ol className="flex items-center w-full">
              {steps.map((step, index) => (
                <li key={step.name} className={`flex items-center ${index < steps.length - 1 ? 'w-full' : ''}`}>
                  <span className={`flex items-center justify-center w-10 h-10 rounded-full lg:h-12 lg:w-12 shrink-0 ${
                    index <= currentStep ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'
                  }`}>
                    <step.icon className="w-5 h-5" />
                  </span>
                  <span className={`ml-2 text-sm font-medium ${index <= currentStep ? 'text-indigo-600' : 'text-gray-500'}`}>
                    {step.name}
                  </span>
                  {index < steps.length - 1 && (
                    <div className={`flex-1 ml-2 mr-2 h-0.5 ${index < currentStep ? 'bg-indigo-600' : 'bg-gray-200'}`}></div>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col lg:flex-row lg:space-x-8">
            <div className="w-full lg:w-1/2 mb-8 lg:mb-0">
              <div className="bg-gray-50 p-6 rounded-lg shadow-md">
                {renderStep()}
              </div>
            </div>
            <div className="w-full lg:w-1/2">
              <div className="bg-gray-50 p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Preview</h2>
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
                  <p className="text-gray-500">Upload a video to see the preview</p>
                )}
                {/* ... Restart and Play/Pause buttons ... */}
              </div>
            </div>
          </div>

          <div className="mt-12 flex justify-between">
            {currentStep > 0 && (
              <button
                onClick={prevStep}
                className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-indigo-700 bg-indigo-100 hover:bg-indigo-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
              >
                Back
              </button>
            )}
            <button
              onClick={nextStep}
              disabled={currentStep === steps.length - 1}
              className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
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
  );
}