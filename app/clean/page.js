"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
import UploadAndCropCleaner from "../../components/UploadAndCropCleaner";
import GenerateVideoCleaner from "../../components/GenerateVideoCleaner";
import CompositionPreview from "../../components/CompositionPreview";
import { FiUpload } from "react-icons/fi";

const steps = [{ name: "Upload & Crop", icon: FiUpload }];

const MemoizedUploadAndCropCleaner = React.memo(UploadAndCropCleaner);
const MemoizedGenerateVideoCleaner = React.memo(GenerateVideoCleaner);

export default function CleanerEditor() {
  console.log("CleanerEditor rendered");

  const [videoData, setVideoData] = useState(null);
  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [generateState, setGenerateState] = useState({
    composition: null,
    mirrorTop: false,
    mirrorBottom: false,
  });
  const [heightRatio, setHeightRatio] = useState(0.8);

  useEffect(() => {
    console.log("CleanerEditor useEffect triggered");
  });

  const handleVideoDataUpdate = useCallback(
    (data) => {
      console.log("handleVideoDataUpdate called with:", data);
      setVideoData((prevData) => {
        const newData = {
          ...prevData,
          ...data,
          mirrorTop: generateState.mirrorTop,
          mirrorBottom: generateState.mirrorBottom,
          zoomTop: data.zoomTop,
          zoomBottom: data.zoomBottom,
        };
        console.log("New videoData:", newData);
        return newData;
      });
    },
    [generateState.mirrorTop, generateState.mirrorBottom]
  );

  const handleHeightRatioChange = useCallback((newRatio) => {
    console.log("handleHeightRatioChange called with:", newRatio);
    setHeightRatio(newRatio);
    setVideoData((prevData) => {
      const newData = {
        ...prevData,
        splitPercentage: newRatio * 100,
      };
      console.log("New videoData after height ratio change:", newData);
      return newData;
    });
  }, []);

  const handleCompositionUpdate = useCallback(
    (composition, mirrorTop, mirrorBottom) => {
      console.log("handleCompositionUpdate called with:", {
        composition,
        mirrorTop,
        mirrorBottom,
      });
      setGenerateState((prevState) => {
        const newState = {
          ...prevState,
          composition,
          mirrorTop,
          mirrorBottom,
        };
        console.log("New generateState:", newState);
        return newState;
      });
      setVideoData((prevData) => {
        const newData = {
          ...prevData,
          mirrorTop,
          mirrorBottom,
        };
        console.log("New videoData after composition update:", newData);
        return newData;
      });
    },
    []
  );

  const memoizedVideoData = useMemo(() => {
    console.log("memoizedVideoData updated:", videoData);
    return videoData;
  }, [videoData]);

  const memoizedGenerateState = useMemo(() => {
    console.log("memoizedGenerateState updated:", generateState);
    return generateState;
  }, [generateState]);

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

          <div className="flex flex-col lg:flex-row lg:space-x-8">
            <div className="w-full lg:w-1/2 mb-8">
              <div className="bg-gray-600 p-6 rounded-lg shadow-md">
                <MemoizedUploadAndCropCleaner
                  setVideoData={handleVideoDataUpdate}
                  state={uploadAndCropState}
                  setState={setUploadAndCropState}
                />
                {memoizedVideoData &&
                  memoizedVideoData.videos &&
                  memoizedVideoData.videos.length > 0 && (
                    <div className="mt-6 bg-gray-600 space-y-4">
                      <MemoizedGenerateVideoCleaner
                        generateState={memoizedGenerateState}
                        setGenerateState={setGenerateState}
                      />
                    </div>
                  )}
              </div>
            </div>

            <div className="w-full lg:w-1/2">
              <div className="bg-gray-600 p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-xl font-semibold mb-4 text-white">
                  Composition Preview
                </h2>
                <div className="h-[600px]">
                  <CompositionPreview
                    videoData={memoizedVideoData}
                    generateState={memoizedGenerateState}
                    onCompositionUpdate={handleCompositionUpdate}
                    heightRatio={heightRatio}
                    onHeightRatioChange={handleHeightRatioChange}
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
