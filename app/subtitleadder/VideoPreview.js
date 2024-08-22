import { useCurrentFrame, useVideoConfig } from 'remotion';
import { useState, useEffect } from 'react';

export const VideoPreview = ({ videoSrc, subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const [videoElement, setVideoElement] = useState(null);

  const currentTime = frame / fps;

  useEffect(() => {
    if (videoElement) {
      videoElement.currentTime = currentTime;
    }
  }, [videoElement, currentTime]);

  const currentSubtitle = subtitles.find(
    (sub) => currentTime >= sub.start && currentTime <= sub.end
  );

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <video
        src={videoSrc}
        ref={setVideoElement}
        style={{ width: '100%', height: '100%' }}
      />
      {currentSubtitle && (
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            color: 'white',
            padding: '5px 10px',
            borderRadius: '5px',
            textAlign: 'center',
            maxWidth: '80%',
          }}
        >
          {currentSubtitle.text}
        </div>
      )}
    </div>
  );
};