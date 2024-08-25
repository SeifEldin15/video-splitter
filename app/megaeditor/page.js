'use client';

import React, { useState, useCallback } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { MyComposition2 } from '../../components/MyComposition2';
import UploadAndCrop from '../../components/UploadAndCrop';
import Transcribe from '../../components/Transcribe';
import SubtitleStyling from '../../components/SubtitleStyling';
import GenerateVideo from '../../components/GenerateVideo';
import { FiUpload, FiVideo, FiFileText, FiCheck, FiEdit2, FiMic } from 'react-icons/fi';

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
  const [subtitleStyle, setSubtitleStyle] = useState({});
  const [playerRef, setPlayerRef] = useState(null);
  const [audioSettings, setAudioSettings] = useState(null);

  const nextStep = () => setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <UploadAndCrop setVideoData={setVideoData} />;
      case 1:
        return <Transcribe videoData={videoData} setSubtitles={setSubtitles} prevStep={prevStep} />;
      case 2:
        return <SubtitleStyling videoData={videoData} subtitles={subtitles} setSubtitleStyle={setSubtitleStyle} />;
      case 3:
        return <GenerateVideo 
          videoData={videoData} 
          subtitles={subtitles} 
          subtitleStyle={subtitleStyle} 
          setAudioSettings={setAudioSettings}
        />;
      default:
        return null;
    }
  };

  const setPlayerRefCallback = useCallback((ref) => {
    setPlayerRef(ref);
  }, []);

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
              {videoData && (
                <div className="bg-gray-50 p-6 rounded-lg shadow-md">
                  <h2 className="text-xl font-semibold text-gray-900 mb-4">Preview</h2>
                  <Player
                    ref={setPlayerRefCallback}
                    component={MyComposition2}
                    durationInFrames={300}
                    fps={30}
                    compositionWidth={1920}
                    compositionHeight={1080}
                    style={{
                      width: '100%',
                      height: 'auto',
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
                  <div className="mt-4 flex justify-center space-x-4">
                    <button
                      onClick={() => playerRef?.seekTo(0)}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Restart
                    </button>
                    <button
                      onClick={() => playerRef?.toggle()}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      Play/Pause
                    </button>
                  </div>
                </div>
              )}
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