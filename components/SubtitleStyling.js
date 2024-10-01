import React, { useState, useEffect, useRef } from 'react';
import { ChromePicker } from 'react-color';
import {
  FiChevronLeft,
  FiPlay,
  FiChevronRight,
  FiType,
  FiAlignLeft,
  FiAlignCenter,
  FiAlignRight,
  FiChevronDown,
  FiSliders,
  FiGrid,
  FiSquare,
} from 'react-icons/fi';
const animationPresets = [
  {
    name: 'Fade In Slide Up',
    animation: 'fadeInSlideUp',
  },
  {
    name: 'Bounce and Rotate',
    animation: 'bounceRotate',
  },
  {
    name: 'Zoom In and Pulse',
    animation: 'zoomInPulse',
  },
  {
    name: 'Slide Left with Shake',
    animation: 'slideLeftShake',
  },
  {
    name: 'Flip and Fade',
    animation: 'flipFade',
  },
];
const presets = [
  {
      name: 'Hormozi Viral',
      displayName: 'Hormozi Viral',
      style: {
        fontWeight: 1000,
        animation: 'hormoziViral',
        verticalPosition: 50,
        textAlign: 'center',
        fontFamily: 'Bungee',
        // backgroundColor: 'rgba(0, 0, 0, 0)',
        fontSize: '24',
        textAlign: 'center',
        fontStyle: 'italic',
        lineHeight: '1em',
        textShadow: '5px 5px 10px rgb(0, 0, 0)',
        // WebkitTextStroke: '1px rgb(255, 255, 255)',
        letterSpacing: '0em',
      },
    },  
    {
      name: 'iman Ads',
      displayName: 'Iman Ads',
      style: {
        fontWeight: 100,
        fontFamily: 'sans-serif',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        fontSize: '24',
        animation: 'imanAds',
        verticalPosition: 50,
        color: '#F8E71C',
        WebkitFontSmoothing: 'antialiased',
        textAlign: 'center',
        fontStyle: 'normal', 
        lineHeight: '1em',
        textShadow: `
        0 0 5px rgba(248, 231, 28, 0.9), 
        0 0 10px rgba(248, 231, 28, 0.3)  
      `,
        textOutlineWidth: 0,
        letterSpacing: '0em',
        },
    }, 
    {
      name: 'Gentlemen',
      displayName: 'Gentlemen',
      style: {
        fontWeight: 200,
        fontFamily: 'sans-serif',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        fontSize: '24',
        verticalPosition: 50, 
        animation: 'weakGlitch',
        color: 'rgb(255, 255, 255)',
        WebkitFontSmoothing: 'antialiased',
        textAlign: 'center',
        fontStyle: 'normal',
        lineHeight: '1em',
        textShadow: `
          0 0 5px rgba(255, 255, 255, 0.9), 
          0 0 10px rgba(255, 255, 255, 0.3)  
        `,
        WebkitTextStroke: '1px rgb(255, 255, 255)',
        letterSpacing: '0em',
      },
    },
    {
      name: 'Girlboss',
      displayName: 'Girlboss',
      style: {
        fontWeight: 1000,
        animation: 'Girlboss',
        fontFamily: 'Luckiest Guy',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        color: 'rgb(255, 143, 236)',  
        fontSize: '24',
        verticalPosition: 50,
        textAlign: 'center',
        fontStyle: 'italic',
        textShadow: `
        0 0 3px rgba(255, 143, 236, 0.9), 
        0 0 7px rgba(255, 143, 236, 0.3)  
      `,
        lineHeight: '1em',
        WebkitTextStroke: '0px rgb(255, 255, 255)',
        letterSpacing: '0em',
      },
    },
    {
      name: 'Neon Glow',
      displayName: 'Neon Glow',
      style: {
        fontSize: '24',
        fontWeight: 1000,
        fontFamily: 'Luckiest Guy',
        color: '',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        animation: 'weakGlitch',
        textTransform: 'uppercase',
        textAlign: 'center',
        verticalPosition: 50,
        textShadow: `
          0 0 5px rgba(255, 255, 255, 0.9), 
          0 0 10px rgba(255, 255, 255, 0.3)  
        `,
        textOutline: 'outline',
        textOutlineColor: '#000000',
        textOutlineWidth: 0,
      },
    },  
    {
      name: 'Warning',
      displayName: 'Warning',
      style: {
        fontSize: '24',
        fontWeight: 1000,
        animation: 'weakGlitch',
        fontFamily: 'Luckiest Guy',
        color: '#F8E71C',
        backgroundColor: 'rgba(0, 0, 0, 0)',
        textTransform: 'uppercase',
        textAlign: 'center',
        verticalPosition: 50,
        textShadow: `
        0 0 5px rgba(248, 231, 28, 0.9),  
        0 0 10px rgba(248, 231, 28, 0.3)
      `,
        textOutline: 'outline',
        textOutlineColor: '#000000',
        textOutlineWidth: 0,
      },
    },  
    {
      name: 'TrendingAli',
      displayName: 'Trending Ali',
      style: {
        fontWeight: 'bold',
        fontFamily: 'sans-serif',
        backgroundColor: 'rgba(231, 229, 231, 1)',
        fontSize: '20',
        animation: 'TrendingAli',
        maxWidth: '80%',
        padding: '44px',
        verticalPosition: 50,
        borderRadius: '25px',
        color: 'black',
        WebkitFontSmoothing: 'antialiased',
        textAlign: 'center',
        marginLeft: 'auto',
        marginRight: 'auto',
        fontStyle: 'normal', 
        lineHeight: '1em',
        textShadow: `
        0 0 5px rgba(255, 255, 255, 0.9),  
        0 0 10px rgba(255, 255, 255, 0.3)
      `,
        textOutlineWidth: 0,
        letterSpacing: '0em',
        },
    }, 
    { 
    name: 'The Quick 1',
    displayName: 'The Quick',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
      color: '#F8E71C',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'uppercase',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      animation: 'gush',
      textOutline: 'outline',
      textOutlineColor: '#000000',
      textOutlineWidth: 1.4,
    },
  },
  {
    name: 'Fox 1',
    displayName: 'Fox',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
      color: '',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'uppercase',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      textOutline: 'outline',
      textOutlineColor: '#000000',
      textOutlineWidth: 1.4,
    },
  },
  {
    name: 'The Quick Brown Fox 1',
    displayName: 'The Quick Brown Fox',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
      color: 'rgb(193, 43, 255)',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'uppercase',
      animation: 'beat',
      verticalPosition: 50,
      textAlign: 'center',
      lineHeight: '1.076em',
      textShadow: '5px 5px 10px #000000',
      letterSpacing: '0em',
      WebkitTextStroke: '1.8px rgb(255, 255, 255)',
      position: 'relative',
      transformOrigin: 'center center',
      zIndex: 4,
      overflowWrap: 'break-word',
    },
  },
  {
      name: 'The Quick Brown Fox 2',
    displayName: 'The Quick Brown Fox',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
      color: 'rgb(142, 255, 212)',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'uppercase',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      WebkitTextStroke: '2.2px rgb(0, 0, 0)',
      position: 'relative',
      transformOrigin: 'center center',
      zIndex: 4,
      overflowWrap: 'break-word',
    },
  },
  {
    name: 'The Quick 3',
    displayName: 'The Quick',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
      color: 'rgb(255, 0, 0)',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontStyle: 'italic',
      textTransform: 'uppercase',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 10px #000000',
      WebkitTextStroke: '1px rgb(255, 255, 255)',
      position: 'relative',
      transformOrigin: 'center center',
      zIndex: 4,
      overflowWrap: 'break-word',
    },
  },
  {
    name: 'The Quick 4',
    displayName: 'The Quick',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
        color: '',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'lowercase',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      textOutline: 'outline',
      textOutlineColor: '#000000',
      textOutlineWidth: 1.4,
    },
  },
    {
      name: 'Fox 2',
      displayName: 'Fox',
      style: {
        color: 'rgb(17, 0, 255)',
        fontFamily: 'Luckiest Guy',
        fontSize: '24',
        textOutline: 'rgb(133, 175, 255)',
      verticalPosition: 50,
      fontStyle: 'normal',
        textAlign: 'center',
        fontWeight: 1000,
        textShadow: '5px 5px 2px rgb(0, 0, 0)',
        strokeWidth: '7px',
        textTransform: 'uppercase',
        WebkitTextStroke: '3.5px rgb(133, 175, 255)',
        backgroundColor: 'rgba(0, 0, 0, 0)',
      }
  },
  {
    name: 'The Quick Brown Fox 3',
    displayName: 'The Quick Brown Fox',
    style: {
      fontWeight: 1000,
      fontSize: '24',
      fontFamily: '"Luckiest Guy',
      verticalPosition: 50,
        color: 'rgb(47, 251, 0)',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textAlign: 'center',
      textShadow: '5px 5px 2px rgb(0, 0, 0)',
      WebkitTextStroke: '2.4px rgb(0, 0, 0)',
      letterSpacing: '0em',
    },
  },
  {
    name: 'Fox 3',
    displayName: 'Fox',
    style: {
      verticalPosition: 50,
      fontFamily: 'Bungee',
      fontSize: '24',
        color: 'rgb(0, 0, 0)',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textAlign: 'center',
      textShadow: '5px 5px 2px rgb(0, 0, 0)',
      WebkitTextStroke: '0.8px rgb(255, 255, 255)',
      letterSpacing: '0em',
    },
  },
  {
    name: 'The Quick Brown Fox 4',
    displayName: 'The Quick Brown Fox',
    style: {
      fontWeight: 1000,
      fontSize: '24',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontFamily: 'Luckiest Guy',
      color: 'rgb(255, 124, 0)',
      verticalPosition: 50, 
      textAlign: 'center',
      lineHeight: '1em',
      textShadow: '5px 5px 9px rgb(0, 0, 0)',
      WebkitTextStroke: '1.3px rgb(0, 0, 0)',
      letterSpacing: '0em',
    },
  },
  {
    name: 'The Quick Brown Fox 5',
    displayName: 'The Quick Brown Fox',
    style: {
      fontSize: '24',
      fontWeight: 1000,
      fontFamily: 'Luckiest Guy',
      color: '',
      textTransform: 'uppercase',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      textOutline: 'outline',
      textOutlineColor: '#000000',
      textOutlineWidth: 1.4,
    },
  },
  {
    name: 'The Quick Brown Fox 6',
    displayName: 'The Quick Brown Fox',
    style: {
      fontWeight: 1000,
      fontFamily: 'Bungee',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '24',
      verticalPosition: 50, 
      color: 'rgb(255, 0, 178)',
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: '1em',
      textShadow: '5px 5px 10px rgb(0, 0, 0)',
      WebkitTextStroke: '1px rgb(255, 255, 255)',
      letterSpacing: '0em',
    },
  },
];




