"use client";

import React, { useState } from "react";

export default function VideoJoiner() {
  const [topVideo, setTopVideo] = useState(null);
  const [bottomVideo, setBottomVideo] = useState(null);
  const [outputVideo, setOutputVideo] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!topVideo || !bottomVideo) return;

    setIsProcessing(true);
    const formData = new FormData();
    formData.append("topVideo", topVideo);
    formData.append("bottomVideo", bottomVideo);

    try {
      const response = await fetch("/api/join-videos", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Video processing failed");

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      setOutputVideo(url);
    } catch (error) {
      console.error("Error processing videos:", error);
      alert("An error occurred while processing the videos.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Vertical Video Joiner</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="topVideo" className="block mb-2">
            Top Video:
          </label>
          <input
            type="file"
            id="topVideo"
            accept="video/*"
            onChange={(e) => setTopVideo(e.target.files?.[0] || null)}
            className="block w-full"
            required
          />
        </div>
        <div>
          <label htmlFor="bottomVideo" className="block mb-2">
            Bottom Video:
          </label>
          <input
            type="file"
            id="bottomVideo"
            accept="video/*"
            onChange={(e) => setBottomVideo(e.target.files?.[0] || null)}
            className="block w-full"
            required
          />
        </div>
        <button
          type="submit"
          disabled={isProcessing}
          className="bg-blue-500 text-white px-4 py-2 rounded disabled:bg-gray-400"
        >
          {isProcessing ? "Processing..." : "Join Videos"}
        </button>
      </form>
      {outputVideo && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold mb-2">Output Video:</h2>
          <video src={outputVideo} controls className="w-full max-w-lg" />
          <a
            href={outputVideo}
            download="joined_video.mp4"
            className="inline-block mt-4 bg-green-500 text-white px-4 py-2 rounded"
          >
            Download Joined Video
          </a>
        </div>
      )}
    </div>
  );
}
