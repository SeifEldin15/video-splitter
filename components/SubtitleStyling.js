import React, { useState, useEffect, useRef } from 'react';
import { animations } from '../utils/animations';
import { presets } from '../utils/presets';

import {
  FiType,
  FiSliders,
  FiGrid,
} from 'react-icons/fi';

import CustomTab from './CustomTab';
import PresetsTab from './PresetsTab';
import AnimationPresetsTab from './animationPresetsTab';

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
  const itemsPerPage = 12; // Adjust this number based on your layout preferences
  const presetsItemsPerPage = 12; // Number of presets per page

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
      hasEmoji: state?.style?.hasEmoji || false,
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

  const [hasEmoji, setHasEmoji] = useState(false);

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
    const newState = { style: { ...style } };
    setState(newState);
    setSubtitleStyle({ ...style });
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
    'Courier New',
    'Bungee',
    'Luckiest Guy',
    'Arial Black',
    'Erica One',
    'Montserrat',
    'Montserrat Thin',
    
    'Montserrat Black',
    'Montserrat Bold',
    'Bodoni Moda',
    'Bookman Old Style',
    'Comic Sans MS',
    'Georgia',
    'Helvetica',
    'Impact',
    'Palatino Linotype',
    'sigmar',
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
            {/* <option value="animationPresets">Animation Presets</option> */}
          </select>
        </div>
        <div className="hidden sm:block">
          <div className="border-b custom-border2">
            <nav className="-mb-px flex justify-between items-center" aria-label="Tabs">
              <div className="flex space-x-8">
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
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm">Emojis?</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={style.hasEmoji}
                    onChange={(e) => {
                      const newStyle = {
                        ...style,
                        hasEmoji: e.target.checked
                      };
                      setStyle(newStyle);
                      setSubtitleStyle(newStyle);
                      console.log('SubtitleStyling - hasEmoji changed to:', e.target.checked);
                    }}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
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
              subtitles={subtitles}      
              setSubtitles={setSubtitles}   
            />
          )}
          {activeTab === 'animationPresets' && (
            <AnimationPresetsTab
              animations={animations}
              currentPage={currentPage}
              itemsPerPage={itemsPerPage}
              handleAnimationPresetSelection={handleAnimationPresetSelection}
              selectedAnimationPreset={selectedAnimationPreset}
              handlePrevPage={handlePrevPage}
              handleNextPage={handleNextPage}
              style={style}
            />
          )}

        </div>
      </div>
    </div>
  );
}