const animations = [
  { name: 'None', value: 'none' },
  { name: 'Fade In', value: 'fadeIn' },
  { name: 'Slide In', value: 'slideIn' },
  { name: 'Bounce', value: 'bounce' },
  { name: 'Zoom In', value: 'zoomIn' },
  { name: 'Rotate In', value: 'rotateIn' },
  { name: 'Flip In', value: 'flipIn' },
  { name: 'Shake X', value: 'shakeX' },
  { name: 'Shake Y', value: 'shakeY' },
  { name: 'Rubber Band', value: 'rubberBand' },
  { name: 'Swing', value: 'swing' },
  { name: 'Tada', value: 'tada' },
  { name: 'Wobble', value: 'wobble' },
  { name: 'Jello', value: 'jello' },
  { name: 'Glitch', value: 'glitch' },
  // { name: 'Typewriter', value: 'typewriter' },
  { name: 'Holographic', value: 'holographic' },
  // { name: 'Matrix Rain', value: 'matrixRain' },
  { name: 'Electric Shock', value: 'electricShock' },
  { name: 'Origami', value: 'origami' },
  { name: 'Smoke Reveal', value: 'smokeReveal' },
  { name: 'Glitch Slice', value: 'glitchSlice' },
  { name: 'Dimensional Shift', value: 'dimensionalShift' },
  // { name: 'Kaleidoscope', value: 'kaleidoscope' },
  { name: 'Gravitational Pull', value: 'gravitationalPull' },
  // { name: 'Girlboss', value: 'Girlboss' },

  { name: 'Black Hole', value: 'blackHole' },
  { name: 'Magic Spell', value: 'magicSpell' },
  { name: 'Time Machine', value: 'timeMachine' },
  { name: 'Quantum Fluctuation', value: 'quantumFluctuation' },
  { name: 'Cosmic Expansion', value: 'cosmicExpansion' },
  // { name: 'Neural Network', value: 'neuralNetwork' },
  { name: 'Blur In', value: 'blurIn' },
  { name: 'Float Up', value: 'floatUp' },
  { name: 'Rotate Scale', value: 'rotateScale' },
  { name: 'Letter Spacing', value: 'letterSpacing' },
  { name: 'Text Stroke', value: 'textStroke' },
  // { name: 'Rainbow Text', value: 'rainbowText' },
  { name: 'Wavy Text', value: 'wavyText' },
  { name: 'Perspective Flip', value: 'perspectiveFlip' },
  { name: 'Bounce Letters', value: 'bounceLetters' },
  { name: 'Rotate Letters', value: 'rotateLetters' },
  { name: 'Flicker Text', value: 'flickerText' },
  { name: 'Text Rise', value: 'textRise' },
  // { name: 'Split Lines', value: 'splitLines' },
  { name: 'Morph Text', value: 'morphText' },
  { name: 'Glitch Text', value: 'glitchText' },
  { name: 'Fractalize', value: 'fractalize' },
  { name: 'Liquid Metal', value: 'liquidMetal' },
  { name: 'Quantum Tunnel', value: 'quantumTunnel' },
  { name: 'Dimensional Rift', value: 'dimensionalRift' },
  { name: 'Time Dilation', value: 'timeDilation' },
  { name: 'Quantum Entanglement', value: 'quantumEntanglement' },
  { name: 'Reality Glitch', value: 'realityGlitch' },
  // { name: 'Energy Flux', value: 'energyFlux' },
  { name: 'Gravitational Lens', value: 'gravitationalLens' },
  { name: 'Particle Acceleration', value: 'particleAcceleration' },
  { name: 'Wormhole Traversal', value: 'wormholeTraversal' },
  { name: 'Quantum Superposition', value: 'quantumSuperposition' },
  { name: 'Holographic Projection', value: 'holographicProjection' },
  // { name: 'Tesseract Unfolding', value: 'tesseractUnfolding' },
  { name: 'Feather', value: 'feather' },
  { name: 'Twist', value: 'twist' },
  { name: 'Karaoke Pop', value: 'karaokePop' },
  { name: 'Border Pop', value: 'borderPop' },
  { name: 'Word Shrink', value: 'wordShrink' },
  { name: 'Slight Stretch', value: 'slightStretch' },
  { name: 'Transparent Fade', value: 'transparentFade' },
  { name: 'Center Zoom In', value: 'centerZoomIn' },
  { name: 'Center Zoom Out', value: 'centerZoomOut' },
  { name: 'Tilt With Border', value: 'tiltWithBorder' },
  { name: 'Word Frame', value: 'wordFrame' },
  { name: 'Frame Pop', value: 'framePop' },
  { name: 'Top Arch', value: 'topArch' },
  { name: 'Scream', value: 'scream' },  
  // { name: 'Hormozi Viral', value: 'hormoziViral' },
  { name: 'Gushing', value: 'gushing' },
  { name: 'Fold', value: 'fold' },
  // { name: 'Converge', value: 'converge' },
  { name: 'Flip Down', value: 'flipDown' },
  { name: 'Elastic Telescope', value: 'elasticTelescope' },
  { name: 'Disband Left', value: 'disbandLeft' },
  { name: 'Blur To Left', value: 'blurToLeft' },
  { name: 'Rotation Verbatim', value: 'rotationVerbatim' },
  { name: 'Flip Verbatim', value: 'flipVerbatim' },
  { name: 'Flutter', value: 'flutter' },
  { name: 'Ease Out Right', value: 'easeOutRight' },
  { name: 'Bounce Out Left', value: 'bounceOutLeft' },
  { name: 'Bounce Out Right', value: 'bounceOutRight' },
  { name: 'Dissolve', value: 'dissolve' },
  { name: 'Dilute', value: 'dilute' },
  { name: 'Flyout', value: 'flyout' },
  { name: 'Horizontal Close', value: 'horizontalClose' },
  { name: 'Sunset', value: 'sunset' },
  // { name: 'Clock Wipe', value: 'clockWipe' },
  { name: 'Wipe Left', value: 'wipeLeft' },
  { name: 'Wipe Right', value: 'wipeRight' },
  { name: 'Wipe Down', value: 'wipeDown' },
  { name: 'Wipe Top', value: 'wipeTop' },
  { name: 'Waveout', value: 'waveout' },
  { name: 'Boing', value: 'boing' },
  { name: 'Blow Away', value: 'blowAway' },
  { name: 'Slide Down', value: 'slideDown' },
  { name: 'Slide Left', value: 'Slide Left' },
  { name: 'Slide Right', value: 'slideRight' },
  { name: 'Pop', value: 'pop' },
  { name: 'Zoom', value: 'zoom' },
  { name: 'Spin', value: 'spin' },
  { name: 'Pulse', value: 'pulse' },
  { name: 'Flip', value: 'flip' },
  { name: 'Shake', value: 'shake' },
  // { name: 'Quick Erase', value: 'quickErase' },
  { name: 'Flicker', value: 'flicker' },
  { name: 'weakGlitch', value: 'weakGlitch' },

  // { name: 'Retro B&W', value: 'retroBW' },
  { name: 'VHS', value: 'vhs' },
  { name: 'Jump', value: 'jump' },
  { name: 'Wave', value: 'wave' },
  { name: 'Flash', value: 'flash' },
  // { name: 'Super Wave', value: 'superWave' },
  { name: 'Enlarge', value: 'enlarge' },
  { name: 'Wobble Projector', value: 'wobbleProjector' },
  { name: 'Page Turn', value: 'pageTurn' },
  { name: 'Scroll', value: 'scroll' },
  { name: 'Beat', value: 'beat' },
  { name: 'Flare', value: 'flare' },
  { name: 'Gush', value: 'gush' },
  { name: 'Press', value: 'press' },
  { name: 'Tremble', value: 'tremble' },
  // { name: 'Split Color', value: 'splitColor' },
  // { name: 'Liquid Fill', value: 'liquidFill' },
  { name: 'Text Shadow Pop', value: 'textShadowPop' },
  { name: 'Wiper', value: 'wiper' },
];
const textCaseOptions = [
  { name: 'As-is', value: 'none' },
  { name: 'Uppercase', value: 'uppercase' },
  { name: 'Lowercase', value: 'lowercase' },
];




