import React from 'react';
import { useVideoConfig, useCurrentFrame, interpolate } from 'remotion';

export const AnimationStyleWrapper = ({
  children,
  animation,
  subtitleStyle,
  speed = 1,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const adjustedFrame = frame * speed;

  const getCyclicValue = (frame, duration) => (frame % duration) / duration;

  const getAnimationStyle = () => {
    switch (subtitleStyle.animation) {
      case 'hormoziViral':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
      case 'HormoziViralText2':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
      case 'HormoziViralText3':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
      case 'Quickfox3':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
      case 'Girlboss':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
        case 'GreenToRedPair':
          return {
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          };
      case 'quickfox':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
      case 'quickfox2':
        return {
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        };
      case 'quickErase':
        return { animation: 'quickErase 0.5s ease forwards infinite' };
      case 'slideRight':
        const slideRightX = interpolate(adjustedFrame % 30, [0, 30], [-20, 0]);
        const slideRightOpacity = interpolate(
          adjustedFrame % 30,
          [0, 30],
          [0, 1]
        );
        return {
          transform: `translateX(${slideRightX}px)`,
          opacity: slideRightOpacity,
        };
      case 'slideLeft':
        const slideLeftX = interpolate(adjustedFrame % 30, [0, 30], [20, 0]);
        const slideLeftOpacity = interpolate(
          adjustedFrame % 30,
          [0, 30],
          [0, 1]
        );
        return {
          transform: `translateX(${slideLeftX}px)`,
          opacity: slideLeftOpacity,
        };
      case 'slideDown':
        const slideDownY = interpolate(adjustedFrame % 30, [0, 30], [-20, 0]);
        const slideDownOpacity = interpolate(
          adjustedFrame % 30,
          [0, 30],
          [0, 1]
        );
        return {
          transform: `translateY(${slideDownY}px)`,
          opacity: slideDownOpacity,
        };
      case 'pop':
        return { animation: 'pop 0.5s ease-out infinite' };

      case 'blowAway':
        const blowAwayTranslateX = interpolate(
          adjustedFrame % 60,
          [0, 60],
          [0, 200]
        );
        const rotate = interpolate(adjustedFrame % 60, [0, 60], [0, 15]);
        const opacity = interpolate(adjustedFrame % 60, [0, 60], [1, 0]);
        return {
          transform: `translateX(${blowAwayTranslateX}px) rotate(${rotate}deg)`,
          opacity,
        };

      case 'pulse':
        return {
          opacity: 0.8 + Math.sin(adjustedFrame * 0.2) * 0.2,
        };
      case 'flip':
        return { animation: 'flip 2s infinite' };

      case 'shake':
        return { animation: 'shake 0.5s infinite' };

      case 'feather':
        return {
          opacity: 1 - (adjustedFrame % 20) / 20,
          transform: `translateY(${(adjustedFrame % 20) * -1}px)`,
        };

      // case 'slideUp':
      //   return { transform: `translateY(${Math.max(0, 50 - adjustedFrame * 2)}px)` };
      case 'pixelate':
        const pixelSize = interpolate(
          getCyclicValue(frame, 30),
          [0, 0.5, 1],
          [1, 10, 1]
        );
        return {
          filter: `url(#pixelate-${Math.round(pixelSize)})`,
        };

      case 'liquidFill':
        const liquidFillprogress = interpolate(
          adjustedFrame,
          [0, 60, 120],
          [0, 100, 100],
          {
            extrapolateRight: 'clamp',
          }
        );
        return {
          color: 'transparent',
          background: `linear-gradient(90deg, #ff00de, #00ffff)`,
          backgroundSize: `${liquidFillprogress}% 100%`,
          backgroundRepeat: 'no-repeat',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
        };

      case 'textShadowPop':
        const shadowSize = interpolate(
          getCyclicValue(frame, 30),
          [0, 0.5, 1],
          [0, 10, 0]
        );
        return {
          textShadow: `0 0 ${shadowSize}px rgba(0,0,0,0.5)`,
        };

      case 'energyFlux':
        const hue = interpolate(getCyclicValue(frame, 360), [0, 1], [0, 360]);
        const glowSize = interpolate(
          getCyclicValue(frame, 30),
          [0, 0.5, 1],
          [0, 10, 0]
        );
        const color = `hsl(${hue}, 100%, 50%)`;
        return {
          color,
          textShadow: `0 0 ${glowSize}px ${color}`,
        };

      case 'splitColor':
        const splitProgress = interpolate(
          getCyclicValue(frame, 45),
          [0, 0.5, 1],
          [0, 1, 0],
          {
            extrapolateRight: 'clamp',
          }
        );
        return {
          textShadow: `
          ${-3 * splitProgress}px 0 0 rgba(255, 0, 0, ${splitProgress}),
          ${3 * splitProgress}px 0 0 rgba(0, 255, 0, ${splitProgress})
        `,
        };

      case 'textStroke':
        const strokeWidth = interpolate(
          getCyclicValue(frame, 30),
          [0, 0.5, 1],
          [0, 6, 0]
        );
        return {
          WebkitTextStroke: `${strokeWidth}px #000`,
          textStroke: `${strokeWidth}px #000`,
        };

      case 'matrixRain':
        const rainOffset = interpolate(
          getCyclicValue(frame, 20),
          [0, 1],
          [-10, 10]
        );
        return {
          textShadow: `0 ${rainOffset}px 0 #00ff00`,
          color: '#00ff00',
        };

      case 'twist':
        return {
          transform: `rotate(${Math.sin(adjustedFrame * 0.2) * 10}deg)`,
        };

      case 'karaokePop':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.5) * 0.1})`,
        };

      case 'lineByLine':
        return {
          clipPath: `inset(0 0 ${Math.max(0, 100 - adjustedFrame * 2)}% 0)`,
        };

      case 'endColor':
        return { color: `hsl(${(adjustedFrame * 5) % 360}, 100%, 50%)` };

      case 'borderPop':
        return {
          boxShadow: `0 0 0 ${Math.sin(adjustedFrame * 0.2) * 5}px rgba(255,255,255,0.5)`,
        };

      case 'wordShrink':
        return {
          transform: `scale(${1 - Math.sin(adjustedFrame * 0.1) * 0.1})`,
        };

      case 'slightStretch':
        return {
          transform: `scaleX(${1 + Math.sin(adjustedFrame * 0.2) * 0.05})`,
        };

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

      case 'pageTurn':
        const progress = interpolate(adjustedFrame % 60, [0, 60], [0, 1], {
          extrapolateRight: 'clamp',
        });
        const rotation = interpolate(progress, [0, 1], [0, -90]);
        const translateZ = interpolate(progress, [0, 1], [0, 50]);
        const pageTurnopacity = interpolate(progress, [0, 0.5, 1], [1, 0.5, 1]);

        return {
          transform: `
      perspective(1200px)
      rotateY(${rotation}deg)
      translateZ(${translateZ}px)
    `,
          pageTurnopacity,
          transformOrigin: 'left center',
        };

      case 'scroll':
        return {
          overflow: 'hidden',
          animation: 'scroll 3s linear infinite',
        };

        // case 'converge':
        //   const convergeTranslateX = interpolate(adjustedFrame % 60, [0, 30, 60], [-50, 0, 50]);
        //   const opacityConverge = interpolate(adjustedFrame % 60, [0, 30, 60], [0, 1, 0]);
        //   return {
        //     transform: `translateX(${convergeTranslateX}px)`,
        //     opacity: opacityConverge,
        //   };
        return { animation: 'jump 0.3s ease infinite' };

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
        const scaleX =
          adjustedFrame % 60 < 30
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
        const flipVerbatimRotateY = interpolate(
          adjustedFrame % 60,
          [0, 60],
          [-180, 0]
        );
        const opacityFlipVerbatim = interpolate(
          adjustedFrame % 60,
          [0, 60],
          [0, 1]
        );
        return {
          transform: `rotateY(${flipVerbatimRotateY}deg)`,
          opacity: opacityFlipVerbatim,
          transformOrigin: 'center',
        };

      case 'flutter':
        const translateYFlutter = adjustedFrame % 30 < 15 ? -10 : 0;
        return {
          transform: `translateY(${translateYFlutter}px)`,
        };

      case 'flyout':
        const translateYFlyout = interpolate(
          adjustedFrame % 72,
          [0, 72],
          [0, -100]
        );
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
        const scaleGush = 1.5 + 0.5 * Math.sin(adjustedFrame * 0.14);
        return {
          transform: `scale(${scaleGush})`,
        };

      case 'gushing':
        const scaleGushing = interpolate(
          adjustedFrame % 130,
          [0, 65, 130],
          [0.8, 1.2, 1]
        );
        const translateYGushing = interpolate(
          adjustedFrame % 130,
          [0, 65, 130],
          [20, -10, 0]
        );
        const opacityGushing = interpolate(
          adjustedFrame % 130,
          [0, 65, 130],
          [0, 1, 1]
        );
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
        return {
          transform: `scale(${Math.max(0.5, 2 - adjustedFrame * 0.11)})`,
        };

      case 'tiltWithBorder':
        return {
          transform: `rotate(${Math.sin(adjustedFrame * 0.1) * 5}deg)`,
          boxShadow: `0 0 0 ${Math.abs(Math.sin(adjustedFrame * 0.1)) * 5}px rgba(255,255,255,0.5)`,
        };

      case 'wordFrame':
        return {
          boxShadow: `
          ${Math.sin(adjustedFrame * 0.2) * 5}px ${Math.cos(adjustedFrame * 0.2) * 5}px 0 rgba(255,255,255,0.5),
          ${-Math.sin(adjustedFrame * 0.2) * 5}px ${-Math.cos(adjustedFrame * 0.2) * 5}px 0 rgba(255,255,255,0.5)
        `,
        };

      case 'framePop':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.2) * 0.05})`,
          boxShadow: `0 0 0 ${Math.abs(Math.sin(adjustedFrame * 0.2)) * 5}px rgba(255,255,255,0.5)`,
        };
      case 'fadeIn':
        return { opacity: adjustedFrame < 15 ? adjustedFrame / 15 : 1 };
      case 'slideIn':
        return {
          transform: `translateX(${adjustedFrame < 15 ? 100 - (adjustedFrame * 100) / 15 : 0}px)`,
        };
      case 'bounce':
        return {
          transform: `translateY(${Math.abs(Math.sin(adjustedFrame * 0.2)) * 20}px)`,
        };
      case 'zoomIn':
        return {
          transform: `scale(${adjustedFrame < 15 ? 0.5 + (adjustedFrame * 0.5) / 15 : 1})`,
        };
      case 'rotateIn':
        return {
          transform: `rotate(${adjustedFrame < 15 ? 360 - (adjustedFrame * 360) / 15 : 0}deg)`,
        };
      case 'flipIn':
        return {
          transform: `perspective(400px) rotateY(${adjustedFrame < 15 ? 90 - (adjustedFrame * 90) / 15 : 0}deg)`,
        };
      case 'shakeX':
        return {
          transform: `translateX(${Math.sin(adjustedFrame * 0.5) * 10}px)`,
        };
      case 'shakeY':
        return {
          transform: `translateY(${Math.sin(adjustedFrame * 0.5) * 10}px)`,
        };
      case 'rubberBand':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.3) * 0.3})`,
        };
      // case 'swing':
      //   return { transform: `rotate(${Math.sin(adjustedFrame * 0.2) * 15}deg)` };
      case 'tada':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.8) * 0.1}) rotate(${Math.sin(adjustedFrame * 0.2) * 3}deg)`,
        };
      case 'wobble':
        return {
          transform: `translateX(${Math.sin(adjustedFrame * 1) * 15}px) rotate(${Math.sin(adjustedFrame * 0.1) * 3}deg)`,
        };
      case 'jello':
        return {
          transform: `skew(${Math.sin(adjustedFrame * 0.3) * 15}deg, ${Math.sin(adjustedFrame * 0.2) * 15}deg)`,
        };
      case 'glitch':
        return {
          transform: `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)`,
        };
      case 'typewriter':
        return { clipPath: `inset(0 ${100 - adjustedFrame * 5}% 0 0)` };
      case 'holographic':
        return {
          transform: `perspective(1000px) rotateY(${adjustedFrame * 2}deg)`,
          filter: `hue-rotate(${adjustedFrame * 2}deg)`,
        };

      case 'electricShock':
        return {
          transform: `scale(${1 + Math.random() * 0.1}) rotate(${Math.random() * 2 - 1}deg)`,
        };
      case 'origami':
        return {
          transform: `rotateX(${adjustedFrame * 2}deg) rotateY(${adjustedFrame}deg)`,
        };
      case 'smokeReveal':
        return {
          filter: `blur(${20 - adjustedFrame}px)`,
          opacity: adjustedFrame / 20,
        };
      case 'glitchSlice':
        return {
          clipPath: `inset(${Math.random() * 50}% 0 ${Math.random() * 50}% 0)`,
        };
      case 'dimensionalShift':
        return {
          transform: `perspective(500px) rotateX(${Math.sin(adjustedFrame * 0.1) * 45}deg) rotateY(${Math.cos(adjustedFrame * 0.1) * 45}deg)`,
        };
      case 'kaleidoscope':
        return { filter: `hue-rotate(${adjustedFrame * 10}deg)` };
      case 'gravitationalPull':
        return { transform: `scale(${1 - adjustedFrame * 0.01})` };
      case 'blackHole':
        return {
          transform: `scale(${1 - adjustedFrame * 0.01}) rotate(${adjustedFrame * 10}deg)`,
        };
      case 'magicSpell':
        return {
          filter: `brightness(${1 + Math.sin(adjustedFrame * 0.2) * 0.5})`,
        };
      case 'timeMachine':
        return {
          opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5,
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})`,
        };
      case 'quantumFluctuation':
        return {
          transform: `translate(${Math.sin(adjustedFrame * 0.5) * 5}px, ${Math.cos(adjustedFrame * 0.5) * 5}px)`,
        };
      case 'cosmicExpansion':
        return { letterSpacing: `${adjustedFrame * 0.5}px` };
      case 'neuralNetwork':
        return { backgroundPosition: `${adjustedFrame * 2}% 50%` };
      case 'blurIn':
        return { filter: `blur(${20 - adjustedFrame}px)` };

      case 'floatUp':
        return {
          transform: `translateY(${-10 + Math.sin(adjustedFrame * 0.1) * 10}px)`,
        };
      case 'rotateScale':
        return {
          transform: `rotate(${adjustedFrame * 5}deg) scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})`,
        };
      case 'letterSpacing':
        return { letterSpacing: `${Math.sin(adjustedFrame * 0.1) * 10}px` };

      case 'rainbowText':
        return { filter: `hue-rotate(${adjustedFrame * 10}deg)` };
      // case 'glowPulse':
      //   return { textShadow: `0 0 ${5 + Math.sin(adjustedFrame * 0.2) * 5}px #fff` };
      case 'wavyText':
        return {
          transform: `translateY(${Math.sin(adjustedFrame * 0.2) * 5}px)`,
        };
      case 'perspectiveFlip':
        return {
          transform: `perspective(400px) rotateY(${adjustedFrame * 5}deg)`,
        };
      case 'bounceLetters':
        return {
          transform: `translateY(${Math.abs(Math.sin(adjustedFrame * 0.2)) * 20}px)`,
        };
      case 'rotateLetters':
        return { transform: `rotateY(${adjustedFrame * 5}deg)` };
      case 'flickerText':
        return { opacity: 0.5 + Math.random() * 0.5 };
      case 'textRise':
        return {
          transform: `translateY(${50 - adjustedFrame}px)`,
          opacity: adjustedFrame / 50,
        };
      case 'splitLines':
        return {
          transform: `translateY(${Math.sin(adjustedFrame * 0.1) * 10}px)`,
        };
      case 'gradientWave':
        return { backgroundPosition: `${adjustedFrame * 2}% 50%` };
      case 'morphText':
        return {
          filter: `blur(${Math.sin(adjustedFrame * 0.1) * 3}px)`,
          letterSpacing: `${Math.sin(adjustedFrame * 0.1) * 10}px`,
        };
      case 'glitchText':
        return {
          transform: `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)`,
        };
      case 'fractalize':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.05) * 0.2}) rotate(${adjustedFrame * 2}deg)`,
          filter: `hue-rotate(${adjustedFrame * 5}deg)`,
        };
      case 'liquidMetal':
        return {
          filter: `url(#turbulence) brightness(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})`,
        };

      case 'quantumTunnel':
        return {
          clipPath: `circle(${50 + Math.sin(adjustedFrame * 0.1) * 40}% at 50% 50%)`,
        };

      case 'dimensionalRift':
        return {
          transform: `perspective(500px) rotateY(${adjustedFrame * 2}deg)`,
          filter: `blur(${Math.sin(adjustedFrame * 0.1) * 5}px)`,
        };
      case 'neuralPulse':
        return {
          opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5,
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.1})`,
        };
      case 'fracturedReality':
        return {
          clipPath: `polygon(${Math.random() * 100}% ${Math.random() * 100}%, ${Math.random() * 100}% ${Math.random() * 100}%, ${Math.random() * 100}% ${Math.random() * 100}%)`,
        };
      case 'timeDilation':
        return {
          letterSpacing: `${Math.sin(adjustedFrame * 0.05) * 10}px`,
          filter: `blur(${Math.sin(adjustedFrame * 0.05) * 2}px)`,
        };
      case 'quantumEntanglement':
        return {
          transform: `translateX(${Math.sin(adjustedFrame * 0.1) * 20}px) scale(${1 + Math.sin(adjustedFrame * 0.2) * 0.2})`,
        };
      case 'cosmicNebula':
        return {
          background: `linear-gradient(${adjustedFrame * 2}deg, #ff00ff, #00ffff)`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        };
      case 'realityGlitch':
        return {
          transform: `translate(${Math.random() * 10 - 5}px, ${Math.random() * 10 - 5}px)`,
        };

      case 'gravitationalLens':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.2})`,
          filter: `blur(${Math.sin(adjustedFrame * 0.1) * 5}px)`,
        };
      case 'particleAcceleration':
        return {
          letterSpacing: `${Math.sin(adjustedFrame * 0.1) * 20}px`,
          opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5,
        };
      case 'wormholeTraversal':
        return {
          transform: `perspective(500px) rotateY(${adjustedFrame * 2}deg) scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.5})`,
        };
      case 'quantumSuperposition':
        return {
          opacity: 0.5 + Math.sin(adjustedFrame * 0.2) * 0.5,
          transform: `translateY(${Math.sin(adjustedFrame * 0.1) * 10}px)`,
        };
      case 'holographicProjection':
        return {
          filter: `brightness(${1 + Math.sin(adjustedFrame * 0.1) * 0.2}) contrast(${1 + Math.sin(adjustedFrame * 0.1) * 0.5}) saturate(${1 + Math.sin(adjustedFrame * 0.1) * 0.5})`,
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.1) * 0.05})`,
        };
      // case 'tesseractUnfolding':
      //   return { transform: `rotateX(${adjustedFrame * 2}deg) rotateY(${adjustedFrame * 2}deg)` };
      case 'singularityCollapse':
        return {
          transform: `scale(${1 - adjustedFrame * 0.01})`,
          filter: `brightness(${1 - adjustedFrame * 0.01})`,
        };
      case 'flicker':
        return { opacity: 0.5 + Math.random() * 0.5 };
      case 'retroBW':
        return { filter: `grayscale(100%) contrast(120%)` };
      case 'vhs':
        return {
          transform: `translateX(${Math.sin(adjustedFrame * 0.5) * 2}px)`,
          textShadow: `${Math.sin(adjustedFrame * 0.5) * 2}px 0 rgba(255,0,0,0.5), ${-Math.sin(adjustedFrame * 0.5) * 2}px 0 rgba(0,255,255,0.5)`,
        };
      case 'jump':
        return {
          transform: `translateY(${Math.abs(Math.sin(adjustedFrame * 0.5)) * -20}px)`,
        };
      case 'wave':
        return {
          transform: `translateY(${Math.sin(adjustedFrame * 0.2) * 10}px)`,
        };
      case 'swing':
        return {
          transform: `rotate(${Math.sin(adjustedFrame * 0.3) * 10}deg)`,
        };
      case 'flash':
        return { opacity: Math.sin(adjustedFrame * 0.5) > 0 ? 1 : 0.5 };
      case 'superWave':
        return {
          transform: `translateY(${Math.sin(adjustedFrame * 0.2) * 10}px) rotate(${Math.sin(adjustedFrame * 0.1) * 5}deg)`,
          opacity: 0.5 + Math.sin(adjustedFrame * 0.1) * 0.5,
        };
      case 'enlarge':
        return {
          transform: `scale(${1 + Math.sin(adjustedFrame * 0.5) * 0.2})`,
        };
      case 'wobbleProjector':
        return {
          opacity: 0.8 + Math.sin(adjustedFrame * 0.2) * 0.2,
          transform: `translateX(${Math.sin(adjustedFrame * 0.4) * 15}px) translateY(${Math.cos(adjustedFrame * 0.4) * 15}px) rotate(${Math.sin(adjustedFrame * 1) * 2}deg)`,
        };

      default:
        return {};
    }
  };

  const animationStyle = getAnimationStyle();

  return (
    <div
      style={{
        ...subtitleStyle,
        ...animationStyle,
      }}
    >
      {children}
    </div>
  );
};
