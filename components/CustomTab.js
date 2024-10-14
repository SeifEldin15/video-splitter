import React, { useState, useRef, useEffect } from 'react';
import { ChromePicker } from 'react-color';
import SubtitleEditor from './SubtitleEditor';
import { fontFamilies, textCaseOptions } from '../utils/styleConstants';
import { animations } from '../utils/animations';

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

  // Add these new state variables
  const [shadowColor, setShadowColor] = useState(
    style.shadowColor || 'rgba(0, 0, 0, 0.75)'
  );
  const [shadowOffsetX, setShadowOffsetX] = useState(style.shadowOffsetX || 0);
  const [shadowOffsetY, setShadowOffsetY] = useState(style.shadowOffsetY || 0);
  const [shadowBlur, setShadowBlur] = useState(style.shadowBlur || 0);

  // Add this function to update the text shadow
  const updateTextShadow = () => {
    const newTextShadow = `${shadowOffsetX}px ${shadowOffsetY}px ${shadowBlur}px ${shadowColor}`;
    handleStyleChange('textShadow', newTextShadow);
  };

  // Add this function at the beginning of your component
  const parseTextShadow = (textShadow) => {
    const parts = textShadow.split(' ');
    if (parts.length >= 4) {
      return {
        shadowOffsetX: parseInt(parts[0]),
        shadowOffsetY: parseInt(parts[1]),
        shadowBlur: parseInt(parts[2]),
        shadowColor: parts.slice(3).join(' '),
      };
    }
    return null;
  };

  // In your component's main function, add this effect
  useEffect(() => {
    if (style.textShadow) {
      const parsedShadow = parseTextShadow(style.textShadow);
      if (parsedShadow) {
        setShadowOffsetX(parsedShadow.shadowOffsetX);
        setShadowOffsetY(parsedShadow.shadowOffsetY);
        setShadowBlur(parsedShadow.shadowBlur);
        setShadowColor(parsedShadow.shadowColor);
      }
    }
  }, [style.textShadow]);

  return (
    <div className="space-y-10">
      <div className="custom-border p-6 rounded-lg shadow-inner">
        <h4 className="text-xl font-semibold mb-6">Text Appearance</h4>
        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Edit Subtitles
        </button>

        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="bg-gray-800 rounded-lg shadow-lg w-11/12 md:w-2/3 lg:w-1/2 p-6 relative max-h-screen overflow-y-auto">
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
              <SubtitleEditor
                subtitles={subtitles}
                setSubtitles={setSubtitles}
                setSrtContent={setSrtContent}
              />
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
                max="50"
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
                onClick={() => setShowTextColorPicker(!showTextColorPicker)}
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
        <h4 className="text-xl font-semibold  mb-6">Text Effects</h4>
        <div className="flex flex-col gap-10">
          <div className="space-y-2">
            <label htmlFor="shadow-color" className="block text-sm font-medium">
              Shadow Color
            </label>
            <div className="relative" ref={shadowColorPickerRef}>
              <button
                type="button"
                className="relative w-full custom-border rounded-md shadow-sm pl-3 pr-10 py-2 text-left cursor-default focus:outline-none focus:ring-1 sm:text-sm"
                onClick={() => setShowShadowColorPicker(!showShadowColorPicker)}
              >
                <span className="flex items-center">
                  <span
                    className="h-6 w-6 rounded-full mr-3"
                    style={{ backgroundColor: shadowColor }}
                  ></span>
                  <span className="block truncate">{shadowColor}</span>
                </span>
              </button>
              {showShadowColorPicker && (
                <div className="absolute z-10 mt-2">
                  <ChromePicker
                    color={shadowColor}
                    onChange={(color) => {
                      setShadowColor(color.hex);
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
                value={shadowOffsetX}
                onChange={(e) => {
                  setShadowOffsetX(parseInt(e.target.value));
                  updateTextShadow();
                }}
                className="flex-grow range-slider"
              />
              <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                {shadowOffsetX}px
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
                value={shadowOffsetY}
                onChange={(e) => {
                  setShadowOffsetY(parseInt(e.target.value));
                  updateTextShadow();
                }}
                className="flex-grow range-slider"
              />
              <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                {shadowOffsetY}px
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="shadow-blur" className="block text-sm font-medium">
              Shadow Blur
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                id="shadow-blur"
                min="0"
                max="20"
                value={shadowBlur}
                onChange={(e) => {
                  setShadowBlur(parseInt(e.target.value));
                  updateTextShadow();
                }}
                className="flex-grow range-slider"
              />
              <span className="w-16 text-center custom-border rounded-md py-2 text-sm">
                {shadowBlur}px
              </span>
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
                <div className="mt-1 relative" ref={outlineColorPickerRef}>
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

          <div className="space-y-4">
            <div className="flex items-center">
              <input
                id="zoom"
                type="checkbox"
                checked={style.zoom}
                onChange={(e) => handleStyleChange('zoom', e.target.checked)}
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
  );
}
