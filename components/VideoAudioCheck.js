'use client'

import React, { useState, useRef, useEffect } from 'react';

const VideoAudioChecker = ({ file, onAudioCheck }) => {
  const [debug, setDebug] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const videoRef = useRef(null);

  const logDebug = (message) => {
    setDebug((prev) => prev + message + '\n');
  };

  const checkVideoHasAudio = () => {
    setIsChecking(true);
    setDebug('Checking audio properties:\n');

    const video = videoRef.current;

    let hasAudio = false;
    let reason = '';

    // Check mozHasAudio (Firefox)
    if (typeof video.mozHasAudio !== 'undefined') {
      logDebug(`mozHasAudio: ${video.mozHasAudio}`);
      if (video.mozHasAudio === true) {
        hasAudio = true;
        reason = 'mozHasAudio is true';
      }
    } else {
      logDebug('mozHasAudio: not supported');
    }

    // Check webkitAudioDecodedByteCount (Webkit browsers)
    if (typeof video.webkitAudioDecodedByteCount !== 'undefined') {
      logDebug(`webkitAudioDecodedByteCount: ${video.webkitAudioDecodedByteCount}`);
      if (video.webkitAudioDecodedByteCount > 0) {
        hasAudio = true;
        reason = 'webkitAudioDecodedByteCount > 0';
      }
    } else {
      logDebug('webkitAudioDecodedByteCount: not supported');
    }

    // Check audioTracks
    if (video.audioTracks) {
      logDebug(`audioTracks length: ${video.audioTracks.length}`);
      if (video.audioTracks.length > 0) {
        hasAudio = true;
        reason = 'audioTracks length > 0';
      }
    } else {
      logDebug('audioTracks: not supported');
    }

    // Log additional properties for debugging
    logDebug(`Video duration: ${video.duration}`);
    logDebug(`Video paused: ${video.paused}`);
    logDebug(`Video muted: ${video.muted}`);
    logDebug(`Video volume: ${video.volume}`);

    logDebug(`Final result: ${hasAudio}`);
    if (hasAudio) {
      logDebug(`Reason: ${reason}`);
    } else {
      logDebug('No definitive audio properties detected. The video might still have audio, but it cannot be determined from properties alone.');
    }

    setIsChecking(false);

    // Call the onAudioCheck prop with the result
    onAudioCheck(hasAudio);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (file) {
      video.src = URL.createObjectURL(file);
    }

    const handleLoadedMetadata = () => {
      logDebug('Metadata loaded. Preparing to check for audio...');
      // Add a short delay before checking to ensure all properties are initialized
      setTimeout(() => {
        checkVideoHasAudio();
      }, 500);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      URL.revokeObjectURL(video.src);
    };
  }, [file]);

  return (
    <div className="flex flex-col items-center p-5">
      <h2 className="text-xl font-bold mb-4">Video Audio Check</h2>
      {file && (
        <video
          ref={videoRef}
          width="320"
          height="240"
          controls
          className="mb-4"
        >
          Your browser does not support the video tag.
        </video>
      )}
      {isChecking && (
        <div className="mt-4 font-bold text-blue-500">Checking for audio...</div>
      )}
      <pre className="mt-4 whitespace-pre-wrap text-left w-full max-w-xl bg-gray-100 p-4 rounded text-sm">
        {debug}
      </pre>
    </div>
  );
};

export default VideoAudioChecker;
