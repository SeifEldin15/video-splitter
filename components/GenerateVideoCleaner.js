import React, { useState, useRef, useEffect } from "react";
import { FiDownload, FiShare2, FiSettings } from "react-icons/fi";
import { createFFmpeg, fetchFile } from "@ffmpeg/ffmpeg";

const ffmpeg = createFFmpeg({
  log: true,
  corePath: "https://unpkg.com/@ffmpeg/core@0.11.0/dist/ffmpeg-core.js",
});

export default function GenerateVideoCleaner({ videoData }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
  const [videoQuality, setVideoQuality] = useState("high");
  const [progress, setProgress] = useState(0);
  const [ffmpegLoaded, setFfmpegLoaded] = useState(false);
  const [ffmpegError, setFfmpegError] = useState(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    loadFFmpeg();
  }, []);

  const loadFFmpeg = async () => {
    try {
      await ffmpeg.load();
      console.log("FFmpeg loaded successfully");
      setFfmpegLoaded(true);
    } catch (error) {
      console.error("Error loading FFmpeg:", error);
      setFfmpegError(error.message);
    }
  };

  const handleGenerateVideo = async () => {
    if (!ffmpegLoaded) {
      console.error("FFmpeg is not loaded yet");
      return;
    }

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

      // Download video files
      const topVideoFile = await fetchFile(topVideo.url);
      const bottomVideoFile = await fetchFile(selectedBottomVideo.url);

      // Write files to FFmpeg virtual file system
      ffmpeg.FS("writeFile", "top.mp4", topVideoFile);
      ffmpeg.FS("writeFile", "bottom.mp4", bottomVideoFile);

      // Extract audio from both videos
      await ffmpeg.run(
        "-i",
        "top.mp4",
        "-vn",
        "-acodec",
        "copy",
        "top_audio.aac"
      );
      await ffmpeg.run(
        "-i",
        "bottom.mp4",
        "-vn",
        "-acodec",
        "copy",
        "bottom_audio.aac"
      );

      // Create video elements
      const topVideoEl = document.createElement("video");
      const bottomVideoEl = document.createElement("video");
      topVideoEl.src = topVideo.url;
      bottomVideoEl.src = selectedBottomVideo.url;

      await Promise.all([
        new Promise((resolve) => (topVideoEl.onloadedmetadata = resolve)),
        new Promise((resolve) => (bottomVideoEl.onloadedmetadata = resolve)),
      ]);

      // Set up canvas with 9:16 aspect ratio
      const canvas = canvasRef.current;
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");

      // Process frames
      const processFrame = async () => {
        const splitHeight = canvas.height * (splitPercentage / 100);
        const frameDuration = 1 / 30; // Assuming 30 fps
        const totalFrames = Math.ceil(topVideoEl.duration / frameDuration);

        for (let i = 0; i < totalFrames; i++) {
          // Set video elements to the current time
          topVideoEl.currentTime = i * frameDuration;
          bottomVideoEl.currentTime = i * frameDuration;

          // Wait for the currentTime to be updated
          await new Promise((resolve) => {
            const checkTime = () => {
              if (
                topVideoEl.currentTime >= i * frameDuration &&
                bottomVideoEl.currentTime >= i * frameDuration
              ) {
                resolve();
              } else {
                requestAnimationFrame(checkTime);
              }
            };
            checkTime();
          });

          // Clear canvas
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Draw top video
          ctx.save();
          if (mirrorTop) {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }
          const topAspectRatio = topVideoEl.videoWidth / topVideoEl.videoHeight;
          const topWidth = canvas.width * zoomTop;
          const topHeight = topWidth / topAspectRatio;
          const topX = (canvas.width - topWidth) / 2;
          const topY = (splitHeight - topHeight) / 2;
          ctx.drawImage(topVideoEl, topX, topY, topWidth, topHeight);
          ctx.restore();

          // Draw bottom video
          ctx.save();
          if (mirrorBottom) {
            ctx.translate(canvas.width, splitHeight);
            ctx.scale(-1, 1);
          } else {
            ctx.translate(0, splitHeight);
          }
          const bottomAspectRatio =
            bottomVideoEl.videoWidth / bottomVideoEl.videoHeight;
          const bottomWidth = canvas.width * zoomBottom;
          const bottomHeight = bottomWidth / bottomAspectRatio;
          const bottomX = (canvas.width - bottomWidth) / 2;
          const bottomY = (canvas.height - splitHeight - bottomHeight) / 2;
          ctx.drawImage(
            bottomVideoEl,
            bottomX,
            bottomY,
            bottomWidth,
            bottomHeight
          );
          ctx.restore();

          // Convert canvas to image and save to FFmpeg virtual file system
          const imageData = canvas.toDataURL("image/png").split(",")[1];
          ffmpeg.FS(
            "writeFile",
            `frame_${i.toString().padStart(5, "0")}.png`,
            Uint8Array.from(atob(imageData), (c) => c.charCodeAt(0))
          );

          // Update progress
          setProgress((i / totalFrames) * 100);
        }

        // Generate video from frames
        await ffmpeg.run(
          "-framerate",
          "30",
          "-i",
          "frame_%05d.png",
          "-i",
          "top_audio.aac",
          "-i",
          "bottom_audio.aac",
          "-filter_complex",
          "[1:a][2:a]amix=inputs=2[a]",
          "-map",
          "0:v",
          "-map",
          "[a]",
          "-c:v",
          "libx264",
          "-crf",
          videoQuality === "high"
            ? "18"
            : videoQuality === "medium"
            ? "23"
            : "28",
          "-preset",
          "slow",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "output.mp4"
        );

        // Read the output file
        const data = ffmpeg.FS("readFile", "output.mp4");

        // Create a URL
        const url = URL.createObjectURL(
          new Blob([data.buffer], { type: "video/mp4" })
        );
        setGeneratedVideoUrl(url);
        setIsGenerating(false);
        setProgress(100);

        // Clean up files
        ffmpeg.FS("unlink", "top.mp4");
        ffmpeg.FS("unlink", "bottom.mp4");
        ffmpeg.FS("unlink", "top_audio.aac");
        ffmpeg.FS("unlink", "bottom_audio.aac");
        ffmpeg.FS("unlink", "output.mp4");
        for (let i = 0; i < totalFrames; i++) {
          ffmpeg.FS("unlink", `frame_${i.toString().padStart(5, "0")}.png`);
        }
      };

      await processFrame();
    } catch (error) {
      console.error("Error generating video:", error);
      setIsGenerating(false);
      setProgress(0);
    }
  };

  if (ffmpegError) {
    return <div>Error loading FFmpeg: {ffmpegError}</div>;
  }

  if (!ffmpegLoaded) {
    return <div>Loading FFmpeg...</div>;
  }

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

      <canvas ref={canvasRef} style={{ display: "none" }} />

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
