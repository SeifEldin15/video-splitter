import React, { useState, useRef } from "react";
import { FiDownload, FiShare2, FiSettings } from "react-icons/fi";

export default function GenerateVideoCleaner({ videoData }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
  const [videoFormat, setVideoFormat] = useState("mp4");
  const [videoQuality, setVideoQuality] = useState("high");
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef(null);

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    setProgress(0);
    try {
      const {
        videos,
        splitPercentage,
        mirrorTop,
        mirrorBottom,
        zoomTop,
        zoomBottom,
      } = videoData;
      const topVideo = videos[0];
      const bottomVideo = videoData.selectedBottomVideo;

      // Create video elements
      const topVideoEl = document.createElement("video");
      const bottomVideoEl = document.createElement("video");
      topVideoEl.src = topVideo.url;
      bottomVideoEl.src = bottomVideo.url;

      await Promise.all([
        new Promise((resolve) => (topVideoEl.onloadedmetadata = resolve)),
        new Promise((resolve) => (bottomVideoEl.onloadedmetadata = resolve)),
      ]);

      // Set up canvas
      const canvas = canvasRef.current;
      canvas.width = topVideoEl.videoWidth;
      canvas.height = topVideoEl.videoHeight;
      const ctx = canvas.getContext("2d");

      // Set up MediaRecorder
      const stream = canvas.captureStream();
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: `video/${videoFormat}`,
        videoBitsPerSecond:
          videoQuality === "high"
            ? 8000000
            : videoQuality === "medium"
            ? 5000000
            : 2500000,
      });
      const chunks = [];

      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: `video/${videoFormat}` });
        const url = URL.createObjectURL(blob);
        setGeneratedVideoUrl(url);
        setIsGenerating(false);
        setProgress(100);
      };

      // Start recording
      mediaRecorder.start();

      // Process frames
      const processFrame = () => {
        const splitHeight = canvas.height * (splitPercentage / 100);

        // Draw top video
        ctx.save();
        ctx.translate(mirrorTop ? canvas.width : 0, 0);
        ctx.scale(mirrorTop ? -1 : 1, 1);
        ctx.drawImage(
          topVideoEl,
          0,
          0,
          topVideoEl.videoWidth,
          splitHeight,
          0,
          0,
          canvas.width,
          splitHeight
        );
        ctx.restore();

        // Draw bottom video
        ctx.save();
        ctx.translate(mirrorBottom ? canvas.width : 0, splitHeight);
        ctx.scale(mirrorBottom ? -1 : 1, 1);
        ctx.drawImage(
          bottomVideoEl,
          0,
          bottomVideoEl.videoHeight - (canvas.height - splitHeight),
          bottomVideoEl.videoWidth,
          canvas.height - splitHeight,
          0,
          0,
          canvas.width,
          canvas.height - splitHeight
        );
        ctx.restore();

        // Update progress
        setProgress((topVideoEl.currentTime / topVideoEl.duration) * 100);

        if (topVideoEl.currentTime < topVideoEl.duration) {
          requestAnimationFrame(processFrame);
        } else {
          mediaRecorder.stop();
        }
      };

      topVideoEl.play();
      bottomVideoEl.play();
      processFrame();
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
              Video Format
            </label>
            <select
              value={videoFormat}
              onChange={(e) => setVideoFormat(e.target.value)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="mp4">MP4</option>
              <option value="webm">WebM</option>
            </select>
          </div>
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

      <canvas ref={canvasRef} style={{ display: "none" }} />

      {generatedVideoUrl && (
        <div className="p-6 rounded-lg custom-border">
          <h3 className="text-lg font-semibold mb-4">Generated Video</h3>
          <div className="aspect-w-16 aspect-h-9 mb-4">
            <video
              src={generatedVideoUrl}
              controls
              className="rounded-lg w-full h-full object-cover"
            />
          </div>
          <div className="flex justify-center space-x-4">
            <a
              href={generatedVideoUrl}
              download={`generated-video.${videoFormat}`}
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
                    url: generatedVideoUrl,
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
