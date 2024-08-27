import React from 'react';
import { AbsoluteFill, Video, useVideoConfig, useCurrentFrame } from 'remotion';

export const MyComposition2 = ({ videoData, subtitles, subtitleStyle }) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const timeInSeconds = frame / 30; // Assuming 30 fps

  const renderVideo = (video, index) => {
    const { crop } = video;
    if (!crop) return null;

    const scale = Math.max(
      width / crop.width,
      height / crop.height
    );

    return (
      <AbsoluteFill key={index}>
        <Video
          src={video.url}
          style={{
            position: 'absolute',
            width: `${(100 * width) / crop.width}%`,
            height: `${(100 * height) / crop.height}%`,
            left: `${-crop.x * 100 / crop.width}%`,
            top: `${-crop.y * 100 / crop.height}%`,
          }}
        />
      </AbsoluteFill>
    );
  };

  const currentSubtitle = subtitles.find(
    (subtitle) => timeInSeconds >= subtitle.start && timeInSeconds <= subtitle.end
  );

  const getAnimationStyle = () => {
    switch (subtitleStyle.animation) {
      case 'fadeIn':
        return { opacity: frame < 15 ? frame / 15 : 1 };
      case 'slideUp':
        return { transform: `translateY(${frame < 15 ? 50 - (frame * 50 / 15) : 0}px)` };
      case 'slideLeft':
        return { transform: `translateX(${frame < 15 ? 100 - (frame * 100 / 15) : 0}px)` };
      case 'pop':
        return { transform: `scale(${frame < 15 ? 0.5 + (frame * 0.5 / 15) : 1})` };
      case 'bounce':
        return { transform: `translateY(${Math.sin(frame * 0.2) * 10}px)` };
      default:
        return {};
    }
  };

  return (
    <AbsoluteFill>
      {videoData.videos.map(renderVideo)}
      {currentSubtitle && (
        <div
          style={{
            position: 'absolute',
            bottom: `${subtitleStyle.verticalPosition}%`,
            left: 0,
            right: 0,
            textAlign: subtitleStyle.textAlign || 'center',
            padding: '10px',
            ...subtitleStyle,
            ...getAnimationStyle(),
          }}
        >
          <p
            style={{
              display: 'inline-block',
              margin: 0,
              padding: '0.2em 0.5em',
              backgroundColor: subtitleStyle.backgroundColor || 'rgba(0, 0, 0, 0.5)',
              color: subtitleStyle.color || 'white',
              fontSize: `${subtitleStyle.fontSize}px` || '24px',
              fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
              textShadow: subtitleStyle.textShadow || 'none',
              transform: subtitleStyle.randomRotation ? `rotate(${Math.sin(frame * 0.1) * 5}deg)` : 'none',
              transition: 'all 0.3s ease-in-out',
            }}
          >
            {currentSubtitle.text}
          </p>
        </div>
      )}
    </AbsoluteFill>
  );
};