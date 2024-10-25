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

  // Replace the single shadow state with an array of shadows
  const [shadows, setShadows] = useState([
    {
      offsetX: style.shadowOffsetX || 0,
      offsetY: style.shadowOffsetY || 0,
      blur: style.shadowBlur || 0,
      color: style.shadowColor || 'rgba(0, 0, 0, 0.75)',
    },
  ]);

  // Add a state to keep track of the currently selected shadow
  const [selectedShadowIndex, setSelectedShadowIndex] = useState(0);

  // Modify the updateTextShadow function to handle multiple shadows
  const updateTextShadow = () => {
    const newTextShadow = shadows
      .map(
        (shadow) =>
          `${shadow.offsetX}px ${shadow.offsetY}px ${shadow.blur}px ${shadow.color}`
      )
      .join(', ');
    handleStyleChange('textShadow', newTextShadow);
  };

  // Modify the parseTextShadow function to handle multiple shadows
  const parseTextShadow = (textShadow) => {
    return textShadow
      .split(', ')
      .map((shadow) => {
        const parts = shadow.trim().split(' ');
        if (parts.length >= 4) {
          return {
            offsetX: parseInt(parts[0]),
            offsetY: parseInt(parts[1]),
            blur: parseInt(parts[2]),
            color: parts.slice(3).join(' '),
          };
        }
        return null;
      })
      .filter(Boolean);
  };

  // Update the useEffect hook
  useEffect(() => {
    if (style.textShadow) {
      const parsedShadows = parseTextShadow(style.textShadow);
      if (parsedShadows.length > 0) {
        setShadows(parsedShadows);
      }
    }
  }, [style.textShadow]);

  // New state to manage the visibility of color pickers
  const [colorPickersVisible, setColorPickersVisible] = useState({
    text: false,
    bg: false,
    outline: false,
    shadow: false, // Added shadow color picker visibility
  });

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
      setColorPickersVisible((prev) => ({ ...prev, shadow: false })); // Close shadow color picker
    }
  };

  // Add event listener for clicks outside
  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const [isShadowModalOpen, setIsShadowModalOpen] = useState(false);

  // Add default values for outline
  useEffect(() => {
    if (style.textOutline === undefined) {
      handleStyleChange('textOutline', 'outline');
      handleStyleChange('textOutlineColor', '#000000');
      handleStyleChange('textOutlineWidth', 10);
    }
  }, []);

  return (
    <div className="space-y-10">
      <div className="custom-border p-6 rounded-lg shadow-inner">
        <h4 className="text-xl font-semibold mb-6">Text Appearance</h4>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Add Emojis 👋
        </button>

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-800 rounded-lg shadow-lg w-11/12 md:w-2/3 lg:w-1/2 h-3/4 p-6 relative flex flex-col">
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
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
            <label htmlFor="text-color" className="block text-sm font-medium ">
              Text Color
            </label>
            <div className="relative" ref={textColorPickerRef}>
              <button
                type="button"
                className=" relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1   sm:text-sm"
                onClick={() =>
                  setColorPickersVisible((prev) => ({
                    ...prev,
                    text: !prev.text,
                  }))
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
              {colorPickersVisible.text && (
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

          {/* New options */}
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  checked={style.bold}
                  onChange={(e) => handleStyleChange('bold', e.target.checked)}
                  className="form-checkbox h-5 w-5 text-blue-600"
                />
                <span className="ml-2">Bold</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  checked={style.italic}
                  onChange={(e) =>
                    handleStyleChange('italic', e.target.checked)
                  }
                  className="form-checkbox h-5 w-5 text-blue-600"
                />
                <span className="ml-2">Italic</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  checked={style.underline}
                  onChange={(e) =>
                    handleStyleChange('underline', e.target.checked)
                  }
                  className="form-checkbox h-5 w-5 text-blue-600"
                />
                <span className="ml-2">Underline</span>
              </label>
              <label className="inline-flex items-center">
                <input
                  type="checkbox"
                  checked={style.strikeOut}
                  onChange={(e) =>
                    handleStyleChange('strikeOut', e.target.checked)
                  }
                  className="form-checkbox h-5 w-5 text-blue-600"
                />
                <span className="ml-2">StrikeOut</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div className="custom-border p-6 rounded-lg shadow-inner">
        <h4 className="text-xl font-semibold mb-6">Text Effects</h4>
        <div className="flex flex-col gap-10">
          <button
            onClick={() => setIsShadowModalOpen(true)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 max-w-[250px]"
          >
            Advanced Shadow Settings
          </button>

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
        <div className="flex justify-between flex-col md:flex-row lg:flex-row gap-10">
          <div className="space-y-2">
            <label htmlFor="animation" className="block text-sm font-medium ">
              Animation
            </label>
            <select
              id="animation"
              value={style.animation}
              onChange={(e) => handleStyleChange('animation', e.target.value)}
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none   sm:text-sm rounded-md"
            >
              {animations.map((anim) => (
                <option key={anim.value} value={anim.value}>
                  {anim.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isShadowModalOpen && (
        <Draggable handle=".modal-handle">
          <div
            className="fixed z-50 bg-gray-800 rounded-lg shadow-lg overflow-hidden custom-border"
            style={{ 
              width: 600, 
              height: 500, 
              top: '0%', 
              left: '20%', // Changed from '50%' to '20%'
              transform: 'translate(0, -50%)' // Changed from 'translate(-50%, -50%)'
            }}
          >
            <div className="modal-handle p-2 bg-gray-700 cursor-move flex justify-between items-center">
              <h2 className="text-xl font-semibold">Shadow Settings</h2>
              <button
                onClick={() => setIsShadowModalOpen(false)}
                className="text-gray-500 hover:text-gray-300"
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
            </div>
            <div className="p-6 overflow-y-auto" style={{ height: 'calc(100% - 40px)' }}>
              <div className="space-y-4">
                <h5 className="font-medium">Text Shadows</h5>

                {shadows.map((shadow, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <button
                      className={`px-2 py-1 rounded ${selectedShadowIndex === index ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                      onClick={() => setSelectedShadowIndex(index)}
                    >
                      Shadow {index + 1}
                    </button>
                    <button
                      className="px-2 py-1 bg-red-500 text-white rounded"
                      onClick={() => {
                        const newShadows = shadows.filter((_, i) => i !== index);
                        setShadows(newShadows);
                        updateTextShadow();
                        if (selectedShadowIndex >= newShadows.length) {
                          setSelectedShadowIndex(newShadows.length - 1);
                        }
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ))}

                <button
                  className="px-2 py-1 bg-green-500 text-white rounded"
                  onClick={() => {
                    setShadows([
                      ...shadows,
                      {
                        offsetX: 0,
                        offsetY: 0,
                        blur: 0,
                        color: 'rgba(0, 0, 0, 0.75)',
                      },
                    ]);
                    setSelectedShadowIndex(shadows.length);
                  }}
                >
                  Add Shadow
                </button>

                {shadows[selectedShadowIndex] && (
                  <>
                    <div className="space-y-2">
                      <label
                        htmlFor="shadow-color"
                        className="block text-sm font-medium"
                      >
                        Shadow Color
                      </label>
                      <div className="relative" ref={shadowColorPickerRef}>
                        <button
                          type="button"
                          className="relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 sm:text-sm"
                          onClick={() =>
                            setColorPickersVisible((prev) => ({
                              ...prev,
                              shadow: !prev.shadow,
                            }))
                          }
                        >
                          <span className="flex items-center">
                            <span
                              className="h-6 w-6 rounded-full mr-3"
                              style={{
                                backgroundColor: shadows[selectedShadowIndex].color,
                              }}
                            ></span>
                            <span className="block truncate">
                              {shadows[selectedShadowIndex].color}
                            </span>
                          </span>
                        </button>
                        {colorPickersVisible.shadow && (
                          <div className="absolute z-10 mt-2">
                            <ChromePicker
                              color={shadows[selectedShadowIndex].color}
                              onChange={(color) => {
                                const newShadows = [...shadows];
                                newShadows[selectedShadowIndex].color = color.hex;
                                setShadows(newShadows);
                                updateTextShadow();
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="shadow-offset-x"
                        className="block text-sm font-medium"
                      >
                        Shadow Offset X
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          id="shadow-offset-x"
                          min="-20"
                          max="20"
                          value={shadows[selectedShadowIndex].offsetX}
                          onChange={(e) => {
                            const newShadows = [...shadows];
                            newShadows[selectedShadowIndex].offsetX = parseInt(
                              e.target.value
                            );
                            setShadows(newShadows);
                            updateTextShadow();
                          }}
                          className="flex-grow range-slider"
                        />
                        <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                          {shadows[selectedShadowIndex].offsetX}px
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="shadow-offset-y"
                        className="block text-sm font-medium"
                      >
                        Shadow Offset Y
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          id="shadow-offset-y"
                          min="-20"
                          max="20"
                          value={shadows[selectedShadowIndex].offsetY}
                          onChange={(e) => {
                            const newShadows = [...shadows];
                            newShadows[selectedShadowIndex].offsetY = parseInt(
                              e.target.value
                            );
                            setShadows(newShadows);
                            updateTextShadow();
                          }}
                          className="flex-grow range-slider"
                        />
                        <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                          {shadows[selectedShadowIndex].offsetY}px
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label
                        htmlFor="shadow-blur"
                        className="block text-sm font-medium"
                      >
                        Shadow Blur
                      </label>
                      <div className="flex items-center space-x-4">
                        <input
                          type="range"
                          id="shadow-blur"
                          min="0"
                          max="20"
                          value={shadows[selectedShadowIndex].blur}
                          onChange={(e) => {
                            const newShadows = [...shadows];
                            newShadows[selectedShadowIndex].blur = parseInt(
                              e.target.value
                            );
                            setShadows(newShadows);
                            updateTextShadow();
                          }}
                          className="flex-grow range-slider"
                        />
                        <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                          {shadows[selectedShadowIndex].blur}px
                        </span>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </Draggable>
      )}
    </div>
  );
}
