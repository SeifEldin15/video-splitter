'use client';

import React, { useState, useRef, useEffect } from 'react';

const VideoUploadForm = () => {
  const [files, setFiles] = useState([]);
  const [cleanings, setCleanings] = useState(1);
  const [totalSize, setTotalSize] = useState(0);
  const dropZoneRef = useRef(null);
  const fileInputRef = useRef(null);
  const fileListRef = useRef(null);

  const handleFileChange = (e) => {
    handleFiles(e.target.files);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.add('drag-over');
    }
  };

  const handleDragLeave = () => {
    if (dropZoneRef.current) {
      dropZoneRef.current.classList.remove('drag-over');
    }
  };

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).filter((file) => {
      if (file.size > 25 * 1024 * 1024) {
        alert(`File ${file.name} exceeds 25MB limit.`);
        return false;
      }
      return true;
    });

    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
    updateTotalSize([...files, ...newFiles]);
  };

  const removeFile = (fileToRemove) => {
    setFiles((prevFiles) => prevFiles.filter((file) => file !== fileToRemove));
    updateTotalSize(files.filter((file) => file !== fileToRemove));
  };

  const updateTotalSize = (currentFiles) => {
    const newTotalSize = currentFiles.reduce((sum, file) => sum + file.size, 0);
    setTotalSize(newTotalSize);

    if (newTotalSize > 150 * 1024 * 1024) {
      alert('Total file size exceeds 150MB limit.');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Implement form submission logic here
    console.log('Submitting:', { files, cleanings });
  };

  return (
    <form
      className="w-full space-y-6"
      encType="multipart/form-data"
      onSubmit={handleSubmit}
    >
      <div>
        <p className="text-2xl mb-4">
          <b>Upload Videos</b>
        </p>
        <div
          ref={dropZoneRef}
          className="border-2 border-dashed border-gray-600 rounded-md p-6 text-center cursor-pointer"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current.click()}
        >
          <p className="text-lg">
            <b>Drag and drop your videos here, or click to select files</b>
          </p>
          <input
            type="file"
            ref={fileInputRef}
            multiple
            accept="video/*"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
        <p className="text-md mt-2 text-gray-400">
          <b>
            Note: You can upload multiple videos at once, but a total of 150MB
            per task. No individual file should exceed 25MB.
          </b>
        </p>
        <div
          ref={fileListRef}
          className="mt-4 space-y-4 overflow-y-auto mb-4 px-4 pb-4"
          style={{ maxHeight: '300px' }}
        >
          {files.map((file, index) => (
            <div
              key={index}
              className="bg-gray-700 rounded-md p-2 mt-2 flex items-center hover-box-shadow"
            >
              <video
                src={URL.createObjectURL(file)}
                className="w-16 h-16 object-contain mr-2 bg-black rounded"
                preload="metadata"
              />
              <div className="flex-grow text-xs">
                <p className="text-white truncate">
                  <span className="font-semibold">Name:</span> {file.name}
                </p>
                <p className="text-blue-600">
                  <span className="font-semibold">Size:</span>{' '}
                  {(file.size / (1024 * 1024)).toFixed(2)} MB
                </p>
                <p className="text-blue-500">
                  <span className="font-semibold">Type:</span> {file.type}
                </p>
              </div>
              <button
                onClick={() => removeFile(file)}
                className="text-red-500 font-bold text-sm ml-2 hover-x-shadow"
              >
                &times;
              </button>
            </div>
          ))}
        </div>
        <p className="text-white mt-4 font-bold">
          Total Size: {(totalSize / (1024 * 1024)).toFixed(2)} MB, Files:{' '}
          {files.length}
        </p>
      </div>

      <div>
        <p className="text-2xl mb-4">
          <b>Number of Repeated Cleanings (max 10)</b>
        </p>
        <input
          type="number"
          value={cleanings}
          onChange={(e) =>
            setCleanings(
              Math.min(10, Math.max(1, parseInt(e.target.value) || 1))
            )
          }
          min="1"
          max="10"
          className="hover-box-shadow w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
        />
      </div>

      <div className="bg-gray-700 rounded-md p-4 text-md">
        <p className="text-center">
          <b>Your Credits</b>: 7
        </p>
        <p className="text-center">
          <b>Credits Needed</b>: {files.length * cleanings}
        </p>
        <p className="text-center">
          <b>Remaining Credits</b>: {7 - files.length * cleanings}
        </p>
      </div>

      <button
        type="submit"
        className="w-full main-color-background text-white py-3 px-6 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-800 text-lg"
      >
        <b>Submit Request</b>
      </button>
    </form>
  );
};

const VideoMetadataCleaner = () => {
  return (
    <div className="bg-gray-900 text-white min-h-screen overflow-x-hidden w-full">
      <div className="p-6 lg:ml-16">
        <div className="rounded-lg border border-gray-700 hover-box-shadow w-full">
          <div className="flex items-center justify-center bg-gray-800 rounded-lg p-10">
            <VideoUploadForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoMetadataCleaner;
