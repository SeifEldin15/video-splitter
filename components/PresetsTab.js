import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getAnimationClass } from '../utils/animationUtils';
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
  quickfox5,
  HormoziViralSentence4
} from '../utils/presetAnimationsJs/presetAnimationsJs';

const PresetsTab = ({ presets, presetsCurrentPage, presetsItemsPerPage, handlePresetSelection, selectedPreset, handlePresetsPrevPage, handlePresetsNextPage }) => {
  const renderPresetName = (preset) => {
    const presetComponents = {
      'Hormozi Viral Sentence': HormoziViralText,
      'HormoziViralSentence2': HormoziViralSentence2,
      'Girlboss': Girlboss,
      'quickfox': QuickFox1,
      'Wavycolors': Wavycolors,
      'quickfox4': QuickFox4,
      'Quickfox3': Quickfox3,
      'TrendingAli': TrendingAli,
      'GreenToRedPair': GreenToRedPair,
      'GreenToRed': GreenToRed,
      'ImanAds': ImanAds,
      'quickfox5': quickfox5,
      'HormoziViralSentence4': HormoziViralSentence4,
      'HormoziViralWord': HormoziViralWord,
    };

    const PresetComponent = presetComponents[preset.name];
    if (PresetComponent) {
      return (
        <PresetComponent
          style={{
            ...preset.style,
            fontSize: `${parseInt(preset.style.fontSize) / 1.5}px`,
          }}
        >
          {preset.displayName}
        </PresetComponent>
      );
    }
    return (
      <span
        className={getAnimationClass(preset.style.animation)}
        style={{
          ...preset.style,
          fontSize: `${parseInt(preset.style.fontSize) / 1.5}px`,
        }}
      >
        Quick Brown Fox
      </span>
    );
  };

  return (
    <div className="relative">
      <div className="flex items-center">
        <div className="w-full relative">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4  p-5">
            {presets
              .slice(
                presetsCurrentPage * presetsItemsPerPage,
                (presetsCurrentPage + 1) * presetsItemsPerPage
              )
              .map((preset) => (
                <div
                  key={preset.name}
                  className={`cursor-pointer custom-border rounded-lg overflow-hidden box-custom-shadow duration-300 text-xl ${
                    selectedPreset === preset.name
                      ? 'ring-2 custom-border'
                      : ''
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
                    {renderPresetName(preset)}
                  </div>
                  <div className="p-2">
                    <p
                      className={`text-sm font-medium ${
                        selectedPreset === preset.name
                          ? 'text-indigo-600'
                          : ''
                      }`}
                    >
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
