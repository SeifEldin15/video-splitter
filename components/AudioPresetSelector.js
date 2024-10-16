import React, { useState } from 'react';
import { FiMusic, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { audioPresets } from '../utils/audioPresets';

export default function AudioPresetSelector({ selectedAudio, onSelectAudio }) {
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 4;

  const handlePrevPage = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(Math.floor((audioPresets.length - 1) / itemsPerPage), prev + 1));
  };

  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        Select Audio Preset
      </label>
      <div className="relative">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {audioPresets
            .slice(currentPage * itemsPerPage, (currentPage + 1) * itemsPerPage)
            .map((audio) => (
              <button
                key={audio.id}
                onClick={() => onSelectAudio(audio)}
                className={`p-4 border rounded-md text-center ${
                  selectedAudio === audio ? 'custom-border3' : 'custom-border'
                }`}
              >
                <FiMusic className="mx-auto h-8 w-8 custom-text-color2 mb-2" />
                <span className="text-sm font-medium">{audio.name}</span>
              </button>
            ))}
        </div>
        
        <button
          onClick={handlePrevPage}
          disabled={currentPage === 0}
          className="absolute left-0 top-1/2 transform -translate-y-1/2 p-2 rounded-full custom-bg-2 text- disabled:opacity-50 z-10"
          style={{ transform: 'translateY(-50%) translateX(-15px)' }}
        >
          <FiChevronLeft size={24} />
        </button>
        
        <button
          onClick={handleNextPage}
          disabled={currentPage === Math.floor((audioPresets.length - 1) / itemsPerPage)}
          className="absolute right-0 top-1/2 transform -translate-y-1/2 p-2 rounded-full custom-bg-2 text- disabled:opacity-50 z-10"
          style={{ transform: 'translateY(-50%) translateX(15px)' }}
        >
          <FiChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}
