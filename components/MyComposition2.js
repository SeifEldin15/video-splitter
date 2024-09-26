import React from 'react';
import { AbsoluteFill, Video, useVideoConfig, useCurrentFrame, interpolate } from 'remotion';

export const MyComposition2 = ({ videoData = { videos: [] }, subtitles = [], subtitleStyle, speed = 1 }) => {
  const { width, height, fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const adjustedFrame = frame * speed  ; // Apply speed multiplier
  console.log(`Frame: ${adjustedFrame}, FPS: ${fps}`);
  const timeInSeconds = adjustedFrame / 30; // Adjusted for speed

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
      return { clipPath: `inset(0 ${adjustedFrame % 20 < 10 ? 0 : 100}% 0 0)` };
    
    case 'feather':
      return { opacity: 1 - (adjustedFrame % 20) / 20, transform: `translateY(${(adjustedFrame % 20) * -1}px)` };
    
    case 'slideUp':
      return { transform: `translateY(${Math.max(0, 50 - adjustedFrame * 2)}px)` };
    
    case 'twist':
      return { transform: `rotate(${Math.sin(adjustedFrame * 0.2) * 10}deg)` };
    
    case 'karaokePop':
      return { transform: `scale(${1 + Math.sin(adjustedFrame * 0.5) * 0.1})` };
    
    case 'lineByLine':
      return { clipPath: `inset(0 0 ${Math.max(0, 100 - adjustedFrame * 2)}% 0)` };
    
    case 'endColor':
      return { color: `hsl(${adjustedFrame * 5 % 360}, 100%, 50%)` };
    
    case 'borderPop':
      return { boxShadow: `0 0 0 ${Math.sin(adjustedFrame * 0.2) * 5}px rgba(255,255,255,0.5)` };
    
    case 'wordShrink':
      return { transform: `scale(${1 - Math.sin(adjustedFrame * 0.1) * 0.1})` };
    
    case 'slightStretch':
      return { transform: `scaleX(${1 + Math.sin(adjustedFrame * 0.2) * 0.05})` };
    
    case 'transparentFade':
      return { opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5 };
    
      case 'blurToLeft':
        return {
          opacity: interpolate(adjustedFrame % 60, [0, 60], [1, 0]),
          transform: `translateX(${interpolate(adjustedFrame % 60, [0, 60], [0, -90])}px)`,
          filter: `blur(${interpolate(adjustedFrame % 60, [0, 60], [0, 5])}px)`,
        };
      
      
      case 'beat':
        return {
          transform: `scale(${adjustedFrame % 30 < 15 ? 1 : 1.1})`,
        };
      
      case 'boing':
        return {
          transform: `translateY(${adjustedFrame % 60 < 30 ? -30 : 0}px)`,
        };
      
        case 'bounceOutLeft':
          return {
            transform: `translateX(${interpolate(adjustedFrame % 60, [0, 60], [-20, -200])}px)`,
            opacity: interpolate(adjustedFrame % 60, [0, 60], [1, 0]),
          };
        
          case 'bounceOutRight':
            return {
              transform: `translateX(${interpolate(adjustedFrame % 60, [0, 60], [20, 200])}px)`,
              opacity: interpolate(adjustedFrame % 60, [0, 60], [1, 0]),
            };
          
      
      case 'clockWipe':
        const percent = interpolate(adjustedFrame % 60, [0, 60], [0, 100]);
        return {
          clipPath: `polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)`,
          // Note: Remotion doesn't support clip-path animation directly. You might need to use CSS classes.
        };
      
      case 'converge':
        const translateX = interpolate(adjustedFrame % 60, [0, 30, 60], [-50, 0, 50]);
        const opacityConverge = interpolate(adjustedFrame % 60, [0, 30, 60], [0, 1, 0]);
        return {
          transform: `translateX(${translateX}px)`,
          opacity: opacityConverge,
        };
        return { animation: 'jump 0.3s ease infinite' };

        case 'pageTurn':
          return { animation: 'page-turn 1s forwards infinite', transformOrigin: 'left' };
    
        case 'pixelBounce':
          return { 
            animation: 'pixel-bounce 0.5s infinite',
            filter: 'blur(1px)',
            textShadow: `
              0 0 1px rgba(0, 0, 0, 0.5),
              0 0 2px rgba(0, 0, 0, 0.5),
              0 0 3px rgba(0, 0, 0, 0.5)
            `,
          };
    
        case 'press':
          return { animation: 'press 0.3s infinite' };
    
        case 'rotationVerbatim':
          return { 
            display: 'inline-block',
            animation: 'rotationVerbatim 1.5s ease-in-out forwards infinite',
          };
    
        case 'scream':
          return { 
            display: 'inline-block',
            animation: 'scream 1.2s ease-in-out infinite',
          };
    
        case 'scroll':
          return { 
            overflow: 'hidden',
            animation: 'scroll 3s linear infinite',
          };
    
        case 'sunset':
          return { 
            display: 'inline-block',
            animation: 'sunset 1s ease-out forwards infinite',
          };
    
        case 'topArch':
          return { 
            display: 'inline-block',
            animation: 'topArch 1.5s ease-in-out infinite',
          };
    
        case 'tremble':
          return { animation: 'tremble 0.2s infinite' };
    
        case 'waveout':
          return { 
            display: 'inline-block',
            animation: 'waveout 0.8s ease-out forwards infinite',
          };
    
        case 'wipeDown':
          return { 
            display: 'inline-block',
            animation: 'wipeDown 0.8s ease-out forwards infinite',
          };
    
        case 'wipeLeft':
          return { 
            display: 'inline-block',
            animation: 'wipeLeft 0.8s ease-out forwards infinite',
          };
    
        case 'wipeRight':
          return { 
            display: 'inline-block',
            animation: 'wipeRight 0.8s ease-out forwards infinite',
          };
    
        case 'wipeTop':
          return { 
            display: 'inline-block',
            animation: 'wipeTop 0.8s ease-out forwards infinite',
          };
    
        case 'wiper':
          return { 
            position: 'absolute',
            animation: 'wiper 1s linear infinite',
          };
    
      case 'dilute':
        return {
          opacity: interpolate(adjustedFrame % 90, [0, 90], [1, 0.3]),
        };
        case 'disbandLeft':
          return {
            transform: `translateX(${interpolate(adjustedFrame % 60, [0, 60], [0, -200])}px)`,
            opacity: interpolate(adjustedFrame % 60, [0, 60], [1, 0]),
          };
        
      case 'dissolve':
        return {
          opacity: interpolate(adjustedFrame % 60, [0, 60], [1, 0]),
        };
        case 'easeOutRight':
          return {
            transform: `translateX(${interpolate(adjustedFrame % 60, [0, 60], [0, 200])}px)`,
            opacity: interpolate(adjustedFrame % 60, [0, 60], [1, 0]),
          };
      
      case 'elasticTelescope':
        const scaleX = adjustedFrame % 60 < 30
          ? interpolate(adjustedFrame % 60, [0, 30], [0.5, 1.5])
          : interpolate(adjustedFrame % 60, [30, 60], [1.5, 1]);
        return {
          transform: `scaleX(${scaleX})`,
        };
      
      case 'energeticBounce':
        const scale = adjustedFrame % 100 < 50 ? 1 : 1.1;
        const translateY = adjustedFrame % 100 < 50 ? 0 : -10;
        return {
          transform: `translateY(${translateY}px) scale(${scale})`,
        };
      
      case 'flare':
        const opacityFlare = adjustedFrame % 30 < 15 ? 0.5 : 1;
        return {
          opacity: opacityFlare,
        };
      
      case 'flipDown':
        const rotateX = interpolate(adjustedFrame % 48, [0, 48], [-90, 0]);
        const opacityFlip = interpolate(adjustedFrame % 48, [0, 48], [0, 1]);
        return {
          transform: `rotateX(${rotateX}deg)`,
          opacity: opacityFlip,
          transformOrigin: 'top',
        };
      
      case 'flipVerbatim':
        const rotateY = interpolate(adjustedFrame % 60, [0, 60], [-180, 0]);
        const opacityFlipVerbatim = interpolate(adjustedFrame % 60, [0, 60], [0, 1]);
        return {
          transform: `rotateY(${rotateY}deg)`,
          opacity: opacityFlipVerbatim,
          transformOrigin: 'center',
        };
      
      case 'flutter':
        const translateYFlutter = adjustedFrame % 30 < 15 ? -10 : 0;
        return {
          transform: `translateY(${translateYFlutter}px)`,
        };
      
      case 'flyout':
        const translateYFlyout = interpolate(adjustedFrame % 72, [0, 72], [0, -100]);
        const opacityFlyout = interpolate(adjustedFrame % 72, [0, 72], [1, 0]);
        return {
          transform: `translateY(${translateYFlyout}px)`,
          opacity: opacityFlyout,
        };
      
      case 'fold':
        const scaleY = interpolate(adjustedFrame % 48, [0, 48], [0, 1]);
        const opacityFold = interpolate(adjustedFrame % 48, [0, 48], [0, 1]);
        return {
          transform: `scaleY(${scaleY})`,
          opacity: opacityFold,
          transformOrigin: 'top',
        };
      
      case 'gush':
        const scaleGush = 0.5 + 0.5 * Math.sin(adjustedFrame * 0.14);
        return {
          transform: `scale(${scaleGush})`,
        };
      
      case 'gushing':
        const scaleGushing = interpolate(adjustedFrame % 130, [0, 65, 130], [0.8, 1.2, 1]);
        const translateYGushing = interpolate(adjustedFrame % 130, [0, 65, 130], [20, -10, 0]);
        const opacityGushing = interpolate(adjustedFrame % 130, [0, 65, 130], [0, 1, 1]);
        return {
          transform: `scale(${scaleGushing}) translateY(${translateYGushing}px)`,
          opacity: opacityGushing,
        };
      
      case 'horizontalClose':
        const scaleXClose = interpolate(adjustedFrame % 80, [0, 80], [1, 0]);
        return {
          transform: `scaleX(${scaleXClose})`,
          transformOrigin: 'center',
        };
      
     
    case 'centerZoomIn':
      return { transform: `scale(${0.1 + adjustedFrame * 0.03})` };
    
    case 'centerZoomOut':
      return { transform: `scale(${Math.max(0.5, 2 - adjustedFrame * 0.11)})` };
    
    case 'tiltWithBorder':
      return { 
        transform: `rotate(${Math.sin(adjustedFrame * 0.1) * 5}deg)`,
        boxShadow: `0 0 0 ${Math.abs(Math.sin(adjustedFrame * 0.1)) * 5}px rgba(255,255,255,0.5)`
      };
    
    case 'wordFrame':
      return { 
        boxShadow: `
          ${Math.sin(adjustedFrame * 0.2) * 5}px ${Math.cos(adjustedFrame * 0.2) * 5}px 0 rgba(255,255,255,0.5),
          ${-Math.sin(adjustedFrame * 0.2) * 5}px ${-Math.cos(adjustedFrame * 0.2) * 5}px 0 rgba(255,255,255,0.5)
        `
      };
    
    case 'framePop':
      return { 
        transform: `scale(${1 + Math.sin(adjustedFrame * 0.2) * 0.05})`,
        boxShadow: `0 0 0 ${Math.abs(Math.sin(adjustedFrame * 0.2)) * 5}px rgba(255,255,255,0.5)`
      };
      case 'fadeIn':
        return { opacity: adjustedFrame < 15 ? adjustedFrame / 15 : 1 };
      case 'slideIn':
        return { transform: `translateX(${adjustedFrame < 15 ? 100 - (adjustedFrame * 100 / 15) : 0}px)` };
      case 'bounce':
        return { transform: `translateY(${Math.abs(Math.sin(adjustedFrame * 0.2)) * 20}px)` };
      case 'zoomIn':
        return { transform: `scale(${adjustedFrame < 15 ? 0.5 + (adjustedFrame * 0.5 / 15) : 1})` };
      case 'rotateIn':
        return { transform: `rotate(${adjustedFrame < 15 ? 360 - (adjustedFrame * 360 / 15) : 0}deg)` };
      case 'flipIn':
        return { transform: `perspective(400px) rotateY(${adjustedFrame < 15 ? 90 - (adjustedFrame * 90 / 15) : 0}deg)` };
      case 'shakeX':
        return { transform: `translateX(${Math.sin(adjustedFrame * 0.5) * 10}px)` };
      case 'shakeY':
        return { transform: `translateY(${Math.sin(adjustedFrame * 0.5) * 10}px)` };
      case 'rubberBand':
        return { transform: `scale(${1 + Math.sin(adjustedFrame * 0.2) * 0.3})` };
      case 'swing':
        return { transform: `rotate(${Math.sin(adjustedFrame * 0.2) * 15}deg)` };
      case 'tada':
        return { transform: `scale(${1 + Math.sin(adjustedFrame * 0.2) * 0.1}) rotate(${Math.sin(adjustedFrame * 0.2) * 3}deg)` };
      case 'wobble':
        return { transform: `translateX(${Math.sin(adjustedFrame * 1) * 15}px) rotate(${Math.sin(adjustedFrame * 0.1) * 3}deg)` };
      case 'jello':
        return { transform: `skew(${Math.sin(adjustedFrame * 0.2) * 15}deg, ${Math.sin(adjustedFrame * 0.2) * 15}deg)` };
      case 'glitch':
        return { transform: `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)` };
      case 'typewriter':
        return { clipPath: `inset(0 ${100 - (adjustedFrame * 5)}% 0 0)` };
      case 'neonPulse':
        return { textShadow: `0 0 ${5 + Math.sin(adjustedFrame * 0.2) * 5}px #ff00de` };
      case 'holographic':
        return { transform: `perspective(1000px) rotateY(${adjustedFrame * 2}deg)`, filter: `hue-rotate(${adjustedFrame * 2}deg)` };
      case 'liquidFill':
        return { backgroundSize: `100% ${adjustedFrame * 2}%` };
      case 'matrixRain':
        return { textShadow: `0 ${-10 + adjustedFrame % 20}px 0 #00ff00` };
      case 'electricShock':
        return { transform: `scale(${1 + Math.random() * 0.1}) rotate(${Math.random() * 2 - 1}deg)` };
      case 'origami':
        return { transform: `rotateX(${adjustedFrame * 2}deg) rotateY(${adjustedFrame}deg)` };
      case 'smokeReveal':
        return { filter: `blur(${20 - adjustedFrame}px)`, opacity: adjustedFrame / 20 };
      case 'pixelate':
        return { filter: `url(#pixelate)` };
      case 'glitchSlice':
        return { clipPath: `inset(${Math.random() * 100}% 0 ${Math.random() * 100}% 0)` };
      case 'dimensionalShift':
        return { transform: `perspective(500px) rotateX(${Math.sin(adjustedFrame * 0.05) * 45}deg) rotateY(${Math.cos(adjustedFrame * 0.05) * 45}deg)` };
      case 'kaleidoscope':
        return { filter: `hue-rotate(${adjustedFrame * 10}deg)` };
      case 'gravitationalPull':
        return { transform: `scale(${1 - adjustedFrame * 0.01})` };
      case 'blackHole':
        return { transform: `scale(${1 - adjustedFrame * 0.01}) rotate(${adjustedFrame * 10}deg)` };
      case 'magicSpell':
        return { filter: `brightness(${1 + Math.sin(adjustedFrame * 0.2) * 0.5})` };
      case 'timeMachine':
        return { opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5, transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})` };
      case 'quantumFluctuation':
        return { transform: `translate(${Math.sin(adjustedFrame * 0.5) * 5}px, ${Math.cos(adjustedFrame * 0.5) * 5}px)` };
      case 'cosmicExpansion':
        return { letterSpacing: `${adjustedFrame * 0.5}px` };
      case 'neuralNetwork':
        return { backgroundPosition: `${adjustedFrame * 2}% 50%` };
      case 'blurIn':
        return { filter: `blur(${20 - adjustedFrame}px)` };
      case 'splitColor':
        return { textShadow: `-3px 0 0 rgba(255,0,0,${0.5 + Math.sin(adjustedFrame * 0.1) * 0.5}), 3px 0 0 rgba(0,255,0,${0.5 + Math.cos(adjustedFrame * 0.1) * 0.5})` };
      case 'textShadowPop':
        return { textShadow: `0 0 ${adjustedFrame}px rgba(0,0,0,0.5)` };
      case 'floatUp':
        return { transform: `translateY(${-10 + Math.sin(adjustedFrame * 0.1) * 10}px)` };
      case 'rotateScale':
        return { transform: `rotate(${adjustedFrame * 5}deg) scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})` };
      case 'letterSpacing':
        return { letterSpacing: `${Math.sin(adjustedFrame * 0.1) * 10}px` };
      case 'textStroke':
        return { WebkitTextStroke: `${1 + Math.sin(adjustedFrame * 0.1)}px #000` };
      case 'rainbowText':
        return { filter: `hue-rotate(${adjustedFrame * 10}deg)` };
      case 'glowPulse':
        return { textShadow: `0 0 ${5 + Math.sin(adjustedFrame * 0.2) * 5}px #fff` };
      case 'wavyText':
        return { transform: `translateY(${Math.sin(adjustedFrame * 0.2) * 5}px)` };
      case 'perspectiveFlip':
        return { transform: `perspective(400px) rotateY(${adjustedFrame * 5}deg)` };
      case 'bounceLetters':
        return { transform: `translateY(${Math.abs(Math.sin(adjustedFrame * 0.2)) * 10}px)` };
      case 'rotateLetters':
        return { transform: `rotateY(${adjustedFrame * 5}deg)` };
      case 'flickerText':
        return { opacity: 0.5 + Math.random() * 0.5 };
      case 'textRise':
        return { transform: `translateY(${50 - adjustedFrame}px)`, opacity: adjustedFrame / 50 };
      case 'splitLines':
        return { transform: `translateY(${Math.sin(adjustedFrame * 0.1) * 10}px)` };
      case 'gradientWave':
        return { backgroundPosition: `${adjustedFrame * 2}% 50%` };
      case 'morphText':
        return { filter: `blur(${Math.sin(adjustedFrame * 0.1) * 3}px)`, letterSpacing: `${Math.sin(adjustedFrame * 0.1) * 10}px` };
      case 'glitchText':
        return { transform: `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)` };
      case 'fractalize':
        return { transform: `scale(${1 + Math.sin(adjustedFrame * 0.05) * 0.2}) rotate(${adjustedFrame * 2}deg)`, filter: `hue-rotate(${adjustedFrame * 5}deg)` };
      case 'liquidMetal':
        return { filter: `url(#turbulence) brightness(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})` };
        case 'plasmaWave':
          return { 
            textShadow: `0 0 ${5 + Math.sin(adjustedFrame * 0.2) * 5}px hsl(${adjustedFrame * 5 % 360}, 100%, 50%)`
          };
    
      case 'quantumTunnel':
        return { clipPath: `circle(${50 + Math.sin(adjustedFrame * 0.1) * 40}% at 50% 50%)` };
        case 'chromaticAberration':
          return { 
            position: 'relative',
            color: 'white',
            textShadow: 'none',
          };
    
      case 'dimensionalRift':
        return { transform: `perspective(500px) rotateY(${adjustedFrame * 2}deg)`, filter: `blur(${Math.sin(adjustedFrame * 0.1) * 5}px)` };
        case 'neuralPulse':
          return { 
            opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5,
            transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.1})`
          };
      case 'fracturedReality':
        return { clipPath: `polygon(${Math.random() * 100}% ${Math.random() * 100}%, ${Math.random() * 100}% ${Math.random() * 100}%, ${Math.random() * 100}% ${Math.random() * 100}%)` };
      case 'timeDilation':
        return { letterSpacing: `${Math.sin(adjustedFrame * 0.05) * 10}px`, filter: `blur(${Math.sin(adjustedFrame * 0.05) * 2}px)` };
      case 'quantumEntanglement':
        return { transform: `translateX(${Math.sin(adjustedFrame * 0.1) * 20}px) scale(${1 + Math.sin(adjustedFrame * 0.2) * 0.2})` };
        case 'cosmicNebula':
          return { 
            background: `linear-gradient(${adjustedFrame * 2}deg, #ff00ff, #00ffff)`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          };
      case 'realityGlitch':
        return { transform: `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)` };
        case 'energyFlux':
          const hexColor = Math.floor((adjustedFrame * 10) % 16777215).toString(16).padStart(6, '0');
          return { 
            textShadow: `0 0 ${5 + Math.sin(adjustedFrame * 0.2) * 5}px #${hexColor}`
          };
      case 'gravitationalLens':
        return { transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})`, filter: `blur(${Math.sin(adjustedFrame * 0.1) * 5}px)` };
      case 'particleAcceleration':
        return { letterSpacing: `${Math.sin(adjustedFrame * 0.1) * 20}px`, opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5 };
      case 'wormholeTraversal':
        return { transform: `perspective(500px) rotateY(${adjustedFrame * 2}deg) scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.5})` };
      case 'quantumSuperposition':
        return { opacity: 0.5 + Math.sin(adjustedFrame * 0.2) * 0.5, transform: `translateY(${Math.sin(adjustedFrame * 0.1) * 10}px)` };
      case 'holographicProjection':
        return { filter: `brightness(${1 + Math.sin(adjustedFrame * 0.1) * 0.2}) contrast(${1 + Math.sin(adjustedFrame * 0.1) * 0.5}) saturate(${1 + Math.sin(adjustedFrame * 0.1) * 0.5})`, transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.05})` };
      case 'tesseractUnfolding':
        return { transform: `rotateX(${adjustedFrame * 2}deg) rotateY(${adjustedFrame * 2}deg)` };
      case 'singularityCollapse':
        return { transform: `scale(${1 - adjustedFrame * 0.01})`, filter: `brightness(${1 - adjustedFrame * 0.01})` };
        case 'flicker':
      return { opacity: 0.5 + Math.random() * 0.5 };
    case 'retroBW':
      return { filter: `grayscale(100%) contrast(120%)` };
    case 'vhs':
      return { 
        transform: `translateX(${Math.sin(adjustedFrame * 0.5) * 2}px)`,
        textShadow: `${Math.sin(adjustedFrame * 0.5) * 2}px 0 rgba(255,0,0,0.5), ${-Math.sin(adjustedFrame * 0.5) * 2}px 0 rgba(0,255,255,0.5)`
      };
    case 'jump':
      return { transform: `translateY(${Math.abs(Math.sin(adjustedFrame * 0.5)) * -20}px)` };
    case 'wave':
      return { transform: `translateY(${Math.sin(adjustedFrame * 0.2) * 10}px)` };
    case 'swing':
      return { transform: `rotate(${Math.sin(adjustedFrame * 0.2) * 10}deg)` };
    case 'flash':
      return { opacity: Math.sin(adjustedFrame * 0.5) > 0 ? 1 : 0.5 };
    case 'superWave':
      return { 
        transform: `translateY(${Math.sin(adjustedFrame * 0.2) * 10}px) rotate(${Math.sin(adjustedFrame * 0.1) * 5}deg)`,
        opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5
      };
    case 'enlarge':
      return { transform: `scale(${1 + Math.sin(adjustedFrame * 0.5) * 0.2})` };
    case 'wobbleProjector':
      return { 
        opacity: 0.8 + Math.sin(adjustedFrame * 0.2) * 0.2,
        transform: `translateX(${Math.sin(adjustedFrame * 0.3) * 15}px) translateY(${Math.cos(adjustedFrame * 0.3) * 15}px) rotate(${Math.sin(adjustedFrame * 1) * 2}deg)`,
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
              color: subtitleStyle.color || 'white',
              fontSize: `${subtitleStyle.fontSize}px` || '24px',
              fontFamily: subtitleStyle.fontFamily || 'Arial, sans-serif',
              textShadow: subtitleStyle.textShadow || 'none',
              transform: subtitleStyle.randomRotation ? `rotate(${Math.sin(adjustedFrame * 0.1) * 5}deg)` : 'none',
              transition: 'all 0.3s ease-in-out',
              ...(subtitleStyle.textOutline === 'outline' ? {
                WebkitTextStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
                textStroke: `${subtitleStyle.textOutlineWidth}px ${subtitleStyle.textOutlineColor}`,
              } : {}),
            }}
          >
            {currentSubtitle.text}
            {subtitleStyle.animation === 'chromaticAberration' && (
              <>
                <span style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  color: 'rgba(255,0,0,0.5)',
                  textShadow: 'none',
                  transform: `translate(-2px, 0px)`,
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}>
                  {currentSubtitle.text}
                </span>
                <span style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  color: 'rgba(0,0,255,0.5)',
                  textShadow: 'none',
                  transform: `translate(2px, 0px)`,
                  pointerEvents: 'none',
                  userSelect: 'none',
                }}>
                  {currentSubtitle.text}
                </span>
              </>
            )}
          </p>
        </div>
      )}
    </AbsoluteFill>
  );
};