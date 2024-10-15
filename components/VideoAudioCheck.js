'use client'

import React, { useRef, useEffect } from 'react';

const VideoAudioChecker = ({ file, onAudioCheck }) => {
  const videoRef = useRef(null);

  const checkVideoHasAudio = () => {
    const video = videoRef.current;
    if (!video) return;

    let hasAudio = false;

    // Check mozHasAudio (Firefox)
    if (typeof video.mozHasAudio !== 'undefined') {
      if (video.mozHasAudio === true) {
        hasAudio = true;
      }
    }

    // Check webkitAudioDecodedByteCount (Webkit browsers)
    if (typeof video.webkitAudioDecodedByteCount !== 'undefined') {
      if (video.webkitAudioDecodedByteCount > 0) {
        hasAudio = true;
      }
    }

    // Check audioTracks
    if (video.audioTracks && video.audioTracks.length > 0) {
      hasAudio = true;
    }

    // Call the onAudioCheck prop with the result
    onAudioCheck(hasAudio);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (file) {
      video.src = URL.createObjectURL(file);
    }

    const handleLoadedMetadata = () => {
      // Add a short delay before checking to ensure all properties are initialized
      setTimeout(checkVideoHasAudio, 500);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      if (video.src) {
        URL.revokeObjectURL(video.src);
      }
    };
  }, [file]);

  return (
    <div className="flex flex-col items-center p-5 absolute opacity-0">
      <h2 className="text-xl font-bold mb-4">{file ? file.name : 'Video Audio Check'}</h2>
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
    </div>
  );
};

export default VideoAudioChecker;
