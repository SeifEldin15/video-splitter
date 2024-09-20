"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react";
import UploadAndCropCleaner from "../../components/UploadAndCropCleaner";
import GenerateVideoCleaner from "../../components/GenerateVideoCleaner";
import CompositionPreview from "../../components/CompositionPreview";
import { FiUpload, FiEye } from "react-icons/fi";

const steps = [{ name: "Upload & Crop", icon: FiUpload }];

const MemoizedUploadAndCropCleaner = React.memo(UploadAndCropCleaner);
const MemoizedGenerateVideoCleaner = React.memo(GenerateVideoCleaner);
const MemoizedCompositionPreview = React.memo(CompositionPreview);

export default function CleanerEditor() {
  console.log("CleanerEditor rendered");

  const [videoData, setVideoData] = useState(null);
  const [generateState, setGenerateState] = useState({
    composition: null,
    mirrorTop: false,
    mirrorBottom: false,
  });
  const [heightRatio, setHeightRatio] = useState(0.8);
  const [previewTrigger, setPreviewTrigger] = useState(0);
  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [composition, setComposition] = useState(null);
  const [fps, setFps] = useState(30);

  useEffect(() => {
    console.log("CleanerEditor initial render", {
      videoData,
      generateState,
      heightRatio,
      previewTrigger,
      uploadAndCropState,
      setUploadAndCropState: typeof setUploadAndCropState,
      composition,
      fps,
    });
  }, []);

  const handlePreviewUpdate = useCallback(() => {
    console.log("handlePreviewUpdate called");
    setPreviewTrigger((prev) => prev + 1);
  }, []);

  const handleVideoDataUpdate = useCallback(
    (data) => {
      console.log("handleVideoDataUpdate called", data);
      setVideoData((prevData) => {
        const newData = {
          ...prevData,
          ...data,
          mirrorTop: generateState.mirrorTop,
          mirrorBottom: generateState.mirrorBottom,
          zoomTop: data.zoomTop,
          zoomBottom: data.zoomBottom,
        };
        console.log("New videoData", newData);
        return newData;
      });
      handlePreviewUpdate(); // Automatically trigger preview update
    },
    [generateState.mirrorTop, generateState.mirrorBottom, handlePreviewUpdate]
  );

  const handleHeightRatioChange = useCallback((newRatio) => {
    console.log("handleHeightRatioChange called", newRatio);
    setHeightRatio(newRatio);
  }, []);

  const handleCompositionUpdate = useCallback((newComposition) => {
    console.log("handleCompositionUpdate called", newComposition);
    setComposition(newComposition);
    setGenerateState((prevState) => ({
      ...prevState,
      composition: newComposition,
    }));
  }, []);

  // Automatically trigger preview update when videoData changes
  useEffect(() => {
    if (videoData) {
      console.log("videoData changed, triggering preview update", videoData);
      handlePreviewUpdate();
    }
  }, [videoData, handlePreviewUpdate]);

  // Log whenever uploadAndCropState changes
  useEffect(() => {
    console.log("uploadAndCropState changed:", uploadAndCropState);
  }, [uploadAndCropState]);

  // Memoize generateState to prevent unnecessary re-renders
  const memoizedGenerateState = useMemo(
    () => generateState,
    [generateState.composition]
  );

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8 pb-24">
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

          <div className="flex flex-col lg:flex-row lg:space-x-8">
            <div className="w-full lg:w-1/2 mb-8">
              <div className="bg-gray-600 p-6 rounded-lg shadow-md">
                <MemoizedUploadAndCropCleaner
                  setVideoData={handleVideoDataUpdate}
                  state={uploadAndCropState}
                  setState={setUploadAndCropState}
                />
                {videoData &&
                  videoData.videos &&
                  videoData.videos.length > 0 && (
                    <div className="mt-6 bg-gray-600 space-y-4">
                      <MemoizedGenerateVideoCleaner
                        generateState={memoizedGenerateState}
                        setGenerateState={setGenerateState}
                        fps={fps}
                        setFps={setFps}
                      />
                    </div>
                  )}
              </div>
            </div>

            <div className="w-full lg:w-1/2">
              <div className="bg-gray-600 p-6 rounded-lg shadow-md mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold text-white">
                    Composition Preview
                  </h2>
                  <button
                    onClick={handlePreviewUpdate}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors duration-200"
                  >
                    <span className="flex items-center">
                      <FiEye className="mr-2" />
                      Update Preview
                    </span>
                  </button>
                </div>
                <div className="min-h-[400px]">
                  <MemoizedCompositionPreview
                    videoData={videoData}
                    setVideoData={setVideoData}
                    generateState={memoizedGenerateState}
                    heightRatio={heightRatio}
                    onHeightRatioChange={handleHeightRatioChange}
                    previewTrigger={previewTrigger}
                    onCompositionUpdate={handleCompositionUpdate}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
