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

const steps = [{ name: "Upload, Crop & Transcribe", icon: FiUpload }];

export default function CleanerEditor() {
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
  const [generateState, setGenerateState] = useState(null);

  const handleVideoDataUpdate = (data) => {
    setVideoData({
      ...data,
      mirrorTop: data.mirrorTop,
      mirrorBottom: data.mirrorBottom,
      zoomTop: data.zoomTop,
      zoomBottom: data.zoomBottom,
    });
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
          <div className="mb-12">
            <ol className="flex items-center w-full">
              {steps.map((step, index) => (
                <li
                  key={step.name}
                  className={`flex items-center ${
                    index < steps.length - 1 ? "w-full" : ""
                  }`}
                >
                  <span className="flex items-center justify-center w-10 h-10 rounded-full lg:h-12 lg:w-12 shrink-0 bg-indigo-600 text-white">
                    <step.icon className="w-5 h-5" />
                  </span>
                  <span className="ml-2 text-sm font-medium text-indigo-600">
                    {step.name}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className="flex flex-col">
            <div className="w-full mb-8">
              <div className="bg-gray-50 p-6 rounded-lg shadow-md">
                <UploadAndCropCleaner
                  setVideoData={handleVideoDataUpdate}
                  state={uploadAndCropState}
                  setState={setUploadAndCropState}
                />
                {videoData &&
                  videoData.videos &&
                  videoData.videos.length > 0 && (
                    <div className="mt-6 space-y-4">
                      <GenerateVideo
                        videoData={videoData}
                        subtitles={subtitles}
                        subtitleStyle={subtitleStyle}
                        audioSettings={audioSettings}
                        state={generateState}
                        setState={setGenerateState}
                      />
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
