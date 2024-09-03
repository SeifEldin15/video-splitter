import React from 'react';
import { AbsoluteFill, Video, useVideoConfig, useCurrentFrame } from 'remotion';

export const MyComposition2 = ({ videoData = { videos: [] }, subtitles= [], subtitleStyle }) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const timeInSeconds = frame / 30; // Assuming 30 fps

  const renderVideo = (video, index) => {
    if (!video || !video.crop) return null;

    const { crop, width: videoWidth, height: videoHeight, position } = video;
    
    let compositionWidth, compositionHeight, left, top;

    if (videoData.videoType === 'split') {
      if (videoData.joinType === 'vertical') {
        compositionWidth = width / 2;
        compositionHeight = height;
        left = position === 'right' ? '50%' : 0;
        top = 0;
      } else { // horizontal
        compositionWidth = width;
        compositionHeight = height / 2;
        left = 0;
        top = position === 'bottom' ? '50%' : 0;
      }
    } else {
      compositionWidth = width;
      compositionHeight = height;
      left = 0;
      top = 0;
    }

    const cropWidth = videoWidth * (crop.width / 100);
    const cropHeight = videoHeight * (crop.height / 100);
    const cropX = videoWidth * (crop.x / 100);
    const cropY = videoHeight * (crop.y / 100);

    // Calculate the scale to fit the cropped area to the composition
    const scaleX = compositionWidth / cropWidth;
    const scaleY = compositionHeight / cropHeight;
    
    // Use Math.max for vertical videos (9:16 aspect ratio), Math.min for others
    const isVertical = cropHeight > cropWidth;
    const scale = isVertical ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY);

    // Calculate dimensions after scaling
    const scaledVideoWidth = videoWidth * scale;
    const scaledVideoHeight = videoHeight * scale;

    // Calculate offsets to center the cropped area
    const xOffset = (compositionWidth - cropWidth * scale) / 2;
    const yOffset = (compositionHeight - cropHeight * scale) / 2;

    return (
      <AbsoluteFill key={index} style={{ left, top, width: compositionWidth, height: compositionHeight, overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          width: `${scaledVideoWidth}px`,
          height: `${scaledVideoHeight}px`,
          left: `${xOffset - cropX * scale}px`,
          top: `${yOffset - cropY * scale}px`,
        }}>
          <Video
            src={video.url}
            style={{
              width: '100%',
              height: '100%',
              objectFit: isVertical ? 'cover' : 'contain', // Use 'cover' for vertical videos
            }}
          />
        </div>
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
      case 'spin':
        return { transform: `rotate(${frame * 10}deg)` };
      case 'pulse':
        return { transform: `scale(${1 + 0.1 * Math.sin(frame * 0.1)})` };
      case 'flip':
        return { transform: `rotateY(${frame * 10}deg)` };
      case 'shake':
        return { transform: `translateX(${Math.sin(frame * 0.2) * 10}px)` };
      case 'swing':
        return { transform: `rotate(${Math.sin(frame * 0.1) * 15}deg)` };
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
              ...(subtitleStyle.textOutline === 'outline' ? {
                WebkitTextStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
                textStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
              } : {}),
            }}
          >
            {currentSubtitle.text}
          </p>
        </div>
      )}
    </AbsoluteFill>
  );
};