const ImanAdsText = ({ style }) => {
  const [displayText, setDisplayText] = useState('Sample');
  const [textOpacity, setTextOpacity] = useState(0.5);

  useEffect(() => {
    const cycleText = () => {
      if (displayText === 'Sample') {
        setDisplayText('Subtitle');
        setTimeout(() => {
          setDisplayText('Subtitle Text');
          setTextOpacity(0.5);
          setTimeout(() => setTextOpacity(1), 650);
        }, 700);
      } else {
        setDisplayText('Sample');
      }
    };

    const timer = setInterval(cycleText, 2000);
    return () => clearInterval(timer);
  }, [displayText]);

  return (
    <div className="" style={style}>
      <p className="	" style={style}>
        {displayText.split(' ').map((word, index) => (
          <span 
            key={index} 
            style={{
              opacity: word === 'Text' ? textOpacity : 1,
            }}
          >
            {word}{' '}
          </span>
        ))}
      </p>
    </div>
  );
};





const TrendingAli = ({ style }) => {
  const [displayText, setDisplayText] = useState('Sample');
  const [textOpacity, setTextOpacity] = useState(0.5);

  useEffect(() => {
    const cycleText = () => {
      if (displayText === 'Sample') {
        setDisplayText('Subtitle');
        setTimeout(() => {
          setDisplayText('Subtitle Text');
          setTextOpacity(0.5);
          setTimeout(() => setTextOpacity(1), 650);
        }, 700);
      } else {
        setDisplayText('Sample');
      }
    };

    const timer = setInterval(cycleText, 2000);
    return () => clearInterval(timer);
  }, [displayText]);

  return (
    <div className="flex items-center justify-center p-6 bg-gray-100" style={style}>
      <p className="text-2xl text-black font-bold	">
        {displayText.split(' ').map((word, index) => (
          <span 
            key={index} 
            style={{
              opacity: word === 'Text' ? textOpacity : 1,
            }}
          >
            {word}{' '}
          </span>
        ))}
      </p>
    </div>
  );
};



