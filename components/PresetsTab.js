import React, { useRef } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getAnimationClass } from '../utils/animationUtils';

import ProcessSRT from './ProcessSRT';

const PresetsTab = ({ presets, presetsCurrentPage, presetsItemsPerPage, handlePresetSelection, selectedPreset, handlePresetsPrevPage, handlePresetsNextPage, subtitles, setSubtitles }) => {
  const videoRefs = useRef({});

  const handleMouseEnter = (videoRef) => {
    if (videoRef) {
      videoRef.play().catch(e => console.log("Play prevented:", e));
    }
  };

  const handleMouseLeave = (videoRef) => {
    if (videoRef) {
      videoRef.pause();
      videoRef.currentTime = 0;
    }
  };

  const renderPresetVideo = (preset) => {
    return (
      <video 
        ref={el => videoRefs.current[preset.name] = el}
        className="w-full h-full object-contain"
        style={{
          transform: 'scale(1.5)'
        }}
        muted
        loop
        playsInline
      >
        <source src={`/presets/${preset.name}.mp4`} type="video/mp4" />
        Your browser does not support the video tag.
      </video>
    );
  };

  const handlePresetClick = (preset) => {
    const presetWithAnimation2 = {
      ...preset,
      style: {
        ...preset.style,
        animation2: preset.style.animation2 || 'none'
      }
    };
    handlePresetSelection(presetWithAnimation2);
  };

  return (
    <div className="relative">
      <ProcessSRT 
        subtitles={subtitles} 
        setSubtitles={setSubtitles} 
        preset={selectedPreset ? presets.find(p => p.name === selectedPreset) : null}
      />
      
      <div className="flex items-center">
        <div className="w-full relative">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-5">
            {presets
              .slice(
                presetsCurrentPage * presetsItemsPerPage,
                (presetsCurrentPage + 1) * presetsItemsPerPage
              )
              .map((preset) => (
                <div
                  key={preset.name}
                  className={`p-2 cursor-pointer custom-border rounded-lg overflow-hidden box-custom-shadow duration-300 ${
                    selectedPreset === preset.name ? 'ring-2 custom-border' : ''
                  }`}
                  onClick={() => handlePresetClick(preset)}
                  onMouseEnter={() => handleMouseEnter(videoRefs.current[preset.name])}
                  onMouseLeave={() => handleMouseLeave(videoRefs.current[preset.name])}
                >
                  <div className="h-24 bg-gray-800 relative overflow-hidden">
                    {renderPresetVideo(preset)}
                  </div>
                  <div className="p-1">
                    <p className={`text-sm font-medium ${
                      selectedPreset === preset.name ? 'text-indigo-600' : ''
                    }`}>
                      {preset.displayName}
                    </p>
                  </div>
                </div>
              ))}
          </div>
          
          <button
            onClick={handlePresetsPrevPage}
            disabled={presetsCurrentPage === 0}
            className="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 rounded-full custom-bg-2 text- disabled:opacity-50 z-10"
            style={{ transform: 'translateY(-50%) ' }}
          >
            <FiChevronLeft size={24} />
          </button>
          
          <button
            onClick={handlePresetsNextPage}
            disabled={
              presetsCurrentPage ===
              Math.floor((presets.length - 1) / presetsItemsPerPage)
            }
            className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 rounded-full custom-bg-2 text- disabled:opacity-50 z-10"
            style={{ transform: 'translateY(-50%) ' }}
          >
            <FiChevronRight size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresetsTab;
