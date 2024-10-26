'use client'

import React, { useRef, useEffect } from 'react';

const VideoAudioChecker = ({ file, onAudioCheck }) => {
  const videoRef = useRef(null);

  const checkVideoHasAudio = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      // Create a temporary audio context
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const mediaElementSource = audioContext.createMediaElementSource(video);
      const analyser = audioContext.createAnalyser();
      mediaElementSource.connect(analyser);
      analyser.connect(audioContext.destination);

      // Set up audio analysis
      analyser.fftSize = 2048;
      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      // Play video briefly (muted to avoid sound)
      video.muted = true;
      await video.play();

      // Give it a moment to gather audio data
      await new Promise(resolve => setTimeout(resolve, 500));

      // Check for audio data
      analyser.getByteFrequencyData(dataArray);
      const hasAudioSignal = dataArray.some(value => value > 0);

      // Clean up
      await video.pause();
      video.currentTime = 0;
      await audioContext.close();

      // Additional checks
      const hasAudioTracks = video.audioTracks && video.audioTracks.length > 0;
      const hasMozAudio = typeof video.mozHasAudio !== 'undefined' && video.mozHasAudio;
      const hasWebkitAudio = typeof video.webkitAudioDecodedByteCount !== 'undefined' && 
                            video.webkitAudioDecodedByteCount > 0;

      const hasAudio = hasAudioSignal || hasAudioTracks || hasMozAudio || hasWebkitAudio;
      console.log('Audio detection results:', {
        hasAudioSignal,
        hasAudioTracks,
        hasMozAudio,
        hasWebkitAudio,
        finalResult: hasAudio
      });

      onAudioCheck(hasAudio);
    } catch (error) {
      console.error('Audio check error:', error);
      
      // Fallback checks if Web Audio API fails
      const hasAudioTracks = video.audioTracks && video.audioTracks.length > 0;
      const hasMozAudio = typeof video.mozHasAudio !== 'undefined' && video.mozHasAudio;
      const hasWebkitAudio = typeof video.webkitAudioDecodedByteCount !== 'undefined' && 
                            video.webkitAudioDecodedByteCount > 0;
      
      const hasAudio = hasAudioTracks || hasMozAudio || hasWebkitAudio;
      onAudioCheck(hasAudio);
    }
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (file) {
      video.src = URL.createObjectURL(file);
    }

    const handleLoadedMetadata = () => {
      setTimeout(checkVideoHasAudio, 100);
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
    <div className="hidden">
      {file && (
        <video
          ref={videoRef}
          width="1"
          height="1"
          preload="metadata"
          playsInline
        >
          Your browser does not support the video tag.
        </video>
      )}
    </div>
  );
};

export default VideoAudioChecker;
