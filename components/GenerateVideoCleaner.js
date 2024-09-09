import React, { useState } from "react";
import { FiDownload, FiShare2, FiSettings } from "react-icons/fi";

// Function to convert blob to base64
const blobToBase64 = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export default function GenerateVideoCleaner({ videoData }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
  const [videoQuality, setVideoQuality] = useState("high");
  const [progress, setProgress] = useState(0);

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    setProgress(0);
    try {
      const {
        videos,
        selectedBottomVideo,
        splitPercentage,
        mirrorTop,
        mirrorBottom,
        zoomTop,
        zoomBottom,
      } = videoData;
      const topVideo = videos[0];

      // Fetch the top video file from the blob URL
      const topVideoResponse = await fetch(topVideo.url);
      const topVideoBlob = await topVideoResponse.blob();

      // Convert top video blob to base64
      const topVideoBase64 = await blobToBase64(topVideoBlob);

      // Prepare the data to be sent
      const data = {
        topVideoData: topVideoBase64,
        bottomVideoUrl: selectedBottomVideo.url,
        splitPercentage,
        mirrorTop,
        mirrorBottom,
        zoomTop,
        zoomBottom,
        videoQuality,
      };

      const response = await fetch("/api/generate-video-local", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (result.success) {
        setGeneratedVideoUrl(result.videoUrl);
        setIsGenerating(false);
        setProgress(100);
      } else {
        throw new Error(result.error || "Failed to generate video");
      }
    } catch (error) {
      console.error("Error generating video:", error);
      setIsGenerating(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-lg custom-border">
        <h3 className="text-lg font-semibold mb-4">Video Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">
              Video Quality
            </label>
            <select
              value={videoQuality}
              onChange={(e) => setVideoQuality(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="low">Low (480p)</option>
              <option value="medium">Medium (720p)</option>
              <option value="high">High (1080p)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center">
        <button
          onClick={handleGenerateVideo}
          disabled={isGenerating}
          className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white custom-button disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 mb-4"
        >
          {isGenerating ? (
            <span className="flex items-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Generating Video...
            </span>
          ) : (
            <span className="flex items-center">
              <FiSettings className="mr-2" />
              Generate Video
            </span>
          )}
        </button>
        {isGenerating && (
          <div className="w-full max-w-md">
            <div className="bg-gray-200 rounded-full h-2.5 mb-4">
              <div
                className="bg-blue-600 h-2.5 rounded-full"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-center">{Math.round(progress)}% Complete</p>
          </div>
        )}
      </div>

      {generatedVideoUrl && (
        <div className="p-6 rounded-lg custom-border">
          <h3 className="text-lg font-semibold mb-4">Generated Video</h3>
          <div className="aspect-w-9 aspect-h-16 mb-4">
            <video
              src={generatedVideoUrl}
              controls
              className="rounded-lg w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-center space-x-4">
            <a
              href={generatedVideoUrl}
              download="generated-video.mp4"
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              <span className="flex items-center">
                <FiDownload className="mr-2" />
                Download Video
              </span>
            </a>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: "Generated Video",
                    text: "Check out this video I generated!",
                    url: window.location.origin + generatedVideoUrl,
                  });
                } else {
                  alert("Sharing is not supported on this browser.");
                }
              }}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <span className="flex items-center">
                <FiShare2 className="mr-2" />
                Share Video
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
