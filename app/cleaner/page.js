"use client";

import React, { useState } from "react";
import UploadAndCropCleaner from "../../components/UploadAndCropCleaner";
import GenerateVideoCleaner from "../../components/GenerateVideoCleaner";
import CompositionPreview from "../../components/CompositionPreview";
import { FiUpload } from "react-icons/fi";

const steps = [{ name: "Upload & Crop", icon: FiUpload }];

export default function CleanerEditor() {
  const [videoData, setVideoData] = useState(null);
  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [generateState, setGenerateState] = useState({
    composition: null,
  });

  const handleVideoDataUpdate = (data) => {
    setVideoData({
      ...data,
      mirrorTop: data.mirrorTop,
      mirrorBottom: data.mirrorBottom,
      zoomTop: data.zoomTop,
      zoomBottom: data.zoomBottom,
    });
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

          <div className="flex flex-col lg:flex-row lg:space-x-8">
            <div className="w-full lg:w-1/2 mb-8">
              <div className="bg-gray-600 p-6 rounded-lg shadow-md">
                <UploadAndCropCleaner
                  setVideoData={handleVideoDataUpdate}
                  state={uploadAndCropState}
                  setState={setUploadAndCropState}
                />
                {videoData &&
                  videoData.videos &&
                  videoData.videos.length > 0 && (
                    <div className="mt-6 bg-gray-600 space-y-4">
                      <GenerateVideoCleaner
                        generateState={generateState}
                        setGenerateState={setGenerateState}
                      />
                    </div>
                  )}
              </div>
            </div>

            <div className="w-full lg:w-1/2">
              <div className="bg-gray-600 p-6 rounded-lg shadow-md mb-8">
                <h2 className="text-xl font-semibold mb-4 text-white">
                  Preview
                </h2>
                <div className="aspect-[9/16] w-full max-w-sm mx-auto relative overflow-hidden">
                  {videoData &&
                  videoData.videos &&
                  videoData.videos.length > 0 &&
                  videoData.selectedBottomVideo ? (
                    <>
                      <div
                        className="absolute top-0 left-0 w-full"
                        style={{
                          height: `${videoData.splitPercentage}%`,
                          overflow: "hidden",
                        }}
                      >
                        <video
                          key={videoData.videos[0].url}
                          src={videoData.videos[0].url}
                          className="w-full h-full object-cover"
                          style={{
                            transform: `scaleX(${
                              videoData.mirrorTop ? -1 : 1
                            }) scale(${videoData.zoomTop})`,
                            transformOrigin: "center center",
                          }}
                          muted
                          autoPlay
                          loop
                          playsInline
                        />
                      </div>
                      <div
                        className="absolute bottom-0 left-0 w-full"
                        style={{
                          height: `${100 - videoData.splitPercentage}%`,
                          overflow: "hidden",
                        }}
                      >
                        <video
                          key={videoData.selectedBottomVideo.url}
                          src={videoData.selectedBottomVideo.url}
                          className="w-full h-full object-cover"
                          style={{
                            transform: `scaleX(${
                              videoData.mirrorBottom ? -1 : 1
                            }) scale(${videoData.zoomBottom})`,
                            transformOrigin: "center center",
                          }}
                          muted
                          autoPlay
                          loop
                          playsInline
                        />
                      </div>
                    </>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200 text-gray-500">
                      No preview available
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CompositionPreview moved outside and lower */}
      <div className="mt-16 max-w-3xl mx-auto">
        <div className="bg-gray-600 p-6 rounded-lg shadow-md w-full h-[2200px]">
          <h2 className="text-xl font-semibold mb-4 text-white">
            Composition Preview
          </h2>
          <CompositionPreview
            videoData={videoData}
            generateState={generateState}
            setGenerateState={setGenerateState}
          />
        </div>
      </div>
    </div>
  );
}
