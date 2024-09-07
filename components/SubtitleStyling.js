import React, { useState, useEffect } from 'react';
import { ChromePicker } from 'react-color';
import { FiType, FiAlignLeft, FiAlignCenter, FiAlignRight, FiChevronDown, FiSliders, FiGrid, FiSquare } from 'react-icons/fi';
import WebFont from 'webfontloader';

const presets = [
  { name: 'Classic', style: { fontSize: 24, fontFamily: 'Arial', color: '#ffffff', backgroundColor: 'rgba(0, 0, 0, 0.5)', textAlign: 'center', verticalPosition: 50, textShadow: 'none', animation: 'none', textOutline: 'none' } },
  { name: 'Neon Glow', style: { fontSize: 28, fontFamily: 'Verdana', color: '#00ff00', backgroundColor: 'rgba(0, 0, 0, 0.3)', textAlign: 'center', verticalPosition: 50, textShadow: '0 0 5px #00ff00, 0 0 10px #00ff00, 0 0 15px #00ff00', animation: 'neonPulse', textOutline: 'none' } },
  { name: 'Retro Wave', style: { fontSize: 32, fontFamily: 'Arial Black', color: '#ff00ff', backgroundColor: 'rgba(0, 0, 0, 0.6)', textAlign: 'center', verticalPosition: 80, textShadow: '2px 2px 0px #00ffff', animation: 'wavyText', textOutline: 'none' } },
  { name: 'Cyberpunk', style: { fontSize: 26, fontFamily: 'Courier New', color: '#ffff00', backgroundColor: 'rgba(0, 0, 0, 0.7)', textAlign: 'left', verticalPosition: 20, textShadow: '0 0 3px #ff00ff', animation: 'glitchText', textOutline: 'none' } },
  { name: 'Minimalist', style: { fontSize: 22, fontFamily: 'Helvetica', color: '#ffffff', backgroundColor: 'rgba(0, 0, 0, 0.2)', textAlign: 'center', verticalPosition: 50, textShadow: 'none', animation: 'fadeIn', textOutline: 'none' } },
  { name: 'Dramatic', style: { fontSize: 36, fontFamily: 'Georgia', color: '#ff0000', backgroundColor: 'rgba(0, 0, 0, 0.8)', textAlign: 'center', verticalPosition: 50, textShadow: '0 0 10px #ffffff', animation: 'textShadowPop', textOutline: 'none' } },
  { name: 'Futuristic', style: { fontSize: 30, fontFamily: 'Arial', color: '#00ffff', backgroundColor: 'rgba(0, 0, 0, 0.5)', textAlign: 'center', verticalPosition: 50, textShadow: 'none', animation: 'holographic', textOutline: 'outline', textOutlineColor: '#ffffff', textOutlineWidth: 1 } },
  { name: 'Comic Book', style: { fontSize: 28, fontFamily: 'Comic Sans MS', color: '#ffffff', backgroundColor: 'rgba(255, 255, 0, 0.8)', textAlign: 'center', verticalPosition: 50, textShadow: '2px 2px 0px #000000', animation: 'bounceLetters', textOutline: 'none' } },
  { name: 'Elegant Script', style: { fontSize: 32, fontFamily: 'Brush Script MT', color: '#ffd700', backgroundColor: 'rgba(0, 0, 0, 0.4)', textAlign: 'center', verticalPosition: 80, textShadow: '1px 1px 2px #000000', animation: 'floatUp', textOutline: 'none' } },
  { name: 'Sci-Fi', style: { fontSize: 26, fontFamily: 'Orbitron', color: '#0000ff', backgroundColor: 'rgba(0, 0, 0, 0.6)', textAlign: 'center', verticalPosition: 50, textShadow: '0 0 5px #00ffff', animation: 'dimensionalShift', textOutline: 'none' } },
  { name: 'Vintage Film', style: { fontSize: 24, fontFamily: 'Courier', color: '#f0e68c', backgroundColor: 'rgba(0, 0, 0, 0.7)', textAlign: 'center', verticalPosition: 90, textShadow: 'none', animation: 'flickerText', textOutline: 'none' } },
  { name: 'Graffiti', style: { fontSize: 34, fontFamily: 'Impact', color: '#ff4500', backgroundColor: 'rgba(255, 255, 255, 0.2)', textAlign: 'left', verticalPosition: 30, textShadow: '2px 2px 0px #000000', animation: 'splitColor', textOutline: 'none' } },
  { name: 'Magical', style: { fontSize: 30, fontFamily: 'Papyrus', color: '#9932cc', backgroundColor: 'rgba(255, 255, 255, 0.3)', textAlign: 'center', verticalPosition: 50, textShadow: '0 0 10px #ff69b4', animation: 'magicSpell', textOutline: 'none' } },
  { name: 'Digital', style: { fontSize: 28, fontFamily: 'VT323', color: '#00ff00', backgroundColor: 'rgba(0, 0, 0, 0.8)', textAlign: 'left', verticalPosition: 10, textShadow: 'none', animation: 'matrixRain', textOutline: 'none' } },
  { name: 'Handwritten', style: { fontSize: 32, fontFamily: 'Indie Flower', color: '#000000', backgroundColor: 'rgba(255, 255, 255, 0.7)', textAlign: 'center', verticalPosition: 50, textShadow: 'none', animation: 'rotateLetters', textOutline: 'none' } },
  { name: 'Noire', style: { fontSize: 26, fontFamily: 'Playfair Display', color: '#ffffff', backgroundColor: 'rgba(0, 0, 0, 0.9)', textAlign: 'right', verticalPosition: 70, textShadow: '2px 2px 4px #808080', animation: 'smokeReveal', textOutline: 'none' } },
  { name: 'Cartoon', style: { fontSize: 30, fontFamily: 'Bangers', color: '#ffff00', backgroundColor: 'rgba(255, 0, 0, 0.6)', textAlign: 'center', verticalPosition: 50, textShadow: '2px 2px 0px #000000', animation: 'rubberBand', textOutline: 'outline', textOutlineColor: '#000000', textOutlineWidth: 2 } },
  { name: 'Cosmic', style: { fontSize: 28, fontFamily: 'Space Mono', color: '#ffffff', backgroundColor: 'rgba(75, 0, 130, 0.6)', textAlign: 'center', verticalPosition: 50, textShadow: '0 0 20px #00ffff', animation: 'cosmicNebula', textOutline: 'none' } },
  { name: 'Steampunk', style: { fontSize: 26, fontFamily: 'Copperplate', color: '#b8860b', backgroundColor: 'rgba(101, 67, 33, 0.7)', textAlign: 'center', verticalPosition: 50, textShadow: '1px 1px 2px #000000', animation: 'cogSpin', textOutline: 'outline', textOutlineColor: '#8b4513', textOutlineWidth: 1 } },
  { name: 'Glitch', style: { fontSize: 30, fontFamily: 'Press Start 2P', color: '#ff00ff', backgroundColor: 'rgba(0, 255, 255, 0.3)', textAlign: 'center', verticalPosition: 50, textShadow: '2px 2px 0px #00ff00, -2px -2px 0px #ff0000', animation: 'glitchSlice', textOutline: 'none' } },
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
  { name: 'Typewriter', value: 'typewriter' },
  { name: 'Neon Pulse', value: 'neonPulse' },
  { name: 'Holographic', value: 'holographic' },
  { name: 'Liquid Fill', value: 'liquidFill' },
  { name: 'Matrix Rain', value: 'matrixRain' },
  { name: 'Electric Shock', value: 'electricShock' },
  { name: 'Origami', value: 'origami' },
  { name: 'Smoke Reveal', value: 'smokeReveal' },
  { name: 'Pixelate', value: 'pixelate' },
  { name: 'Glitch Slice', value: 'glitchSlice' },
  { name: 'Dimensional Shift', value: 'dimensionalShift' },
  { name: 'Kaleidoscope', value: 'kaleidoscope' },
  { name: 'Gravitational Pull', value: 'gravitationalPull' },
  { name: 'Black Hole', value: 'blackHole' },
  { name: 'Magic Spell', value: 'magicSpell' },
  { name: 'Time Machine', value: 'timeMachine' },
  { name: 'Quantum Fluctuation', value: 'quantumFluctuation' },
  { name: 'Cosmic Expansion', value: 'cosmicExpansion' },
  { name: 'Neural Network', value: 'neuralNetwork' },
  { name: 'Blur In', value: 'blurIn' },
  { name: 'Split Color', value: 'splitColor' },
  { name: 'Text Shadow Pop', value: 'textShadowPop' },
  { name: 'Float Up', value: 'floatUp' },
  { name: 'Rotate Scale', value: 'rotateScale' },
  { name: 'Letter Spacing', value: 'letterSpacing' },
  { name: 'Text Stroke', value: 'textStroke' },
  { name: 'Rainbow Text', value: 'rainbowText' },
  { name: 'Glow Pulse', value: 'glowPulse' },
  { name: 'Wavy Text', value: 'wavyText' },
  { name: 'Perspective Flip', value: 'perspectiveFlip' },
  { name: 'Bounce Letters', value: 'bounceLetters' },
  { name: 'Rotate Letters', value: 'rotateLetters' },
  { name: 'Flicker Text', value: 'flickerText' },
  { name: 'Text Rise', value: 'textRise' },
  { name: 'Split Lines', value: 'splitLines' },
  { name: 'Gradient Wave', value: 'gradientWave' },
  { name: 'Morph Text', value: 'morphText' },
  { name: 'Glitch Text', value: 'glitchText' },
  { name: 'Fractalize', value: 'fractalize' },
  { name: 'Liquid Metal', value: 'liquidMetal' },
  { name: 'Plasma Wave', value: 'plasmaWave' },
  { name: 'Quantum Tunnel', value: 'quantumTunnel' },
  { name: 'Chromatic Aberration', value: 'chromaticAberration' },
  { name: 'Dimensional Rift', value: 'dimensionalRift' },
  { name: 'Neural Pulse', value: 'neuralPulse' },
  { name: 'Fractured Reality', value: 'fracturedReality' },
  { name: 'Time Dilation', value: 'timeDilation' },
  { name: 'Quantum Entanglement', value: 'quantumEntanglement' },
  { name: 'Cosmic Nebula', value: 'cosmicNebula' },
  { name: 'Reality Glitch', value: 'realityGlitch' },
  { name: 'Energy Flux', value: 'energyFlux' },
  { name: 'Gravitational Lens', value: 'gravitationalLens' },
  { name: 'Particle Acceleration', value: 'particleAcceleration' },
  { name: 'Wormhole Traversal', value: 'wormholeTraversal' },
  { name: 'Quantum Superposition', value: 'quantumSuperposition' },
  { name: 'Holographic Projection', value: 'holographicProjection' },
  { name: 'Tesseract Unfolding', value: 'tesseractUnfolding' },
  { name: 'Singularity Collapse', value: 'singularityCollapse' },
];


