import React from 'react';
import { AbsoluteFill, Video, useVideoConfig, useCurrentFrame } from 'remotion';

export const MyComposition2 = ({ videoData = { videos: [] }, subtitles= [], subtitleStyle }) => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();
  const timeInSeconds = frame / 30; // Assuming 30 fps

  // Identify the primary video
  const primaryVideo = videoData.videos.find(video => video.isPrimary) || videoData.videos[0];
  
  // Calculate the total frames based on the primary video's duration
  const totalFrames = primaryVideo ? Math.floor(primaryVideo.duration * 30) : 900; // Default to 30 seconds if no primary

  // Function to determine if a video should loop
  const shouldLoop = (video) => {
    if (!primaryVideo) return false;
    return video.duration < primaryVideo.duration;
  };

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

    const isPrimary = video.isPrimary;
    const primaryDuration = primaryVideo.duration;
    const loop = !isPrimary && video.duration < primaryDuration;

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
            muted={video.muted}
            loop={loop}
            autoPlay
            playsInline
            onLoadedMetadata={(e) => {
              e.target.currentTime = 0;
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
         case 'multiline':
      return { whiteSpace: 'pre-wrap' };
    
    case 'quick-erase':
      return { clipPath: `inset(0 ${frame % 20 < 10 ? 0 : 100}% 0 0)` };
    
    case 'feather':
      return { opacity: 1 - (frame % 20) / 20, transform: `translateY(${(frame % 20) * -1}px)` };
    
    case 'slideUp':
      return { transform: `translateY(${Math.max(0, 50 - frame * 2)}px)` };
    
    case 'twist':
      return { transform: `rotate(${Math.sin(frame * 0.2) * 10}deg)` };
    
    case 'karaokePop':
      return { transform: `scale(${1 + Math.sin(frame * 0.5) * 0.1})` };
    
    case 'lineByLine':
      return { clipPath: `inset(0 0 ${Math.max(0, 100 - frame * 2)}% 0)` };
    
    case 'endColor':
      return { color: `hsl(${frame * 5 % 360}, 100%, 50%)` };
    
    case 'borderPop':
      return { boxShadow: `0 0 0 ${Math.sin(frame * 0.2) * 5}px rgba(255,255,255,0.5)` };
    
    case 'wordShrink':
      return { transform: `scale(${1 - Math.sin(frame * 0.1) * 0.1})` };
    
    case 'slightStretch':
      return { transform: `scaleX(${1 + Math.sin(frame * 0.2) * 0.05})` };
    
    case 'transparentFade':
      return { opacity: 0.5 + Math.sin(frame * 0.1) * 0.5 };
    
    case 'centerZoomIn':
      return { transform: `scale(${1 + frame * 0.01})` };
    
    case 'centerZoomOut':
      return { transform: `scale(${Math.max(0.5, 2 - frame * 0.01)})` };
    
    case 'tiltWithBorder':
      return { 
        transform: `rotate(${Math.sin(frame * 0.1) * 5}deg)`,
        boxShadow: `0 0 0 ${Math.abs(Math.sin(frame * 0.1)) * 5}px rgba(255,255,255,0.5)`
      };
    
    case 'wordFrame':
      return { 
        boxShadow: `
          ${Math.sin(frame * 0.2) * 5}px ${Math.cos(frame * 0.2) * 5}px 0 rgba(255,255,255,0.5),
          ${-Math.sin(frame * 0.2) * 5}px ${-Math.cos(frame * 0.2) * 5}px 0 rgba(255,255,255,0.5)
        `
      };
    
    case 'framePop':
      return { 
        transform: `scale(${1 + Math.sin(frame * 0.2) * 0.05})`,
        boxShadow: `0 0 0 ${Math.abs(Math.sin(frame * 0.2)) * 5}px rgba(255,255,255,0.5)`
      };
      case 'fadeIn':
        return { opacity: frame < 15 ? frame / 15 : 1 };
      case 'slideIn':
        return { transform: `translateX(${frame < 15 ? 100 - (frame * 100 / 15) : 0}px)` };
      case 'bounce':
        return { transform: `translateY(${Math.abs(Math.sin(frame * 0.2)) * 20}px)` };
      case 'zoomIn':
        return { transform: `scale(${frame < 15 ? 0.5 + (frame * 0.5 / 15) : 1})` };
      case 'rotateIn':
        return { transform: `rotate(${frame < 15 ? 360 - (frame * 360 / 15) : 0}deg)` };
      case 'flipIn':
        return { transform: `perspective(400px) rotateY(${frame < 15 ? 90 - (frame * 90 / 15) : 0}deg)` };
      case 'shakeX':
        return { transform: `translateX(${Math.sin(frame * 0.5) * 10}px)` };
      case 'shakeY':
        return { transform: `translateY(${Math.sin(frame * 0.5) * 10}px)` };
      case 'rubberBand':
        return { transform: `scale(${1 + Math.sin(frame * 0.2) * 0.3})` };
      case 'swing':
        return { transform: `rotate(${Math.sin(frame * 0.2) * 15}deg)` };
      case 'tada':
        return { transform: `scale(${1 + Math.sin(frame * 0.2) * 0.1}) rotate(${Math.sin(frame * 0.2) * 3}deg)` };
      case 'wobble':
        return { transform: `translateX(${Math.sin(frame * 0.2) * 15}px) rotate(${Math.sin(frame * 0.1) * 3}deg)` };
      case 'jello':
        return { transform: `skew(${Math.sin(frame * 0.2) * 15}deg, ${Math.sin(frame * 0.2) * 15}deg)` };
      case 'glitch':
        return { transform: `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)` };
      case 'typewriter':
        return { clipPath: `inset(0 ${100 - (frame * 5)}% 0 0)` };
      case 'neonPulse':
        return { textShadow: `0 0 ${5 + Math.sin(frame * 0.2) * 5}px #ff00de` };
      case 'holographic':
        return { transform: `perspective(1000px) rotateY(${frame * 2}deg)`, filter: `hue-rotate(${frame * 2}deg)` };
      case 'liquidFill':
        return { backgroundSize: `100% ${frame * 2}%` };
      case 'matrixRain':
        return { textShadow: `0 ${-10 + frame % 20}px 0 #00ff00` };
      case 'electricShock':
        return { transform: `scale(${1 + Math.random() * 0.1}) rotate(${Math.random() * 2 - 1}deg)` };
      case 'origami':
        return { transform: `rotateX(${frame * 2}deg) rotateY(${frame}deg)` };
      case 'smokeReveal':
        return { filter: `blur(${20 - frame}px)`, opacity: frame / 20 };
      case 'pixelate':
        return { filter: `url(#pixelate)` };
      case 'glitchSlice':
        return { clipPath: `inset(${Math.random() * 100}% 0 ${Math.random() * 100}% 0)` };
      case 'dimensionalShift':
        return { transform: `perspective(500px) rotateX(${Math.sin(frame * 0.05) * 45}deg) rotateY(${Math.cos(frame * 0.05) * 45}deg)` };
      case 'kaleidoscope':
        return { filter: `hue-rotate(${frame * 10}deg)` };
      case 'gravitationalPull':
        return { transform: `scale(${1 - frame * 0.01})` };
      case 'blackHole':
        return { transform: `scale(${1 - frame * 0.01}) rotate(${frame * 10}deg)` };
      case 'magicSpell':
        return { filter: `brightness(${1 + Math.sin(frame * 0.2) * 0.5})` };
      case 'timeMachine':
        return { opacity: 0.5 + Math.sin(frame * 0.1) * 0.5, transform: `scale(${1 + Math.sin(frame * 0.1) * 0.2})` };
      case 'quantumFluctuation':
        return { transform: `translate(${Math.sin(frame * 0.5) * 5}px, ${Math.cos(frame * 0.5) * 5}px)` };
      case 'cosmicExpansion':
        return { letterSpacing: `${frame * 0.5}px` };
      case 'neuralNetwork':
        return { backgroundPosition: `${frame * 2}% 50%` };
      case 'blurIn':
        return { filter: `blur(${20 - frame}px)` };
      case 'splitColor':
        return { textShadow: `-3px 0 0 rgba(255,0,0,${0.5 + Math.sin(frame * 0.1) * 0.5}), 3px 0 0 rgba(0,255,0,${0.5 + Math.cos(frame * 0.1) * 0.5})` };
      case 'textShadowPop':
        return { textShadow: `0 0 ${frame}px rgba(0,0,0,0.5)` };
      case 'floatUp':
        return { transform: `translateY(${-10 + Math.sin(frame * 0.1) * 10}px)` };
      case 'rotateScale':
        return { transform: `rotate(${frame * 5}deg) scale(${1 + Math.sin(frame * 0.1) * 0.2})` };
      case 'letterSpacing':
        return { letterSpacing: `${Math.sin(frame * 0.1) * 10}px` };
      case 'textStroke':
        return { WebkitTextStroke: `${1 + Math.sin(frame * 0.1)}px #000` };
      case 'rainbowText':
        return { filter: `hue-rotate(${frame * 10}deg)` };
      case 'glowPulse':
        return { textShadow: `0 0 ${5 + Math.sin(frame * 0.2) * 5}px #fff` };
      case 'wavyText':
        return { transform: `translateY(${Math.sin(frame * 0.2) * 5}px)` };
      case 'perspectiveFlip':
        return { transform: `perspective(400px) rotateY(${frame * 5}deg)` };
      case 'bounceLetters':
        return { transform: `translateY(${Math.abs(Math.sin(frame * 0.2)) * 10}px)` };
      case 'rotateLetters':
        return { transform: `rotateY(${frame * 5}deg)` };
      case 'flickerText':
        return { opacity: 0.5 + Math.random() * 0.5 };
      case 'textRise':
        return { transform: `translateY(${50 - frame}px)`, opacity: frame / 50 };
      case 'splitLines':
        return { transform: `translateY(${Math.sin(frame * 0.1) * 10}px)` };
      case 'gradientWave':
        return { backgroundPosition: `${frame * 2}% 50%` };
      case 'morphText':
        return { filter: `blur(${Math.sin(frame * 0.1) * 3}px)`, letterSpacing: `${Math.sin(frame * 0.1) * 10}px` };
      case 'glitchText':
        return { transform: `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)` };
      case 'fractalize':
        return { transform: `scale(${1 + Math.sin(frame * 0.05) * 0.2}) rotate(${frame * 2}deg)`, filter: `hue-rotate(${frame * 5}deg)` };
      case 'liquidMetal':
        return { filter: `url(#turbulence) brightness(${1 + Math.sin(frame * 0.1) * 0.2})` };
      case 'plasmaWave':
        return { textShadow: `0 0 ${5 + Math.sin(frame * 0.2) * 5}px #${Math.floor(Math.random()*16777215).toString(16)}` };
      case 'quantumTunnel':
        return { clipPath: `circle(${50 + Math.sin(frame * 0.1) * 40}% at 50% 50%)` };
      case 'chromaticAberration':
        return { textShadow: `-3px 0 0 rgba(255,0,0,${0.5 + Math.sin(frame * 0.1) * 0.5}), 3px 0 0 rgba(0,255,0,${0.5 + Math.cos(frame * 0.1) * 0.5})` };
      case 'dimensionalRift':
        return { transform: `perspective(500px) rotateY(${frame * 2}deg)`, filter: `blur(${Math.sin(frame * 0.1) * 5}px)` };
      case 'neuralPulse':
        return { backgroundSize: `${200 + Math.sin(frame * 0.1) * 50}% 100%` };
      case 'fracturedReality':
        return { clipPath: `polygon(${Math.random() * 100}% ${Math.random() * 100}%, ${Math.random() * 100}% ${Math.random() * 100}%, ${Math.random() * 100}% ${Math.random() * 100}%)` };
      case 'timeDilation':
        return { letterSpacing: `${Math.sin(frame * 0.05) * 10}px`, filter: `blur(${Math.sin(frame * 0.05) * 2}px)` };
      case 'quantumEntanglement':
        return { transform: `translateX(${Math.sin(frame * 0.1) * 20}px) scale(${1 + Math.sin(frame * 0.2) * 0.2})` };
      case 'cosmicNebula':
        return { backgroundPosition: `${frame * 2}% 50%` };
      case 'realityGlitch':
        return { transform: `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)` };
      case 'energyFlux':
        return { textShadow: `0 0 ${5 + Math.sin(frame * 0.2) * 5}px #${Math.floor(Math.random()*16777215).toString(16)}` };
      case 'gravitationalLens':
        return { transform: `scale(${1 + Math.sin(frame * 0.1) * 0.2})`, filter: `blur(${Math.sin(frame * 0.1) * 5}px)` };
      case 'particleAcceleration':
        return { letterSpacing: `${Math.sin(frame * 0.1) * 20}px`, opacity: 0.5 + Math.sin(frame * 0.1) * 0.5 };
      case 'wormholeTraversal':
        return { transform: `perspective(500px) rotateY(${frame * 2}deg) scale(${1 + Math.sin(frame * 0.1) * 0.5})` };
      case 'quantumSuperposition':
        return { opacity: 0.5 + Math.sin(frame * 0.2) * 0.5, transform: `translateY(${Math.sin(frame * 0.1) * 10}px)` };
      case 'holographicProjection':
        return { filter: `brightness(${1 + Math.sin(frame * 0.1) * 0.2}) contrast(${1 + Math.sin(frame * 0.1) * 0.5}) saturate(${1 + Math.sin(frame * 0.1) * 0.5})`, transform: `scale(${1 + Math.sin(frame * 0.1) * 0.05})` };
      case 'tesseractUnfolding':
        return { transform: `rotateX(${frame * 2}deg) rotateY(${frame * 2}deg)` };
      case 'singularityCollapse':
        return { transform: `scale(${1 - frame * 0.01})`, filter: `brightness(${1 - frame * 0.01})` };
        case 'flicker':
      return { opacity: 0.5 + Math.random() * 0.5 };
    case 'retroBW':
      return { filter: `grayscale(100%) contrast(120%)` };
    case 'vhs':
      return { 
        transform: `translateX(${Math.sin(frame * 0.5) * 2}px)`,
        textShadow: `${Math.sin(frame * 0.5) * 2}px 0 rgba(255,0,0,0.5), ${-Math.sin(frame * 0.5) * 2}px 0 rgba(0,255,255,0.5)`
      };
    case 'jump':
      return { transform: `translateY(${Math.abs(Math.sin(frame * 0.2)) * -20}px)` };
    case 'wave':
      return { transform: `translateY(${Math.sin(frame * 0.2) * 10}px)` };
    case 'swing':
      return { transform: `rotate(${Math.sin(frame * 0.2) * 10}deg)` };
    case 'flash':
      return { opacity: Math.sin(frame * 0.5) > 0 ? 1 : 0 };
    case 'superWave':
      return { 
        transform: `translateY(${Math.sin(frame * 0.2) * 10}px) rotate(${Math.sin(frame * 0.1) * 5}deg)`,
        opacity: 0.5 + Math.sin(frame * 0.1) * 0.5
      };
    case 'enlarge':
      return { transform: `scale(${1 + Math.sin(frame * 0.1) * 0.2})` };
    case 'wobbleProjector':
      return { 
        transform: `translateX(${Math.sin(frame * 0.3) * 5}px) translateY(${Math.cos(frame * 0.2) * 5}px) rotate(${Math.sin(frame * 0.1) * 2}deg)`,
        opacity: 0.8 + Math.sin(frame * 0.2) * 0.2
      };
 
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