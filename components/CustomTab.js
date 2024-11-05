import React, { useState, useRef, useEffect } from 'react';
import { ChromePicker } from 'react-color';
import SubtitleEditor from './SubtitleEditor';
import { fontFamilies, textCaseOptions } from '../utils/styleConstants';
import { animations } from '../utils/animations';
import Draggable from 'react-draggable';

import { FiAlignLeft, FiAlignCenter, FiAlignRight } from 'react-icons/fi';

export default function CustomTab({
  style,
  handleStyleChange,
  subtitles,
  setSubtitles,
}) {
  const [showTextColorPicker, setShowTextColorPicker] = useState(false);
  const [showBgColorPicker, setShowBgColorPicker] = useState(false);
  const [showOutlineColorPicker, setShowOutlineColorPicker] = useState(false);
  const [showShadowColorPicker, setShowShadowColorPicker] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [srtContent, setSrtContent] = useState('');

  const textColorPickerRef = useRef(null);
  const bgColorPickerRef = useRef(null);
  const outlineColorPickerRef = useRef(null);
  const shadowColorPickerRef = useRef(null);

  // Replace the shadows state with a shadow strength multiplier
  const [shadowStrength, setShadowStrength] = useState(1);

  // Modify the updateTextShadow function to use both color and strength
  const updateTextShadow = () => {
    const shadowColor = style.shadowColor || style.color || '#FFFFFF';
    const newTextShadow = `
      0 0 ${0 * shadowStrength}px ${shadowColor},
      0 0 ${0 * shadowStrength}px ${shadowColor},
      0 0 ${0 * shadowStrength}px ${shadowColor},
      0 0 ${0 * shadowStrength}px ${shadowColor}
    `;
    handleStyleChange('textShadow', newTextShadow);
  };

  // New state to manage the visibility of color pickers
  const [colorPickersVisible, setColorPickersVisible] = useState({});

  // Function to handle clicks outside of the color pickers
  const handleClickOutside = (event) => {
    if (
      textColorPickerRef.current &&
      !textColorPickerRef.current.contains(event.target)
    ) {
      setColorPickersVisible((prev) => ({ ...prev, text: false }));
    }
    if (
      bgColorPickerRef.current &&
      !bgColorPickerRef.current.contains(event.target)
    ) {
      setColorPickersVisible((prev) => ({ ...prev, bg: false }));
    }
    if (
      outlineColorPickerRef.current &&
      !outlineColorPickerRef.current.contains(event.target)
    ) {
      setColorPickersVisible((prev) => ({ ...prev, outline: false }));
    }
    if (
      shadowColorPickerRef.current &&
      !shadowColorPickerRef.current.contains(event.target)
    ) {
      setColorPickersVisible((prev) => ({ ...prev, shadow: false }));
    }
  };

  // Add event listener for clicks outside
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Add default values for outline
  useEffect(() => {
    if (style.textOutline === undefined) {
      handleStyleChange('textOutline', 'outline');
      handleStyleChange('textOutlineColor', '#000000');
      handleStyleChange('textOutlineWidth', 10);
    }
  }, []);

  // Add new state for multiple color pickers
  const [colorPickerCount, setColorPickerCount] = useState(1);
  const [activeColors, setActiveColors] = useState(['#FFFFFF']);

  // Add useEffect to handle preset-specific color picker setup
  useEffect(() => {
    switch (style.animation) {
      case 'GreenToRedPair':
        setColorPickerCount(2);
        setActiveColors(style.alternateColors || ['#11FF21', '#f4310b']);
        break;
      case 'HormoziViralSentence':
      case 'HormoziViralWord':
      
        setColorPickerCount(3);
        setActiveColors(style.alternateColors || ['#30FF30', 'red', 'yellow']);
        break;
        case 'HormoziViralSentence4':
      case 'HormoziViralSentence2':
        setColorPickerCount(4);
        setActiveColors(style.alternateColors || ['#65FE08', '#F22E19', '#1DE0FE', '#FFFF00']);
        break;
      case 'Wavycolors':
        setColorPickerCount(4);
        setActiveColors(style.alternateColors || ['#30FF30', 'red', 'yellow', 'white']);
        break;
      default:
        setColorPickerCount(1);
        setActiveColors([style.color || '#FFFFFF']);
    }
  }, [style.animation, style.alternateColors, style.color]);

  // Modify the color picker onChange handler
  const handleColorChange = (color, index) => {
    const newColors = [...activeColors];
    newColors[index] = color.hex;
    setActiveColors(newColors);

    // Handle different animations
    switch (style.animation) {
      case 'GreenToRedPair':
      case 'HormoziViralSentence':
      case 'HormoziViralWord':
      case 'HormoziViralSentence2':
      case 'HormoziViralSentence4':
      case 'Wavycolors':
      case 'Quickfox':
      case 'Quickfox4':
      case 'quickfox5':
        handleStyleChange('alternateColors', newColors);
        break;
      default:
        handleStyleChange('color', color.hex);
    }
  };

  // Add new state for shadow color pickers
  const [shadowPickerCount, setShadowPickerCount] = useState(2);
  const [activeShadowColors, setActiveShadowColors] = useState(['#11FF21', '#f4310b']);

  // Update useEffect to handle shadow colors for both animations
  useEffect(() => {
    switch (style.animation) {
      case 'GreenToRedPair':
        setShadowPickerCount(2);
        setActiveShadowColors(style.alternateShadowColors || ['#11FF21', '#f4310b']);
        break;
      case 'HormoziViralSentence':
        setShadowPickerCount(3);
        setActiveShadowColors(style.alternateShadowColors || ['#30FF30', '#30FF30', '#30FF30']);
        break;
      case 'HormoziViralWord':
        setShadowPickerCount(3);
        setActiveShadowColors(style.alternateShadowColors || ['#30FF30', 'red', 'yellow']);
        break;
      case 'HormoziViralSentence4':
      case 'HormoziViralSentence2':
        setShadowPickerCount(4);
        setActiveShadowColors(style.alternateShadowColors || ['#65FE08', '#F22E19', '#1DE0FE', '#FFFF00']);
        break;
      case 'Wavycolors':
        setShadowPickerCount(4);
        setActiveShadowColors(style.alternateShadowColors || ['#30FF30', 'red', 'yellow', 'white']);
        break;
      default:
        setShadowPickerCount(1);
        setActiveShadowColors([style.shadowColor || '#FFFFFF']);
    }
  }, [style.animation, style.alternateShadowColors, style.shadowColor]);

  // Add handler for shadow color changes
  const handleShadowColorChange = (color, index) => {
    const newColors = [...activeShadowColors];
    newColors[index] = color.hex;
    setActiveShadowColors(newColors);

    switch (style.animation) {
      case 'GreenToRedPair':
      case 'HormoziViralSentence':
      case 'HormoziViralWord':
      case 'HormoziViralSentence2':
      case 'HormoziViralSentence4':
      case 'Wavycolors':
        handleStyleChange('alternateShadowColors', newColors);
        break;
      default:
        handleStyleChange('shadowColor', color.hex);
    }
  };

  return (
    <div className="space-y-10">
      <div className="custom-border p-6 rounded-lg shadow-inner">
        <h4 className="text-xl font-semibold mb-6">Text Appearance</h4>
        {/* <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Add Emojis 👋
        </button> */}

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-800 rounded-lg shadow-lg w-11/12 md:w-2/3 lg:w-1/2 h-3/4 p-6 relative flex flex-col">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-3 right-3 text-red-500 hover:text-red-700"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>

              <h2 className="text-2xl font-semibold mb-4">Edit Subtitles</h2>
              <div className="flex-grow overflow-y-auto">
                <SubtitleEditor
                  subtitles={subtitles}
                  setSubtitles={setSubtitles}
                  setSrtContent={setSrtContent}
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-10">
          <div className="space-y-2">
            <label htmlFor="font-size" className="block text-sm font-medium ">
              Font Size
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                id="font-size"
                min="12"
                max="60"
                value={style.fontSize}
                onChange={(e) =>
                  handleStyleChange('fontSize', parseInt(e.target.value))
                }
                className="flex-grow range-slider "
              />
              <span className="w-16 text-center  custom-border rounded-md py-2 text-sm">
                {style.fontSize}px
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="font-family" className="block text-sm font-medium ">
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
                  <option key={font} value={font} style={{ fontFamily: font }}>
                    {font}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="text-color" className="block text-sm font-medium">
              Text Color{colorPickerCount > 1 ? 's' : ''}
            </label>
            {Array.from({ length: colorPickerCount }).map((_, index) => (
              <div key={index} className="relative mb-4" ref={textColorPickerRef}>
                <button
                  type="button"
                  className="relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 sm:text-sm"
                  onClick={() =>
                    setColorPickersVisible((prev) => ({
                      ...prev,
                      [`text${index}`]: !prev[`text${index}`],
                    }))
                  }
                >
                  <span className="flex items-center">
                    <span
                      className="h-6 w-6 rounded-full mr-3"
                      style={{ backgroundColor: activeColors[index] }}
                    ></span>
                    <span className="block truncate">
                      {colorPickerCount > 1 ? `Color ${index + 1}: ` : ''}
                      {activeColors[index]}
                    </span>
                  </span>
                </button>
                {colorPickersVisible[`text${index}`] && (
                  <div className="absolute z-10 mt-2">
                    <ChromePicker
                      color={activeColors[index]}
                      onChange={(color) => handleColorChange(color, index)}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <label htmlFor="text-case" className="block text-sm font-medium ">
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
        <h4 className="text-xl font-semibold mb-6">Text Effects</h4>
        <div className="flex flex-col gap-10">
          {/* <button
            onClick={() => setIsShadowModalOpen(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 max-w-[250px]"
          >
            Advanced Shadow Settings
          </button> */}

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
                <div className="mt-1 relative" ref={outlineColorPickerRef}>
                  <button
                    type="button"
                    className=" relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1   sm:text-sm"
                    onClick={() =>
                      setColorPickersVisible((prev) => ({
                        ...prev,
                        outline: !prev.outline,
                      }))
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
                  {colorPickersVisible.outline && (
                    <div className="absolute z-10 mt-2">
                      <ChromePicker
                        color={style.textOutlineColor}
                        onChange={(color) =>
                          handleStyleChange('textOutlineColor', color.hex)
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
        <h4 className="text-xl font-semibold  mb-6">Layout & Background</h4>
        <div className="flex flex-col gap-10">
          <div className="space-y-2">
            <label className="block text-sm font-medium ">Text Alignment</label>
            <div className="flex rounded-md shadow-sm">
              <button
                type="button"
                onClick={() => handleStyleChange('textAlign', 'left')}
                className={`${
                  style.textAlign === 'left' ? 'custom-bg-2 text-' : ' '
                } relative flex-1 inline-flex items-center justify-center px-4 py-2  custom-border text-sm font-medium`}
              >
                <FiAlignLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange('textAlign', 'center')}
                className={`${
                  style.textAlign === 'center' ? 'custom-bg-2 text-' : ' '
                } relative flex-1 inline-flex items-center justify-center px-4 py-2 custom-border text-sm font-medium `}
              >
                <FiAlignCenter className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => handleStyleChange('textAlign', 'right')}
                className={`${
                  style.textAlign === 'right' ? 'custom-bg-2 text-' : ' '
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
            <label htmlFor="bg-color" className="block text-sm font-medium ">
              Background Color
            </label>
            <div className="relative" ref={bgColorPickerRef}>
              <button
                type="button"
                className="relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 sm:text-sm"
                onClick={() =>
                  setColorPickersVisible((prev) => ({ ...prev, bg: !prev.bg }))
                }
              >
                <span className="flex items-center">
                  <span
                    className="h-6 w-6 rounded-full mr-3"
                    style={{ 
                      backgroundColor: style.backgroundColor || 'transparent',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)'
                    }}
                  ></span>
                  <span className="block truncate">
                    {style.backgroundColor || 'Transparent'}
                  </span>
                </span>
              </button>
              {colorPickersVisible.bg && (
                <div className="absolute z-10 mt-2">
                  <ChromePicker
                    color={style.backgroundColor ? {
                      r: parseInt(style.backgroundColor.split('(')[1].split(',')[0]),
                      g: parseInt(style.backgroundColor.split(',')[1]),
                      b: parseInt(style.backgroundColor.split(',')[2]),
                      a: parseFloat(style.backgroundColor.split(',')[3]) || 1
                    } : { r: 0, g: 0, b: 0, a: 1 }}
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
        <h4 className="text-xl font-semibold  mb-6">Animation & Effects</h4>
        <div className="flex flex-col gap-6">
          <div className="space-y-2">
            <label htmlFor="animation2" className="block text-sm font-medium ">
              Animation
            </label>
            <select
              id="animation2"
              value={style.animation2 || 'none'}
              onChange={(e) => handleStyleChange('animation2', e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none sm:text-sm rounded-md"
            >
              <option value="none">None</option>
              {animations.map((anim) => (
                <option key={anim.value} value={anim.value}>
                  {anim.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="custom-border p-6 rounded-lg shadow-inner">
        <h4 className="text-xl font-semibold mb-6">Shadow Settings</h4>
        <div className="space-y-4">
          {Array.from({ length: shadowPickerCount }).map((_, index) => (
            <div key={index} className="space-y-2">
              <label className="block text-sm font-medium">
                Shadow Color {shadowPickerCount > 1 ? `${index + 1}` : ''}
              </label>
              <div className="relative" ref={shadowColorPickerRef}>
                <button
                  type="button"
                  className="relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 sm:text-sm"
                  onClick={() =>
                    setColorPickersVisible((prev) => ({
                      ...prev,
                      [`shadow${index}`]: !prev[`shadow${index}`],
                    }))
                  }
                >
                  <span className="flex items-center">
                    <span
                      className="h-6 w-6 rounded-full mr-3"
                      style={{
                        backgroundColor: activeShadowColors[index],
                      }}
                    ></span>
                    <span className="block truncate">
                      {activeShadowColors[index]}
                    </span>
                  </span>
                </button>
                {colorPickersVisible[`shadow${index}`] && (
                  <div className="absolute z-10 mt-2">
                    <ChromePicker
                      color={activeShadowColors[index]}
                      onChange={(color) => handleShadowColorChange(color, index)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          
          <div className="space-y-2">
            <label className="block text-sm font-medium">
              Shadow Strength
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={shadowStrength}
                onChange={(e) => {
                  const newStrength = parseFloat(e.target.value);
                  setShadowStrength(newStrength);
                  handleStyleChange('shadowStrength', newStrength);
                  updateTextShadow();
                }}
                className="flex-grow range-slider"
              />
              <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                {shadowStrength.toFixed(1)}x
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