const textCaseOptions = [
  { name: 'As-is', value: 'none' },
  { name: 'Uppercase', value: 'uppercase' },
  { name: 'Lowercase', value: 'lowercase' },
];

export default function SubtitleStyling({ videoData, subtitles, setSubtitleStyle, state, setState }) {
  const [style, setStyle] = useState(state?.style || {
    ...presets[0].style,
    textTransform: 'none',
    randomRotation: false,
    zoom: false,
    textOutline: 'none',
    textOutlineColor: '#000000',
    textOutlineWidth: 1,
    verticalPosition: 50, // Add this line
  });

  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [showOutlineColorPicker, setShowOutlineColorPicker] = useState(false);
  const [activeTab, setActiveTab] = useState('presets');
  const [googleFonts, setGoogleFonts] = useState([]);

  useEffect(() => {
    // Fetch the list of Google Fonts
    fetch('https://www.googleapis.com/webfonts/v1/webfonts?key=AIzaSyBeHPkNnwPQb-FAjnfamYu9T6qxLdl6XJs')
      .then(response => response.json())
      .then(data => {
        setGoogleFonts(data.items.map(font => font.family));
      });
  }, []);

  useEffect(() => {
    let rotationInterval, zoomInterval;

    if (style.randomRotation) {
      rotationInterval = setInterval(() => {
        setRotation(Math.random() * 10 - 5); // Random rotation between -5 and 5 degrees
      }, 500);
    }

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
    setSubtitleStyle(style); // Add this line to update the parent component
  }, [style, setState, setSubtitleStyle]);

  const handleStyleChange = (property, value) => {
    setStyle(prevStyle => ({
      ...prevStyle,
      [property]: value
    }));
  };

  const handleFontChange = async (fontFamily) => {
    handleStyleChange('fontFamily', fontFamily);
    
    // Load the font
    WebFont.load({
      google: {
        families: [fontFamily]
      }
    });

    // Download the font file
    const response = await fetch(`https://fonts.googleapis.com/css?family=${encodeURIComponent(fontFamily)}`);
    const css = await response.text();
    const fontUrl = css.match(/url\((.*?)\)/)[1];
    
    // Fetch the actual font file
    const fontResponse = await fetch(fontUrl);
    const fontBlob = await fontResponse.blob();
    
    // Store the font file or pass it to your FFmpeg component
    // For example, you could use setState to store it
    setState(prevState => ({
      ...prevState,
      selectedFont: fontBlob
    }));
  };

  const fontFamilies = ['Arial', 'Helvetica', 'Times New Roman', 'Courier', 'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS', 'Trebuchet MS', 'Arial Black', 'Impact'];

  return (
    <div className="bg-white shadow-xl rounded-lg overflow-hidden">
      <div className="px-4 py-5 sm:px-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Subtitle Styling</h3>
      </div>
      <div className="border-t border-gray-200">
        <div className="px-4 py-5 sm:p-6">
          <div className="mb-6">
            <div className="sm:hidden">
              <select
                className="block w-full rounded-md border-gray-300 py-2 pl-3 pr-10 text-base focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                value={activeTab}
                onChange={(e) => setActiveTab(e.target.value)}
              >
                <option value="custom">Custom</option>
                <option value="presets">Presets</option>
              </select>
            </div>
            <div className="hidden sm:block">
              <div className="border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                  <button
                    className={`${
                      activeTab === 'custom'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    onClick={() => setActiveTab('custom')}
                  >
                    <FiSliders className="mr-2 h-5 w-5 inline-block" />
                    Custom
                  </button>
                  <button
                    className={`${
                      activeTab === 'presets'
                        ? 'border-indigo-500 text-indigo-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm`}
                    onClick={() => setActiveTab('presets')}
                  >
                    <FiGrid className="mr-2 h-5 w-5 inline-block" />
                    Presets
                  </button>
                </nav>
              </div>
            </div>
          </div>

          {activeTab === 'custom' && (
  <div className="space-y-10">
    <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
      <h4 className="text-xl font-semibold text-gray-800 mb-6">Text Appearance</h4>
      <div className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="font-size" className="block text-sm font-medium text-gray-700">
            Font Size
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              id="font-size"
              min="12"
              max="72"
              value={style.fontSize}
              onChange={(e) => handleStyleChange('fontSize', parseInt(e.target.value))}
              className="flex-grow range-slider"
            />
            <span className="w-16 text-center bg-white border border-gray-300 rounded-md py-2 text-sm">
              {style.fontSize}px
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="font-family" className="block text-sm font-medium text-gray-700">
            Font Family
          </label>
          <div className="relative">
            <select
              id="font-family"
              value={style.fontFamily}
              onChange={(e) => handleFontChange(e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              {fontFamilies.map((font) => (
                <option key={font} value={font} style={{ fontFamily: font }}>
                  {font}
                </option>
              ))}
              {googleFonts.map((font) => (
                <option key={font} value={font}>{font}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
              <FiChevronDown className="h-4 w-4" />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="text-color" className="block text-sm font-medium text-gray-700">
            Text Color
          </label>
          <div className="relative">
            <button
              type="button"
              className="bg-white relative w-full border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              onClick={() => setShowTextColorPicker(!showTextColorPicker)}
            >
              <span className="flex items-center">
                <span className="h-6 w-6 rounded-full mr-3" style={{ backgroundColor: style.color }}></span>
                <span className="block truncate">{style.color}</span>
              </span>
            </button>
            {showTextColorPicker && (
              <div className="absolute z-10 mt-2">
                <ChromePicker
                  color={style.color}
                  onChange={(color) => handleStyleChange('color', color.hex)}
                />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="text-case" className="block text-sm font-medium text-gray-700">
            Text Case
          </label>
          <select
            id="text-case"
            value={style.textTransform}
            onChange={(e) => handleStyleChange('textTransform', e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            {textCaseOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.name}</option>
            ))}
          </select>
        </div>
      </div>
    </div>

    <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
      <h4 className="text-xl font-semibold text-gray-800 mb-6">Text Effects</h4>
      <div className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="text-shadow" className="block text-sm font-medium text-gray-700">
            Text Shadow
          </label>
          <div className="mt-1">
            <input
              type="text"
              id="text-shadow"
              value={style.textShadow || 'none'}
              onChange={(e) => handleStyleChange('textShadow', e.target.value)}
              className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 rounded-md"
              placeholder="e.g. 2px 2px 4px #000000"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="text-outline" className="block text-sm font-medium text-gray-700">
            Text Outline
          </label>
          <div className="mt-1">
            <select
              id="text-outline"
              value={style.textOutline}
              onChange={(e) => handleStyleChange('textOutline', e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="none">None</option>
              <option value="outline">Outline</option>
            </select>
          </div>
        </div>

        {style.textOutline === 'outline' && (
          <>
            <div className="space-y-2">
              <label htmlFor="outline-color" className="block text-sm font-medium text-gray-700">
                Outline Color
              </label>
              <div className="mt-1 relative">
                <button
                  type="button"
                  className="bg-white relative w-full border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  onClick={() => setShowOutlineColorPicker(!showOutlineColorPicker)}
                >
                  <span className="flex items-center">
                    <span className="h-6 w-6 rounded-full mr-3" style={{ backgroundColor: style.textOutlineColor }}></span>
                    <span className="block truncate">{style.textOutlineColor}</span>
                  </span>
                </button>
                {showOutlineColorPicker && (
                  <div className="absolute z-10 mt-2">
                    <ChromePicker
                      color={style.textOutlineColor}
                      onChange={(color) => handleStyleChange('textOutlineColor', color.hex)}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="outline-width" className="block text-sm font-medium text-gray-700">
                Outline Width
              </label>
              <div className="mt-1 flex items-center space-x-4">
                <input
                  type="range"
                  id="outline-width"
                  min="1"
                  max="10"
                  value={style.textOutlineWidth}
                  onChange={(e) => handleStyleChange('textOutlineWidth', parseInt(e.target.value))}
                  className="flex-grow range-slider"
                />
                <span className="w-16 text-center bg-white border border-gray-300 rounded-md py-2 text-sm">
                  {style.textOutlineWidth}px
                </span>
              </div>
            </div>
          </>
        )}
      </div>
    </div>

    <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
      <h4 className="text-xl font-semibold text-gray-800 mb-6">Layout & Background</h4>
      <div className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">Text Alignment</label>
          <div className="flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => handleStyleChange('textAlign', 'left')}
              className={`${
                style.textAlign === 'left'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700'
              } relative flex-1 inline-flex items-center justify-center px-4 py-2 rounded-l-md border border-gray-300 text-sm font-medium hover:bg-gray-50 focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500`}
            >
              <FiAlignLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStyleChange('textAlign', 'center')}
              className={`${
                style.textAlign === 'center'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700'
              } relative flex-1 inline-flex items-center justify-center px-4 py-2 border-t border-b border-gray-300 text-sm font-medium hover:bg-gray-50 focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500`}
            >
              <FiAlignCenter className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStyleChange('textAlign', 'right')}
              className={`${
                style.textAlign === 'right'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white text-gray-700'
              } relative flex-1 inline-flex items-center justify-center px-4 py-2 rounded-r-md border border-gray-300 text-sm font-medium hover:bg-gray-50 focus:z-10 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500`}
            >
              <FiAlignRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="vertical-position" className="block text-sm font-medium text-gray-700">
            Vertical Position
          </label>
          <div className="flex items-center space-x-4">
            <input
              type="range"
              id="vertical-position"
              min="0"
              max="100"
              value={style.verticalPosition}
              onChange={(e) => handleStyleChange('verticalPosition', parseInt(e.target.value))}
              className="flex-grow range-slider"
            />
            <span className="w-16 text-center bg-white border border-gray-300 rounded-md py-2 text-sm">
              {style.verticalPosition}%
            </span>
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="bg-color" className="block text-sm font-medium text-gray-700">
            Background Color
          </label>
          <div className="relative">
            <button
              type="button"
              className="bg-white relative w-full border border-gray-300 rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              onClick={() => setShowBgColorPicker(!showBgColorPicker)}
            >
              <span className="flex items-center">
                <span className="h-6 w-6 rounded-full mr-3" style={{ backgroundColor: style.backgroundColor }}></span>
                <span className="block truncate">{style.backgroundColor}</span>
              </span>
            </button>
            {showBgColorPicker && (
              <div className="absolute z-10 mt-2">
                <ChromePicker
                  color={style.backgroundColor}
                  onChange={(color) => handleStyleChange('backgroundColor', `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`)}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>

    <div className="bg-gray-50 p-6 rounded-lg shadow-inner">
      <h4 className="text-xl font-semibold text-gray-800 mb-6">Animation & Effects</h4>
      <div className="grid grid-cols-1 gap-y-8 gap-x-6 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="animation" className="block text-sm font-medium text-gray-700">
            Animation
          </label>
          <select
            id="animation"
            value={style.animation}
            onChange={(e) => handleStyleChange('animation', e.target.value)}
            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            {animations.map((anim) => (
              <option key={anim.value} value={anim.value}>{anim.name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-4">
          <div className="flex items-center">
            <input
              id="random-rotation"
              type="checkbox"
              checked={style.randomRotation}
              onChange={(e) => handleStyleChange('randomRotation', e.target.checked)}
              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
            />
            <label htmlFor="random-rotation" className="ml-3 block text-sm text-gray-700">
              Random Rotation Effect
            </label>
          </div>

          <div className="flex items-center">
            <input
              id="zoom"
              type="checkbox"
              checked={style.zoom}
              onChange={(e) => handleStyleChange('zoom', e.target.checked)}
              className="focus:ring-indigo-500 h-4 w-4 text-indigo-600 border-gray-300 rounded"
            />
            <label htmlFor="zoom" className="ml-3 block text-sm text-gray-700">
              Zoom Animation Effect
            </label>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
          {activeTab === 'presets' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {presets.map((preset) => (
                <div
                  key={preset.name}
                  className="cursor-pointer border rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300"
                  onClick={() => setStyle({ ...preset.style, textTransform: style.textTransform })}
                >
                  <div
                    className="h-20 bg-gray-800 flex items-center justify-center"
                    style={{
                      alignItems: preset.style.verticalPosition === 100 ? 'flex-end' : preset.style.verticalPosition === 50 ? 'center' : 'flex-start',
                    }}
                  >
                    <p
                      className={`p-2 ${getAnimationClass(preset.style.animation)}`}
                      style={{
                        fontFamily: preset.style.fontFamily,
                        fontSize: `${preset.style.fontSize / 2}px`,
                        color: preset.style.color,
                        backgroundColor: preset.style.backgroundColor,
                        textAlign: preset.style.textAlign,
                        textShadow: preset.style.textShadow,
                        maxWidth: '90%',
                        textTransform: style.textTransform,
                      }}
                    >
                      Sample
                    </p>
                  </div>
                  <div className="p-2 bg-white">
                    <p className="text-sm font-medium text-gray-900">{preset.name}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Preview</h3>
            <div
              className="relative w-full h-40 bg-gray-800 rounded-lg overflow-hidden"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: style.textAlign === 'left' ? 'flex-start' : style.textAlign === 'right' ? 'flex-end' : 'center',
              }}
            >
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
                  transform: style.randomRotation ? `rotate(${Math.sin(Date.now() * 0.001) * 5}deg)` : 'none',
                  transition: 'all 0.3s ease-in-out',
                  ...(style.textOutline === 'outline' ? {
                    WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                    textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                  } : {}),
                }}
              >
                Sample subtitle text
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getAnimationClass(animation) {
  switch (animation) {
    case 'fadeIn':
      return 'animate-fadeIn';
    case 'slideIn':
      return 'animate-slideIn';
    case 'bounce':
      return 'animate-bounce';
    case 'zoomIn':
      return 'animate-zoomIn';
    case 'rotateIn':
      return 'animate-rotateIn';
    case 'flipIn':
      return 'animate-flipIn';
    case 'shakeX':
      return 'animate-shakeX';
    case 'shakeY':
      return 'animate-shakeY';
    case 'rubberBand':
      return 'animate-rubberBand';
    case 'swing':
      return 'animate-swing';
    case 'tada':
      return 'animate-tada';
    case 'wobble':
      return 'animate-wobble';
    case 'jello':
      return 'animate-jello';
    case 'glitch':
      return 'animate-glitch';
    case 'typewriter':
      return 'animate-typewriter';
    case 'neonPulse':
      return 'animate-neonPulse';
    case 'holographic':
      return 'animate-holographic';
    case 'liquidFill':
      return 'animate-liquidFill';
    case 'matrixRain':
      return 'animate-matrixRain';
    case 'electricShock':
      return 'animate-electricShock';
    case 'origami':
      return 'animate-origami';
    case 'smokeReveal':
      return 'animate-smokeReveal';
    case 'pixelate':
      return 'animate-pixelate';
    case 'glitchSlice':
      return 'animate-glitchSlice';
    case 'dimensionalShift':
      return 'animate-dimensionalShift';
    case 'kaleidoscope':
      return 'animate-kaleidoscope';
    case 'gravitationalPull':
      return 'animate-gravitationalPull';
    case 'blackHole':
      return 'animate-blackHole';
    case 'magicSpell':
      return 'animate-magicSpell';
    case 'timeMachine':
      return 'animate-timeMachine';
    case 'quantumFluctuation':
      return 'animate-quantumFluctuation';
    case 'cosmicExpansion':
      return 'animate-cosmicExpansion';
    case 'neuralNetwork':
      return 'animate-neuralNetwork';
    case 'blurIn':
      return 'animate-blurIn';
    case 'splitColor':
      return 'animate-splitColor';
    case 'textShadowPop':
      return 'animate-textShadowPop';
    case 'floatUp':
      return 'animate-floatUp';
    case 'rotateScale':
      return 'animate-rotateScale';
    case 'letterSpacing':
      return 'animate-letterSpacing';
    case 'textStroke':
      return 'animate-textStroke';
    case 'rainbowText':
      return 'animate-rainbowText';
    case 'glowPulse':
      return 'animate-glowPulse';
    case 'wavyText':
      return 'animate-wavyText';
    case 'perspectiveFlip':
      return 'animate-perspectiveFlip';
    case 'bounceLetters':
      return 'animate-bounceLetters';
    case 'rotateLetters':
      return 'animate-rotateLetters';
    case 'flickerText':
      return 'animate-flickerText';
    case 'textRise':
      return 'animate-textRise';
    case 'splitLines':
      return 'animate-splitLines';
    case 'gradientWave':
      return 'animate-gradientWave';
    case 'morphText':
      return 'animate-morphText';
    case 'glitchText':
      return 'animate-glitchText';
    case 'fractalize':
      return 'animate-fractalize';
    case 'liquidMetal':
      return 'animate-liquidMetal';
    case 'plasmaWave':
      return 'animate-plasmaWave';
    case 'quantumTunnel':
      return 'animate-quantumTunnel';
    case 'chromaticAberration':
      return 'animate-chromaticAberration';
    case 'dimensionalRift':
      return 'animate-dimensionalRift';
    case 'neuralPulse':
      return 'animate-neuralPulse';
    case 'fracturedReality':
      return 'animate-fracturedReality';
    case 'timeDilation':
      return 'animate-timeDilation';
    case 'quantumEntanglement':
      return 'animate-quantumEntanglement';
    case 'cosmicNebula':
      return 'animate-cosmicNebula';
    case 'realityGlitch':
      return 'animate-realityGlitch';
    case 'energyFlux':
      return 'animate-energyFlux';
    case 'gravitationalLens':
      return 'animate-gravitationalLens';
    case 'particleAcceleration':
      return 'animate-particleAcceleration';
    case 'wormholeTraversal':
      return 'animate-wormholeTraversal';
    case 'quantumSuperposition':
      return 'animate-quantumSuperposition';
    case 'holographicProjection':
      return 'animate-holographicProjection';
    case 'tesseractUnfolding':
      return 'animate-tesseractUnfolding';
    case 'singularityCollapse':
      return 'animate-singularityCollapse';
    default:
      return '';
  }
}