const HormoziViralText = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const words = ['Sample ', 'Subtitle ', 'Text'];
  const colors = ['green', 'red', 'blue'];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => {
        if (prevIndex === words.length - 1) {
          setIsResetting(true);
          setTimeout(() => {
            setActiveIndex(0);
            setIsResetting(false);
          }, 1000); // Wait for 1 second before resetting
          return prevIndex;
        }
        return prevIndex + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4 animate-hormoziViral `} style={style}>
      {isResetting ? (
        <span>&nbsp;</span>
      ) : (
        words.map((word, index) => (
          <span
            key={index}
            className={`hormozi-viral-word ${index <= activeIndex ? 'active' : ''}`}
            style={{
              color: index === activeIndex ? colors[index] : '',
              transition: 'color 0.5s ease',
            }}
          >
            {word } &nbsp;
          </span>
        ))
      )}
    </p>
  );
};

const Girlboss = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const words = ['Sample', 'Subtitle Text'];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => {
        if (prevIndex === words.length - 1) {
          setIsResetting(true);
          setTimeout(() => {
            setActiveIndex(0);
            setIsResetting(false);
          }, 1000);
          return prevIndex;
        }
        return prevIndex + 1;
      });
    }, 3500); // Match this with the CSS animation duration

    return () => clearInterval(timer);
  }, [words.length]);

  return (
    <p className="animate-girlboss " style={style}>
      {isResetting ? (
        <span>&nbsp;</span>
      ) : (
        words.map((word, index) => (
          <span
            key={index}
            className={`girlboss-word ${index === activeIndex ? 'active' : ''}`}
          >
            {word}&nbsp;
          </span>
        ))
      )}
    </p>
  );
};


export default function SubtitleStyling({
  videoData,
  subtitles,
  setSubtitleStyle,
  state,
  setState,
}) {
  const [currentPage, setCurrentPage] = useState(0);
  const [presetsCurrentPage, setPresetsCurrentPage] = useState(0); // New state for presets pagination
  const itemsPerPage = 8; // Adjust this number based on your layout preferences
  const presetsItemsPerPage = 8; // Number of presets per page

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) =>
      Math.min(Math.floor((animations.length - 1) / itemsPerPage), prev + 1)
    );
  };

  // Handlers for presets pagination
  const handlePresetsPrevPage = () => {
    setPresetsCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handlePresetsNextPage = () => {
    setPresetsCurrentPage((prev) =>
      Math.min(Math.floor((presets.length - 1) / presetsItemsPerPage), prev + 1)
    );
  };

  const [style, setStyle] = useState(
    state?.style || {
      ...presets[0].style,
      fontSize: 24, // Ensure fontSize is a number
      textTransform: 'none',
      randomRotation: false,
      zoom: false,
      textOutline: 'none',
      textOutlineColor: '#000000',
      textOutlineWidth: 1,
    }
  );
  const [bgPos, setBgPos] = useState({ x: 0, y: 0 });
  const [rotation, setRotation] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);

  const words = 'sample text sentence'.split(' ');
  const [scale, setScale] = useState(1);
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [showOutlineColorPicker, setShowOutlineColorPicker] = useState(false);
  const [activeTab, setActiveTab] = useState('presets');
  const [selectedPreset, setSelectedPreset] = useState(null);
  const [selectedAnimationPreset, setSelectedAnimationPreset] = useState(null);

  const textColorPickerRef = useRef(null);
  const bgColorPickerRef = useRef(null);
  const outlineColorPickerRef = useRef(null);
  // useEffect(() => {
  //   let wordInterval;
  //   if (style.animation === 'backgroundMove') {
  //     wordInterval = setInterval(() => {
  //       setCurrentWordIndex((prevIndex) => (prevIndex + 1) % words.length);
  //     }, 2000); // Change word every 2 seconds
  //   }
  //   return () => {
  //     clearInterval(wordInterval);
  //   };
  // }, [style.animation, words.length]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        textColorPickerRef.current &&
        !textColorPickerRef.current.contains(event.target)
      ) {
        setShowTextColorPicker(false);
      }
      if (
        bgColorPickerRef.current &&
        !bgColorPickerRef.current.contains(event.target)
      ) {
        setShowBgColorPicker(false);
      }
      if (
        outlineColorPickerRef.current &&
        !outlineColorPickerRef.current.contains(event.target)
      ) {
        setShowOutlineColorPicker(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let rotationInterval, zoomInterval;



    if (style.zoom) {
      zoomInterval = setInterval(() => {
        setScale((prevScale) => (prevScale === 1 ? 1.1 : 1));
      }, 1000);
    }

    return () => {
      clearInterval(rotationInterval);
      clearInterval(zoomInterval);
    };
  }, [style.randomRotation, style.zoom]);

  useEffect(() => {
    setState({ style });
    setSubtitleStyle(style);
  }, [style, setState, setSubtitleStyle]);

  const handleStyleChange = (property, value) => {
    setStyle((prevStyle) => ({
      ...prevStyle,
      [property]: value,
    }));
  };

  const handlePresetSelection = (preset) => {
    setStyle(preset.style);
    setSelectedPreset(preset.name);
  };

  const handleAnimationPresetSelection = (preset) => {
    setStyle((prevStyle) => ({
      ...prevStyle,
      animation: preset.value, // Corrected from preset.animation to preset.value
    }));
    setSelectedAnimationPreset(preset.name);
  };
   const fontFamilies = ['Garamond', 'Courier', 'Bungee', 'Luckiest Guy', 'ArialBlack', 'BookmanOldStyle', 'ComicSansMS', 'Georgia', 'Helvetica', 'Impact', 'Palatino', 'Sigma', 'Sora' ];

  const handleMouseMove = (event) => {
    const { clientX, clientY } = event;
    setBgPos({ x: clientX, y: clientY });
  };

  const renderPresetName = (preset) => {
    if (preset.name === 'Hormozi Viral') {
      return (
        <>
          <span style={{ color: '' }}>Hormozi </span>
          <span style={{ color: 'green' }}>Viral</span>
        </>
      );
    } else if (preset.name === 'Girlboss') {
      return (
        <>
          <span style={{ color: '' }}>Girl </span>
          <span style={{ color: 'rgb(255, 143, 236)' }}>boss</span>
        </>
      );
    }
    return preset.displayName;
  };

  return (
    <div className="rounded-lg overflow-hidden">
      <div className="mb-6">
        <div className="sm:hidden">
          <select
            className="block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:outline-none sm:text-sm"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
          >
            <option value="custom">Custom</option>
            <option value="presets">Presets</option>
            <option value="animationPresets">Animation Presets</option>
          </select>
        </div>
        <div className="hidden sm:block">
          <div className="border-b custom-border2">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
              <button
                className={`${
                  activeTab === 'custom'
                    ? 'custom-text-color2'
                    : 'border-transparent text-gray-500 hover:border-gray-300'
                } space-nowrap py-4 px-1 font-medium text-sm`}
                onClick={() => setActiveTab('custom')}
              >
                <FiSliders className="mr-2 h-5 w-5 inline-block" />
                Custom
              </button>
              <button
                className={`${
                  activeTab === 'presets'
                    ? 'custom-text-color2'
                    : 'border-transparent text-gray-500 hover:border-gray-300'
                } space-nowrap py-4 px-1 font-medium text-sm`}
                onClick={() => setActiveTab('presets')}
              >
                <FiGrid className="mr-2 h-5 w-5 inline-block" />
                Presets
              </button>
              <button
                className={`${
                  activeTab === 'animationPresets'
                    ? 'custom-text-color2'
                    : 'border-transparent text-gray-500 hover:border-gray-300'
                } space-nowrap py-4 px-1 font-medium text-sm`}
                onClick={() => setActiveTab('animationPresets')}
              >
                <FiType className="mr-2 h-5 w-5 inline-block" />
                Animation Presets
              </button>
            </nav>
          </div>

          {activeTab === 'custom' && (
            <div className="space-y-10">
              <div className="custom-border p-6 rounded-lg shadow-inner">
                <h4 className="text-xl font-semibold  mb-6">Text Appearance</h4>
                <div className="flex flex-col gap-10">
                  <div className="space-y-2">
                    <label
                      htmlFor="font-size"
                      className="block text-sm font-medium "
                    >
                      Font Size
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="range"
                        id="font-size"
                        min="12"
                        max="72"
                        value={style.fontSize}
                        onChange={(e) =>
                          handleStyleChange(
                            'fontSize',
                            parseInt(e.target.value)
                          )
                        }
                        className="flex-grow range-slider "
                      />
                      <span className="w-16 text-center  custom-border rounded-md py-2 text-sm">
                        {style.fontSize}px
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="font-family"
                      className="block text-sm font-medium "
                    >
                      Font Family
                    </label>
                    <div className="relative">
                      <select
                        id="font-family"
                        value={style.fontFamily}
                        onChange={(e) =>
                          handleStyleChange('fontFamily', e.target.value)
                        }
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none   sm:text-sm rounded-md"
                      >
                        {fontFamilies.map((font) => (
                          <option
                            key={font}
                            value={font}
                            style={{ fontFamily: font }}
                          >
                            {font}
                          </option>
                        ))}
                      </select>
                      {/* <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 ">
              <FiChevronDown className="h-4 w-4" />
            </div> */}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="text-color"
                      className="block text-sm font-medium "
                    >
                      Text Color
                    </label>
                    <div className="relative" ref={textColorPickerRef}>
                      <button
                        type="button"
                        className=" relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1   sm:text-sm"
                        onClick={() =>
                          setShowTextColorPicker(!showTextColorPicker)
                        }
                      >
                        <span className="flex items-center">
                          <span
                            className="h-6 w-6 rounded-full mr-3"
                            style={{ backgroundColor: style.color }}
                          ></span>
                          <span className="block truncate">{style.color}</span>
                        </span>
                      </button>
                      {showTextColorPicker && (
                        <div className="absolute z-10 mt-2">
                          <ChromePicker
                            color={style.color}
                            onChange={(color) =>
                              handleStyleChange('color', color.hex)
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="text-case"
                      className="block text-sm font-medium "
                    >
                      Text Case
                    </label>
                    <select
                      id="text-case"
                      value={style.textTransform}
                      onChange={(e) =>
                        handleStyleChange('textTransform', e.target.value)
                      }
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none   sm:text-sm rounded-md"
                    >
                      {textCaseOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="custom-border p-6 rounded-lg shadow-inner">
                <h4 className="text-xl font-semibold  mb-6">Text Effects</h4>
                <div className="flex flex-col gap-10">
                  <div className="space-y-2">
                    <label
                      htmlFor="text-shadow"
                      className="block text-sm font-medium "
                    >
                      Text Shadow
                    </label>
                    <div className="mt-1">
                      <input
                        type="text"
                        id="text-shadow"
                        value={style.textShadow || 'none'}
                        onChange={(e) =>
                          handleStyleChange('textShadow', e.target.value)
                        }
                        className=" pl-3 pr-10 py-2 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="e.g. 2px 2px 4px #000000"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="text-outline"
                      className="block text-sm font-medium "
                    >
                      Text Outline
                    </label>
                    <div className="mt-1">
                      <select
                        id="text-outline"
                        value={style.textOutline}
                        onChange={(e) =>
                          handleStyleChange('textOutline', e.target.value)
                        }
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none   sm:text-sm rounded-md"
                      >
                        <option value="none">None</option>
                        <option value="outline">Outline</option>
                      </select>
                    </div>
                  </div>

                  {style.textOutline === 'outline' && (
                    <>
                      <div className="space-y-2">
                        <label
                          htmlFor="outline-color"
                          className="block text-sm font-medium "
                        >
                          Outline Color
                        </label>
                        <div
                          className="mt-1 relative"
                          ref={outlineColorPickerRef}
                        >
                          <button
                            type="button"
                            className=" relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1   sm:text-sm"
                            onClick={() =>
                              setShowOutlineColorPicker(!showOutlineColorPicker)
                            }
                          >
                            <span className="flex items-center">
                              <span
                                className="h-6 w-6 rounded-full mr-3"
                                style={{
                                  backgroundColor: style.textOutlineColor,
                                }}
                              ></span>
                              <span className="block truncate">
                                {style.textOutlineColor}
                              </span>
                            </span>
                          </button>
                          {showOutlineColorPicker && (
                            <div className="absolute z-10 mt-2">
                              <ChromePicker
                                color={style.textOutlineColor}
                                onChange={(color) =>
                                  handleStyleChange(
                                    'textOutlineColor',
                                    color.hex
                                  )
                                }
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label
                          htmlFor="outline-width"
                          className="block text-sm font-medium "
                        >
                          Outline Width
                        </label>
                        <div className="mt-1 flex items-center space-x-4">
                          <input
                            type="range"
                            id="outline-width"
                            min="1"
                            max="10"
                            value={style.textOutlineWidth}
                            onChange={(e) =>
                              handleStyleChange(
                                'textOutlineWidth',
                                parseInt(e.target.value)
                              )
                            }
                            className="flex-grow range-slider custom-shadow-4"
                          />
                          <span className="w-16 text-center  custom-border rounded-md py-2 text-sm">
                            {style.textOutlineWidth}px
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="custom-border p-6 rounded-lg shadow-inner">
                <h4 className="text-xl font-semibold  mb-6">
                  Layout & Background
                </h4>
                <div className="flex flex-col gap-10">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium ">
                      Text Alignment
                    </label>
                    <div className="flex rounded-md shadow-sm">
                      <button
                        type="button"
                        onClick={() => handleStyleChange('textAlign', 'left')}
                        className={`${
                          style.textAlign === 'left'
                            ? 'custom-bg-2 text-'
                            : ' '
                        } relative flex-1 inline-flex items-center justify-center px-4 py-2  custom-border text-sm font-medium`}
                      >
                        <FiAlignLeft className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStyleChange('textAlign', 'center')}
                        className={`${
                          style.textAlign === 'center'
                            ? 'custom-bg-2 text-'
                            : ' '
                        } relative flex-1 inline-flex items-center justify-center px-4 py-2 custom-border text-sm font-medium `}
                      >
                        <FiAlignCenter className="h-5 w-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStyleChange('textAlign', 'right')}
                        className={`${
                          style.textAlign === 'right'
                            ? 'custom-bg-2 text-'
                            : ' '
                        } relative flex-1 inline-flex items-center justify-center px-4 py-2  custom-border text-sm font-medium  `}
                      >
                        <FiAlignRight className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="vertical-position"
                      className="block text-sm font-medium "
                    >
                      Vertical Position
                    </label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="range"
                        id="vertical-position"
                        min="0"
                        max="100"
                        value={style.verticalPosition}
                        onChange={(e) =>
                          handleStyleChange(
                            'verticalPosition',
                            parseInt(e.target.value)
                          )
                        }
                        className="flex-grow range-slider custom-shadow-4"
                      />
                      <span className="w-16 text-center  custom-border rounded-md py-2 text-sm ">
                        {style.verticalPosition}%
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="bg-color"
                      className="block text-sm font-medium "
                    >
                      Background Color
                    </label>
                    <div className="relative" ref={bgColorPickerRef}>
                      <button
                        type="button"
                        className=" relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1   sm:text-sm"
                        onClick={() => setShowBgColorPicker(!showBgColorPicker)}
                      >
                        <span className="flex items-center">
                          <span
                            className="h-6 w-6 rounded-full mr-3"
                            style={{ backgroundColor: style.backgroundColor }}
                          ></span>
                          <span className="block truncate">
                            {style.backgroundColor}
                          </span>
                        </span>
                      </button>
                      {showBgColorPicker && (
                        <div className="absolute z-10 mt-2">
                          <ChromePicker
                            color={style.backgroundColor}
                            onChange={(color) =>
                              handleStyleChange(
                                'backgroundColor',
                                `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`
                              )
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="custom-border p-6 rounded-lg shadow-inner">
                <h4 className="text-xl font-semibold  mb-6">
                  Animation & Effects
                </h4>
                <div className="flex justify-between flex-col md:flex-row lg:flex-row gap-10">
                  <div className="space-y-2">
                    <label
                      htmlFor="animation"
                      className="block text-sm font-medium "
                    >
                      Animation
                    </label>
                    <select
                      id="animation"
                      value={style.animation}
                      onChange={(e) =>
                        handleStyleChange('animation', e.target.value)
                      }
                      className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none   sm:text-sm rounded-md"
                    >
                      {animations.map((anim) => (
                        <option key={anim.value} value={anim.value}>
                          {anim.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-4">
                    <div className="flex items-center">
                      <input
                        id="zoom"
                        type="checkbox"
                        checked={style.zoom}
                        onChange={(e) =>
                          handleStyleChange('zoom', e.target.checked)
                        }
                        className=" h-4 w-4 text-indigo-600 border-gray-300 rounded"
                      />
                      <label htmlFor="zoom" className="ml-3 block text-sm ">
                        Zoom Animation Effect
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          {activeTab === 'presets' && (
            <div className="relative">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-4">
                {presets
                  .slice(
                    presetsCurrentPage * presetsItemsPerPage,
                    (presetsCurrentPage + 1) * presetsItemsPerPage
                  )
                  .map((preset) => (
                    <div
                      key={preset.name}
                      className={`cursor-pointer custom-border rounded-lg overflow-hidden box-custom-shadow duration-300 ${
                        selectedPreset === preset.name ? 'ring-2 custom-border' : ''
                      }`}
                      onClick={() => handlePresetSelection(preset)}
                    >
                      <div
                        className="h-20 bg-gray-800 flex items-center justify-center font-bold"
                        style={{
                          alignItems:
                            preset.style.verticalPosition === 100
                              ? 'flex-end'
                              : preset.style.verticalPosition === 50
                              ? 'center'
                              : 'flex-start',
                        }}
                      >
                        <p
                          className={`p-2 ${getAnimationClass(preset.style.animation)}`}
                          style={{
                            fontFamily: preset.style.fontFamily,
                            fontSize: `${parseInt(preset.style.fontSize) / 1.2}px`,
                            color:
                              preset.name !== 'Hormozi Viral' &&
                              preset.name !== 'Girlboss'
                                ? preset.style.color
                                : 'inherit', // Allow <span> to set color
                            backgroundColor: preset.style.backgroundColor,
                            textAlign: preset.style.textAlign,
                            textShadow: preset.style.textShadow,
                            maxWidth: '90%',
                            textTransform: preset.style.textTransform,
                          }}
                        >
                          {renderPresetName(preset)}
                        </p>
                      </div>
                      <div className="p-2">
                        <p
                          className={`text-sm font-medium ${
                            selectedPreset === preset.name ? 'text-indigo-600' : ''
                          }`}
                        >
                          {preset.displayName}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
              <div className="flex justify-between mt-4">
                <button
                  onClick={handlePresetsPrevPage}
                  disabled={presetsCurrentPage === 0}
                  className="p-2 rounded-full custom-bg-2 text- disabled:opacity-50"
                >
                  <FiChevronLeft size={24} />
                </button>
                <button
                  onClick={handlePresetsNextPage}
                  disabled={
                    presetsCurrentPage ===
                    Math.floor((presets.length - 1) / presetsItemsPerPage)
                  }
                  className="p-2 rounded-full custom-bg-2 text- disabled:opacity-50"
                >
                  <FiChevronRight size={24} />
                </button>
              </div>
            </div>
          )}
          {activeTab === 'animationPresets' && (
            <div className="relative">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-4">
                {animations
                  .slice(
                    currentPage * itemsPerPage,
                    (currentPage + 1) * itemsPerPage
                  )
                  .map((preset) => (
                    <div
                      key={preset.value}
                      className={`cursor-pointer custom-border rounded-lg overflow-hidden box-custom-shadow duration-300 ${
                        selectedAnimationPreset === preset.name
                          ? 'ring-2 custom-border'
                          : ''
                      }`}
                      onClick={() => handleAnimationPresetSelection(preset)}
                    >
                      <div className="h-20 bg-gray-800 flex items-center justify-center ">
                        <p
                          className={`p-2 ${getAnimationClass(preset.value)}`}
                          style={{
                            fontFamily: style.fontFamily,
                            fontSize: `${parseInt(style.fontSize) / 1.2}px`,
                            color: style.color,
                            backgroundColor: style.backgroundColor,
                            textAlign: style.textAlign,
                            textShadow: style.textShadow,
                            WebkitTextStroke: style.WebkitTextStroke,
                            maxWidth: '90%',
                            textTransform: style.textTransform,
                          }}
                        >
                          Sample
                        </p>
                      </div>
                      <div className="p-2">
                        <p
                          className={`text-sm font-medium ${selectedAnimationPreset === preset.name ? 'text-indigo-600' : ''}`}
                        >
                          {preset.name}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
              <div className="flex justify-between mt-4">
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 0}
                  className="p-2 rounded-full custom-bg-2 text- disabled:opacity-50"
                >
                  <FiChevronLeft size={24} />
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={
                    currentPage ===
                    Math.floor((animations.length - 1) / itemsPerPage)
                  }
                  className="p-2 rounded-full custom-bg-2 text- disabled:opacity-50"
                >
                  <FiChevronRight size={24} />
                </button>
              </div>
            </div>
          )}
          <div className="mt-8">
            <h3 className="text-lg font-medium mb-4">Preview</h3>
            <div className="relative w-full h-40 bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
              {style.animation === 'bgFollow' ? (
                <span className="bg-follow-container">
                  {'Sample text sentence'.split(' ').map((word, index) => (
                    <span
                      key={index}
                      className="bg-follow-word"
                      style={{
                        animation: 'bgFollow 1s forwards',
                        animationDelay: `${index * 1.5}s`, // Adjust delay as needed
                        backgroundColor: style.color, // or any desired bg color
                      }}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </span>
              )
              : style.animation === 'hormoziViral' ? (
                <HormoziViralText
                  style={{
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    backgroundColor: style.backgroundColor,
                    textAlign: style.textAlign,
                    textShadow: style.textShadow,
                    maxWidth: '80%',
                    textTransform: style.textTransform,
                    ...(style.textOutline === 'outline'
                      ? {
                          WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                        }
                      : {}),
                  }}
                />
              )

              : style.animation === 'Girlboss' ? (
                <Girlboss
                  style={{
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    backgroundColor: style.backgroundColor,
                    textAlign: style.textAlign,
                    textShadow: style.textShadow,
                    maxWidth: '80%',
                    textTransform: style.textTransform,
                    ...(style.textOutline === 'outline'
                      ? {
                          WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                        }
                      : {}),
                  }}
                />
              )
              : style.animation === 'backgroundMove' ? (
                <p
                  className="p-4 relative "
                  style={{
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    color: style.color,
                    backgroundColor: style.backgroundColor,
                    textAlign: style.textAlign,
                    textShadow: style.textShadow,
                    maxWidth: '80%',
                    textTransform: style.textTransform,
                    transition: 'all 0.3s ease-in-out',
                    ...(style.textOutline === 'outline'
                      ? {
                          WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                        }
                      : {}),
                  }}
                >
                  {words.map((word, index) => (
                    <span
                      key={index}
                      className={`word ${index === currentWordIndex ? 'highlight' : ''}`}
                      style={{
                        transition: 'background-color 0.5s ease',
                      }}
                    >
                      {word}{' '}
                    </span>
                  ))}
                </p>
              )
              
              : style.animation === 'TrendingAli' ? (
                <TrendingAli
                  style={{
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    backgroundColor: style.backgroundColor,
                    textAlign: style.textAlign,
                    textShadow: style.textShadow,
                    maxWidth: '80%',
                    textTransform: style.textTransform,
                    ...(style.textOutline === 'outline'
                      ? {
                          WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                        }
                      : {}),
                  }}
                />
              )
              
              : style.animation === 'imanAds' ? (
                <ImanAdsText
                  style={{
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    backgroundColor: style.backgroundColor,
                    textAlign: style.textAlign,
                    textShadow: style.textShadow,
                    maxWidth: '80%',
                    textTransform: style.textTransform,
                    ...(style.textOutline === 'outline'
                      ? {
                          WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                        }
                      : {}),
                  }}
                />
              ) : (
                <p
                  className={`p-4 ${getAnimationClass(style.animation)}`}
                  style={{
                    fontFamily: style.fontFamily,
                    fontSize: `${style.fontSize}px`,
                    color: style.color,
                    backgroundColor: style.backgroundColor,
                    textAlign: style.textAlign,
                    textShadow: style.textShadow,
                    maxWidth: '80%',
                    textTransform: style.textTransform,
                    transform: style.randomRotation
                      ? `rotate(${Math.sin(Date.now() * 0.001) * 5}deg)`
                      : 'none',
                    transition: 'all 0.3s ease-in-out',
                    ...(style.textOutline === 'outline'
                      ? {
                          WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                        }
                      : {}),
                  }}
                >
                  {style.animation !== 'superWave' &&
                    style.animation !== 'converge' &&
                    style.animation !== 'typewriter' && (
                      <span>Sample Subtitle Text</span>
                    )}
                  {style.animation === 'superWave' && (
                    <div className="super-wave-text">
                      {'Super Wave'.split('').map((char, index) => (
                        <span key={index}>{char}</span>
                      ))}
                    </div>
                  )}
                  {style.animation === 'wordFrame' && (
                    <div className="animate-word-frame">
                      {'Super Wave'.split('').map((char, index) => (
                        <span key={index}>{char}</span>
                      ))}
                    </div>
                  )}{' '}
                  {style.animation === 'typewriter' && (
                    <div className="random-typewriter">
                      {'Typewriter'.split('').map((char, index) => (
                        <span key={index}>{char}</span>
                      ))}
                    </div>
                  )}
                  {style.animation === 'wave-text' && (
                    <div className="wave-text">
                      {'wave text'.split('').map((char, index) => (
                        <span key={index}>{char}</span>
                      ))}
                    </div>
                  )}
                  {style.animation === 'backgroundMove' && (
                    <div className="backgroundMove">
                      <div
                        className="text-container-bg-follow"
                        onMouseMove={handleMouseMove}
                      >
                        <div
                          className="background-bg-follow"
                          style={{
                            transform: `translate(${bgPos.x}px, ${bgPos.y}px)`,
                          }}
                        />
                        <span className="text-bg-follow">Hover Over Me!</span>
                      </div>
                    </div>
                  )}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getAnimationClass(animation) {
  switch (animation) {

    // case 'backgroundMove':
    //   return 'backgroundMove';
    case 'beat':
      return 'beat';
    case 'blackHole':
      return 'animate-blackHole';
    case 'blowAway':
      return 'blow-away';
    case 'blurIn':
      return 'animate-blurIn';
    case 'blurToLeft':
      return 'blur-to-left';
    case 'boing':
      return 'boing';
    case 'borderPop':
      return 'animate-border-pop';
      case 'weakGlitch':
        return 'animate-weakGlitch';
    case 'bounce':
      return 'animate-bounce';
    case 'bounceLetters':
      return 'animate-bounceLetters';
    case 'bounceOutLeft':
      return 'bounce-out-left';
    case 'bounceOutRight':
      return 'bounce-out-right';
    case 'centerZoomIn':
      return 'animate-center-zoom-in';
    case 'centerZoomOut':
      return 'animate-center-zoom-out';
    case 'chromaticAberration':
      return 'animate-chromaticAberration';
    case 'clockWipe':
      return 'clock-wipe';
    case 'converge':
      return 'converge';
    case 'cosmicExpansion':
      return 'animate-cosmicExpansion';
    case 'dilute':
      return 'dilute';
    case 'dimensionalRift':
      return 'animate-dimensionalRift';
    case 'dimensionalShift':
      return 'animate-dimensionalShift';
    case 'disbandLeft':
      return 'disband-left';
    case 'dissolve':
      return 'dissolve';
      case 'hormoziViral':
        return 'animate-hormoziViral';
        case 'Girlboss':
          return 'animate-girlboss';
    case 'easeOutRight':
      return 'ease-out-right';
    case 'elasticTelescope':
      return 'elastic-telescope';
    case 'electricShock':
      return 'animate-electricShock';
    case 'energeticBounce':
      return 'animate-energeticBounce';
    case 'energyFlux':
      return 'animate-energyFlux';
    case 'enlarge':
      return 'enlarge-text';
    case 'fadeIn':
      return 'animate-fadeIn';
    case 'feather':
      return 'feather';
    case 'flare':
      return 'flare';
    case 'flash':
      return 'flash-text';
    case 'flicker':
      return 'flicker-text';
    case 'flickerText':
      return 'animate-flickerText';
    case 'flipDown':
      return 'flip-down';
    case 'flipIn':
      return 'animate-flipIn';
    case 'flipVerbatim':
      return 'flip-verbatim';
    case 'floatUp':
      return 'animate-floatUp';
    case 'flutter':
      return 'flutter';
    case 'flyout':
      return 'flyout';
    case 'fold':
      return 'fold';
    case 'fractalize':
      return 'animate-fractalize';
    case 'framePop':
      return 'animate-frame-pop';
    case 'glitch':
      return 'animate-glitch';
    case 'glitchSlice':
      return 'animate-glitchSlice';
    case 'glitchText':
      return 'animate-glitchText';
    case 'gravitationalLens':
      return 'animate-gravitationalLens';
    case 'gravitationalPull':
      return 'animate-gravitationalPull';
    case 'gush':
      return 'gush';
    case 'gushing':
      return 'gushing';
    case 'holographic':
      return 'animate-holographic';
    case 'holographicProjection':
      return 'animate-holographicProjection';
    case 'horizontalClose':
      return 'horizontal-close';
    case 'jello':
      return 'animate-jello';
    case 'jump':
      return 'jump-text';
    case 'kaleidoscope':
      return 'animate-kaleidoscope';
    case 'karaokePop':
      return 'karaoke-pop';
    case 'letterSpacing':
      return 'animate-letterSpacing';
    case 'lineByLine':
      return 'line-by-line';
    // case 'liquidFill':
    //   return 'animate-liquidFill';
    case 'liquidMetal':
      return 'animate-liquidMetal';
    case 'magicSpell':
      return 'animate-magicSpell';
    case 'matrixRain':
      return 'animate-matrixRain';
    case 'morphText':
      return 'animate-morphText';

    // case 'neonPulse':
    //   return 'animate-neonPulse';
    // case 'neuralNetwork':
    //   return 'animate-neuralNetwork';


      case 'pop':
        return 'animate-pop';
      

        
            case 'slideRight':
              return 'animate-slide-right';
            case 'Slide Left':
              return 'animate-slide-left';

              case 'slideDown':
                return 'animate-slide-down';
                case 'shake':
                  return 'animate-shake';
                case 'zoom':
                  return 'animate-zoom';
                case 'flip':
                  return 'animate-flip';
                  case 'quickErase':
                    return 'quick-erase';
                  case 'pulse':
                    return 'animate-pulse';
                  case 'spin':
                    return 'animate-spin';
   
            
    case 'origami':
      return 'animate-origami';
    case 'pageTurn':
      return 'pageTurn';
    case 'particleAcceleration':
      return 'animate-particleAcceleration';
    case 'perspectiveFlip':
      return 'animate-perspectiveFlip';
    case 'pixelate':
      return 'animate-pixelate';
    case 'press':
      return 'press';
    case 'quantumEntanglement':
      return 'animate-quantumEntanglement';
    case 'quantumFluctuation':
      return 'animate-quantumFluctuation';
    case 'quantumSuperposition':
      return 'animate-quantumSuperposition';
    case 'quantumTunnel':
      return 'animate-quantumTunnel';
    case 'quick-erase':
      return 'quick-erase';
    case 'rainbowText':
      return 'animate-rainbowText';

    case 'realityGlitch':
      return 'animate-realityGlitch';
    case 'retroBW':
      return 'retro-bw-text';
    case 'rotateIn':
      return 'animate-rotateIn';
    case 'rotateLetters':
      return 'animate-rotateLetters';
    case 'rotateScale':
      return 'animate-rotateScale';
    case 'rotationVerbatim':
      return 'rotation-verbatim';
    case 'rubberBand':
      return 'animate-rubberBand';
    case 'scream':
      return 'scream';
    case 'scroll':
      return 'scroll';
    case 'shakeX':
      return 'animate-shakeX';
    case 'shakeY':
      return 'animate-shakeY';

    case 'slideIn':
      return 'animate-slideIn';
    case 'slightStretch':
      return 'animate-slight-stretch';
    case 'smokeReveal':
      return 'animate-smokeReveal';
    case 'splitColor':
      return 'animate-splitColor';
    // case 'splitLines':
    //   return 'animate-splitLines';
    case 'superWave':
      return 'super-wave-text';
    case 'sunset':
      return 'sunset';
    case 'swing':
      return 'animate-swing';
    case 'tada':
      return 'animate-tada';
    // case 'tesseractUnfolding':
    //   return 'animate-tesseractUnfolding';
    case 'textRise':
      return 'animate-textRise';
    case 'textShadowPop':
      return 'animate-textShadowPop';
    case 'textStroke':
      return 'animate-textStroke';
    case 'tiltWithBorder':
      return 'animate-tilt-with-border';
    case 'timeDilation':
      return 'animate-timeDilation';
    case 'timeMachine':
      return 'animate-timeMachine';
    case 'topArch':
      return 'top-arch';
    case 'transparentFade':
      return 'animate-transparent-fade';
    case 'tremble':
      return 'tremble';
    case 'twist':
      return 'twist';
    case 'typewriter':
      return 'typewriter';
    case 'vhs':
      return 'vhs-text';
    case 'wave':
      return 'wave-text';
    case 'waveout':
      return 'waveout';
    case 'wavyText':
      return 'animate-wavyText';
    case 'wipeDown':
      return 'wipe-down';
    case 'wipeLeft':
      return 'wipe-left';
    case 'wipeRight':
      return 'wipe-right';
    case 'wipeTop':
      return 'wipe-top';
    case 'wiper':
      return 'wiper';
    case 'wobble':
      return 'animate-wobble';
    case 'wobbleProjector':
      return 'wobble-projector-text';
    case 'wordFrame':
      return 'animate-word-frame';
    case 'wordShrink':
      return 'animate-word-shrink';
    case 'wormholeTraversal':
      return 'animate-wormholeTraversal';
    case 'zoomIn':
      return 'animate-zoomIn';
    case 'imanAds':
      return 'animate-imanAds';
    default:
      return '';
  }
}
