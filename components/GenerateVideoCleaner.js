import React, {
  useState,
  useRef,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import { FiDownload, FiShare2, FiSettings, FiX } from "react-icons/fi";
import { WebcodecsEncoder } from "@diffusionstudio/core";

const GenerateVideoCleaner = React.memo(
  ({ generateState, setGenerateState }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedVideoUrl, setGeneratedVideoUrl] = useState(null);
    const [videoQuality, setVideoQuality] = useState("high");
    const [fps, setFps] = useState(30);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(null);
    const encoderRef = useRef(null);

    // Log when generateState changes
    useEffect(() => {
      console.log("GenerateVideoCleaner: generateState updated", generateState);
    }, [generateState]);

    const qualitySettings = useMemo(
      () => ({
        low: { resolution: 0.5, videoBitrate: 1e6 },
        medium: { resolution: 0.75, videoBitrate: 5e6 },
        high: { resolution: 1, videoBitrate: 10e6 },
      }),
      []
    );

    const handleGenerateVideo = useCallback(async () => {
      console.log("handleGenerateVideo called");
      setIsGenerating(true);
      setProgress(0);
      setError(null);
      try {
        const { composition } = generateState;

        if (!composition) {
          throw new Error(
            "Composition not found. Please ensure the preview is loaded."
          );
        }

        encoderRef.current = new WebcodecsEncoder(composition, {
          ...qualitySettings[videoQuality],
          fps: fps,
          debug: true,
        });

        encoderRef.current.on("render", (event) => {
          const { progress, total } = event.detail;
          setProgress((progress / total) * 100);
        });

        const fileHandle = await window.showSaveFilePicker({
          suggestedName: "untitled_video.mp4",
          types: [
            {
              description: "Video File",
              accept: { "video/mp4": [".mp4"] },
            },
          ],
        });

        await encoderRef.current.export(fileHandle);
        setIsGenerating(false);
        setProgress(100);
        setGeneratedVideoUrl(URL.createObjectURL(await fileHandle.getFile()));
      } catch (error) {
        console.error("Error generating video:", error);
        setIsGenerating(false);
        setProgress(0);
        setError(
          error.message || "An error occurred while generating the video"
        );
      } finally {
        encoderRef.current = null;
      }
    }, [generateState, videoQuality, fps, qualitySettings]);

    const handleCancelGeneration = useCallback(() => {
      console.log("handleCancelGeneration called");
      if (encoderRef.current) {
        encoderRef.current.cancel();
      }
      setIsGenerating(false);
      setProgress(0);
      setError(null);
    }, []);

    const handleVideoQualityChange = useCallback((e) => {
      setVideoQuality(e.target.value);
    }, []);

    const handleFpsChange = useCallback((e) => {
      setFps(Math.max(1, parseInt(e.target.value)));
    }, []);

    const handleShareVideo = useCallback(() => {
      if (navigator.share) {
        navigator.share({
          title: "Generated Video",
          text: "Check out this video I generated!",
          url: window.location.origin + generatedVideoUrl,
        });
      } else {
        alert("Sharing is not supported on this browser.");
      }
    }, [generatedVideoUrl]);

    // Memoize the video settings section
    const videoSettingsSection = useMemo(
      () => (
        <div className="p-6 rounded-lg custom-border">
          <h3 className="text-lg font-semibold mb-4">Video Settings</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Video Quality
              </label>
              <select
                value={videoQuality}
                onChange={handleVideoQualityChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                <option value="low">Low (480p)</option>
                <option value="medium">Medium (720p)</option>
                <option value="high">High (1080p)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Frame Rate (FPS)
              </label>
              <input
                type="number"
                value={fps}
                onChange={handleFpsChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                min="1"
              />
            </div>
          </div>
        </div>
      ),
      [videoQuality, fps, handleVideoQualityChange, handleFpsChange]
    );

    return (
      <div className="space-y-8">
        {videoSettingsSection}

        <div className="flex flex-col items-center">
          {!isGenerating ? (
            <button
              onClick={handleGenerateVideo}
              className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white custom-button transition-colors duration-200 mb-4"
            >
              <span className="flex items-center">
                <FiSettings className="mr-2" />
                Generate Video with Diffusion Studio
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
                onClick={handleShareVideo}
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
);

export default GenerateVideoCleaner;
