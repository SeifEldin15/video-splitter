import React, { useState, useEffect, useRef } from 'react';
import { getAnimationClass } from '../utils/animationUtils';
import { animations } from '../utils/animations';
import { presets } from '../utils/presets';
import {
  QuickFox1,
  HormoziViralText,
  HormoziViralWord,
  Wavycolors,
  HormoziViralSentence2,
  Girlboss,
  QuickFox4,
  Quickfox3,
  TrendingAli,
  GreenToRedPair,
  GreenToRed,
  ImanAds,
} from '../utils/presetAnimationsJs/presetAnimationsJs';

import {
  FiChevronLeft,
  FiChevronRight,
  FiType,
  FiSliders,
  FiGrid,
} from 'react-icons/fi';

import CustomTab from './CustomTab';
import PresetsTab from './PresetsTab';

const textCaseOptions = [
  { name: 'As-is', value: 'none' },
  { name: 'Uppercase', value: 'uppercase' },
  { name: 'Lowercase', value: 'lowercase' },
];

export default function SubtitleStyling({
  videoData,
  subtitles,
  setSubtitleStyle,
  setSubtitles,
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
      fontSize: 24,
      textTransform: 'none',
      randomRotation: false,
      zoom: false,
      textOutline: 'none',
      textOutlineColor: '#000000',
      textOutlineWidth: 1,
      verticalPosition: 50,
      fontFamily: 'Luckiest Guy',
      bold: false,
      italic: false,
      underline: false,
      strikeOut: false,
      shadowColor: '#000000',
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      shadowBlur: 0,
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

  const [showShadowColorPicker, setShowShadowColorPicker] = useState(false);
const shadowColorPickerRef = useRef(null);

  const textColorPickerRef = useRef(null);
  const bgColorPickerRef = useRef(null);
  const outlineColorPickerRef = useRef(null);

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
      if (
        shadowColorPickerRef.current &&
        !shadowColorPickerRef.current.contains(event.target)
      ) {
        setShowShadowColorPicker(false);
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

  const fontFamilies = [
    'Garamond',
    'Courier',
    'Bungee',
    'Segoe UI Emoji',
    'NotoColorEmoji',
    'OpenSansEmoji',
    'Luckiest Guy',
    'ArialBlack',
    'BookmanOldStyle',
    'ComicSansMS',
    'Georgia',
    'Helvetica',
    'Impact',
    'Palatino',
    'Sigma',
    'Sora',
  ];

  const handleMouseMove = (event) => {
    const { clientX, clientY } = event;
    setBgPos({ x: clientX, y: clientY });
  };
  const [srtContent, setSrtContent] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal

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
            <CustomTab
              style={style}
              handleStyleChange={handleStyleChange}
              subtitles={subtitles}
              setSubtitles={setSubtitles}
            />
          )}
          {activeTab === 'presets' && (
            <PresetsTab
              presets={presets}
              presetsCurrentPage={presetsCurrentPage}
              presetsItemsPerPage={presetsItemsPerPage}
              handlePresetSelection={handlePresetSelection}
              selectedPreset={selectedPreset}
              handlePresetsPrevPage={handlePresetsPrevPage}
              handlePresetsNextPage={handlePresetsNextPage}
            />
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
              {(() => {
                const AnimationComponent = {
                  HormoziViralText,
                  quickfox: QuickFox1,
                  Quickfox3: Quickfox3,

                  Wavycolors,
                  HormoziViralSentence2,
                  Girlboss,
                  quickfox4: QuickFox4,
                  TrendingAli,
                  GreenToRedPair,
                  GreenToRed,
                }[style.animation];

                if (AnimationComponent) {
                  return (
                    <AnimationComponent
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
                        ...(style.textOutline === 'outline'
                          ? {
                              WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                              textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                            }
                          : {}),
                      }}
                    />
                  );
                }

                // Default preview for non-animated styles
                return (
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
                      ...(style.textOutline === 'outline'
                        ? {
                            WebkitTextStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                            textStroke: `${style.textOutlineWidth}px ${style.textOutlineColor}`,
                          }
                        : {}),
                    }}
                  >
                    Sample Text
                  </p>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}