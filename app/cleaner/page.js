"use client";

import React, { useState, useCallback } from "react";
import { Player } from "@remotion/player";
import { MyComposition2 } from "../../components/MyComposition2";
import UploadAndCropCleaner from "../../components/UploadAndCropCleaner";
import Transcribe from "../../components/Transcribe";
import GenerateVideo from "../../components/GenerateVideo";
import { FiUpload, FiVideo, FiCheck, FiEdit2, FiMic } from "react-icons/fi";
import dynamic from "next/dynamic";

const SubtitleStyling = dynamic(
  () => import("../../components/SubtitleStyling"),
  {
    ssr: false,
  }
);

const steps = [
  { name: "Upload, Crop & Transcribe", icon: FiUpload },
  { name: "Generate", icon: FiVideo },
];

export default function CleanerEditor() {
  const [currentStep, setCurrentStep] = useState(0);
  const [videoData, setVideoData] = useState(null);
  const [subtitles, setSubtitles] = useState([]);
  const [subtitleStyle, setSubtitleStyle] = useState({
    fontSize: "64px",
    verticalPosition: 50,
  });
  const [playerRef, setPlayerRef] = useState(null);
  const [audioSettings, setAudioSettings] = useState(null);

  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [transcribeState, setTranscribeState] = useState(null);
  const [subtitleStylingState, setSubtitleStylingState] = useState(null);

  const nextStep = () =>
    setCurrentStep((prev) => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 0));

  const handleVideoDataUpdate = (data) => {
    setVideoData({
      ...data,
      mirrorTop: data.mirrorTop,
      mirrorBottom: data.mirrorBottom,
      zoomTop: data.zoomTop,
      zoomBottom: data.zoomBottom,
    });
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <div>
            <UploadAndCropCleaner
              setVideoData={handleVideoDataUpdate}
              state={uploadAndCropState}
              setState={setUploadAndCropState}
            />
            {videoData && videoData.videos && videoData.videos.length > 0 && (
              <div className="mt-6 space-y-4">
                <Transcribe
                  videoData={videoData}
                  setSubtitles={setSubtitles}
                  prevStep={prevStep}
                  state={transcribeState}
                  setState={setTranscribeState}
                />
                <SubtitleStyling
                  videoData={videoData}
                  subtitles={subtitles}
                  setSubtitleStyle={setSubtitleStyle}
                  state={subtitleStylingState}
                  setState={setSubtitleStylingState}
                />
              </div>
            )}
          </div>
        );
      case 1:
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
      return { width: 1080, height: 1920 };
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
      const cropWidth = (video.width || 1080) * (crop.width / 100);
      const cropHeight = (video.height || 1920) * (crop.height / 100);

      totalWidth = Math.max(totalWidth, cropWidth);
      totalHeight += cropHeight;
    });

    const minWidth = 1080;
    const minHeight = 1920;
    let aspectRatio = 9 / 16;

    if (totalWidth < minWidth || isNaN(totalWidth)) {
      totalWidth = minWidth;
      totalHeight = totalWidth / aspectRatio;
    }

    if (totalHeight < minHeight || isNaN(totalHeight)) {
      totalHeight = minHeight;
      totalWidth = totalHeight * aspectRatio;
    }

    return {
      width: Math.round(totalWidth),
      height: Math.round(totalHeight),
    };
  };

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-8">
            Cleaner Editor
          </h1>

          <div className="mb-12">
            <ol className="flex items-center w-full">
              {steps.map((step, index) => (
                <li
                  key={step.name}
                  className={`flex items-center ${
                    index < steps.length - 1 ? "w-full" : ""
                  }`}
                >
                  <span
                    className={`flex items-center justify-center w-10 h-10 rounded-full lg:h-12 lg:w-12 shrink-0 ${
                      index <= currentStep
                        ? "bg-indigo-600 text-white"
                        : "bg-gray-200 text-gray-500"
                    }`}
                  >
                    <step.icon className="w-5 h-5" />
                  </span>
                  <span
                    className={`ml-2 text-sm font-medium ${
                      index <= currentStep ? "text-indigo-600" : "text-gray-500"
                    }`}
                  >
                    {step.name}
                  </span>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 ml-2 mr-2 h-0.5 ${
                        index < currentStep ? "bg-indigo-600" : "bg-gray-200"
                      }`}
                    ></div>
                  )}
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col">
            <div className="w-full mb-8">
              <div className="bg-gray-50 p-6 rounded-lg shadow-md">
                {renderStep()}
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
