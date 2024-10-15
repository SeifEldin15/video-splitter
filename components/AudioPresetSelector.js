import React from 'react';
import { FiMusic } from 'react-icons/fi';
import { audioPresets } from '../utils/audioPresets';

export default function AudioPresetSelector({ selectedAudio, onSelectAudio }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">
        Select Audio Preset
      </label>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {audioPresets.map((audio) => (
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
    </div>
  );
}