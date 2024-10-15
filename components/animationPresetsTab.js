import React from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { getAnimationClass } from '../utils/animationUtils';

export default function AnimationPresetsTab({
  animations,
  currentPage,
  itemsPerPage,
  handleAnimationPresetSelection,
  selectedAnimationPreset,
  handlePrevPage,
  handleNextPage,
  style,
}) {
  return (
    <div className="relative">
      <div className="w-full relative">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 p-6">
          {animations
            .slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)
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
                    className={`text-sm font-medium ${
                      selectedAnimationPreset === preset.name
                        ? 'text-indigo-600'
                        : ''
                    }`}
                  >
                    {preset.name}
                  </p>
                </div>
              </div>
            ))}
        </div>
        
        <button
          onClick={handlePrevPage}
          disabled={currentPage === 0}
          className="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 rounded-full custom-bg-2 text- disabled:opacity-50 z-10"
          style={{ transform: 'translateY(-50%)' }}
        >
          <FiChevronLeft size={24} />
        </button>
        
        <button
          onClick={handleNextPage}
          disabled={
            currentPage === Math.floor((animations.length - 1) / itemsPerPage)
          }
          className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 rounded-full custom-bg-2 text- disabled:opacity-50 z-10"
          style={{ transform: 'translateY(-50%)' }}
        >
          <FiChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}
