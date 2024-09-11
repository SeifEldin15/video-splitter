import React, { useState, useEffect } from "react";
import { FiDownload, FiShare2, FiSettings, FiX } from "react-icons/fi";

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
  const [error, setError] = useState(null);

  useEffect(() => {
    let eventSource;

    if (isGenerating) {
      eventSource = new EventSource("/api/generate-video-progress");
      eventSource.onmessage = (event) => {
        const data = JSON.parse(event.data);
        setProgress(data.progress);
      };
      eventSource.onerror = () => {
        eventSource.close();
      };
    }

    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [isGenerating]);

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    setProgress(0);
    setError(null);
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
      setError(error.message || "An error occurred while generating the video");
    }
  };

  const handleCancelGeneration = () => {
    // Implement cancellation logic here
    setIsGenerating(false);
    setProgress(0);
    setError(null);
    // You may need to send a cancellation request to the server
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
        {!isGenerating ? (
          <button
            onClick={handleGenerateVideo}
            className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white custom-button transition-colors duration-200 mb-4"
          >
            <span className="flex items-center">
              <FiSettings className="mr-2" />
              Generate Video
            </span>
          </button>
        ) : (
          <button
            onClick={handleCancelGeneration}
            className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-red-600 hover:bg-red-700 transition-colors duration-200 mb-4"
          >
            <span className="flex items-center">
              <FiX className="mr-2" />
              Cancel Generation
            </span>
          </button>
        )}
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
        {error && (
          <div className="mt-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md">
            {error}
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
