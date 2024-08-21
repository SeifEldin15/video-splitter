"use client";
import { useState, useRef, useEffect } from "react";
import Image from "next/image";

export default function Home() {
  const [video, setVideo] = useState(null);
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [cropBox, setCropBox] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [message, setMessage] = useState("");
  const videoRef = useRef(null);
  const cropRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideo(URL.createObjectURL(file));
    }
  };

  const handleAspectRatioChange = (e) => {
    setAspectRatio(e.target.value);
    if (videoRef.current) {
      const videoWidth = videoRef.current.videoWidth;
      const videoHeight = videoRef.current.videoHeight;
      const [width, height] = e.target.value.split(":").map(Number);
      const newWidth = Math.min(videoWidth, (videoHeight * width) / height);
      const newHeight = (newWidth * height) / width;
      setCropBox({ x: 0, y: 0, width: newWidth, height: newHeight });
    }
  };

  const handleDragStart = (e) => {
    const startX = e.clientX - cropBox.x;
    const startY = e.clientY - cropBox.y;

    const handleDrag = (e) => {
      if (videoRef.current) {
        const rect = videoRef.current.getBoundingClientRect();
        const newX = Math.max(
          0,
          Math.min(e.clientX - startX, rect.width - cropBox.width)
        );
        const newY = Math.max(
          0,
          Math.min(e.clientY - startY, rect.height - cropBox.height)
        );
        setCropBox((prev) => ({ ...prev, x: newX, y: newY }));
      }
    };

    const handleDragEnd = () => {
      document.removeEventListener("mousemove", handleDrag);
      document.removeEventListener("mouseup", handleDragEnd);
    };

    document.addEventListener("mousemove", handleDrag);
    document.addEventListener("mouseup", handleDragEnd);
  };

  const cropVideo = async () => {
    if (!video) return;

    const formData = new FormData();
    const videoBlob = await fetch(video).then((r) => r.blob());
    formData.append("video", videoBlob, "input.mp4");
    formData.append("cropData", JSON.stringify(cropBox));

    try {
      const response = await fetch("/api/crop-video", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.blob();
      const url = URL.createObjectURL(result);
      // Handle the successful response, e.g., update state or download the video
      console.log("Video cropped successfully:", url);
    } catch (error) {
      console.error("Error processing video:", error);
      console.error("Error stack:", error.stack);
      // Handle the error appropriately, e.g., show an error message to the user
      alert(`Error processing video: ${error.message}`);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <h1 className="text-4xl font-bold mb-8">Video Cropper App</h1>

      <div className="w-full max-w-2xl mx-auto">
        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          className="mb-4"
        />

        {video && (
          <div className="relative w-full">
            <video ref={videoRef} src={video} className="w-full" controls />
            <div
              ref={cropRef}
              onMouseDown={handleDragStart}
              style={{
                position: "absolute",
                left: `${cropBox.x}px`,
                top: `${cropBox.y}px`,
                width: `${cropBox.width}px`,
                height: `${cropBox.height}px`,
                border: "2px solid red",
                cursor: "move",
              }}
            ></div>
          </div>
        )}

        <div className="mt-4">
          <label className="mr-2">Aspect Ratio:</label>
          <select
            value={aspectRatio}
            onChange={handleAspectRatioChange}
            className="border p-1"
          >
            <option value="16:9">16:9</option>
            <option value="4:3">4:3</option>
            <option value="1:1">1:1</option>
          </select>
        </div>

        <button
          onClick={cropVideo}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
          disabled={!video}
        >
          Crop Video
        </button>

        {message && <p className="mt-4">{message}</p>}
      </div>

      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex">
        <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-gradient-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
          Video Cropper App
        </p>
        <div className="fixed bottom-0 left-0 flex h-48 w-full items-end justify-center bg-gradient-to-t from-white via-white dark:from-black dark:via-black lg:static lg:h-auto lg:w-auto lg:bg-none">
          <a
            className="pointer-events-none flex place-items-center gap-2 p-8 lg:pointer-events-auto lg:p-0"
            href="https://vercel.com?utm_source=create-next-app&utm_medium=appdir-template&utm_campaign=create-next-app"
            target="_blank"
            rel="noopener noreferrer"
          >
            By{" "}
            <Image
              src="/vercel.svg"
              alt="Vercel Logo"
              className="dark:invert"
              width={100}
              height={24}
              priority
            />
          </a>
        </div>
      </div>
    </main>
  );
}
