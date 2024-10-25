import React from 'react';

export default function VideoGenerationControls({ 
  isGenerating, 
  progress, 
  showGenerateButton, 
  onGenerate, 
  onCancel, 
  error 
}) {
  return (
    <div className="space-y-4 flex flex-col items-center w-full">
      {!isGenerating && showGenerateButton && (
        <button
          onClick={onGenerate}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          Generate Video
        </button>
      )}
      {isGenerating && (
        <div className="w-full">
          <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
            <div
              className="bg-blue-600 h-2.5 rounded-full"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <button
            onClick={onCancel}
            className="mt-2 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200"
          >
            Cancel
          </button>
        </div>
      )}
      {error && <div className="text-red-500">{error}</div>}
    </div>
  );
}
