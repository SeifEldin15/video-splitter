import React, { useState } from 'react';
import { SketchPicker } from 'react-color';
import { FiType, FiAlignLeft, FiAlignCenter, FiAlignRight } from 'react-icons/fi';

export default function SubtitleStyling({ videoData, subtitles, setSubtitleStyle }) {
  const [style, setStyle] = useState({
    fontSize: 24,
    fontFamily: 'Arial',
    color: '#ffffff',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    textAlign: 'center',
    position: 'bottom',
  });

  const handleStyleChange = (key, value) => {
    const newStyle = { ...style, [key]: value };
    setStyle(newStyle);
    setSubtitleStyle(newStyle);
  };

  const fontFamilies = ['Arial', 'Helvetica', 'Times New Roman', 'Courier', 'Verdana', 'Georgia', 'Palatino', 'Garamond', 'Bookman', 'Comic Sans MS', 'Trebuchet MS', 'Arial Black', 'Impact'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Subtitle Styling</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Font Size
          </label>
          <input
            type="range"
            min="12"
            max="72"
            value={style.fontSize}
            onChange={(e) => handleStyleChange('fontSize', parseInt(e.target.value))}
            className="w-full"
          />
          <span className="text-sm text-gray-500">{style.fontSize}px</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Font Family
          </label>
          <select
            value={style.fontFamily}
            onChange={(e) => handleStyleChange('fontFamily', e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            {fontFamilies.map((font) => (
              <option key={font} value={font}>{font}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text Color
          </label>
          <SketchPicker
            color={style.color}
            onChangeComplete={(color) => handleStyleChange('color', color.hex)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Background Color
          </label>
          <SketchPicker
            color={style.backgroundColor}
            onChangeComplete={(color) => handleStyleChange('backgroundColor', `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`)}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Text Alignment
          </label>
          <div className="flex space-x-4">
            <button
              onClick={() => handleStyleChange('textAlign', 'left')}
              className={`p-2 rounded ${style.textAlign === 'left' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
            >
              <FiAlignLeft />
            </button>
            <button
              onClick={() => handleStyleChange('textAlign', 'center')}
              className={`p-2 rounded ${style.textAlign === 'center' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
            >
              <FiAlignCenter />
            </button>
            <button
              onClick={() => handleStyleChange('textAlign', 'right')}
              className={`p-2 rounded ${style.textAlign === 'right' ? 'bg-indigo-600 text-white' : 'bg-gray-200'}`}
            >
              <FiAlignRight />
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Subtitle Position
          </label>
          <select
            value={style.position}
            onChange={(e) => handleStyleChange('position', e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="top">Top</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Preview</h3>
        <div
          className="relative w-full h-40 bg-gray-800 rounded-lg overflow-hidden"
          style={{
            display: 'flex',
            alignItems: style.position === 'bottom' ? 'flex-end' : 'flex-start',
            justifyContent: style.textAlign === 'left' ? 'flex-start' : style.textAlign === 'right' ? 'flex-end' : 'center',
          }}
        >
          <p
            className="p-4"
            style={{
              fontFamily: style.fontFamily,
              fontSize: `${style.fontSize}px`,
              color: style.color,
              backgroundColor: style.backgroundColor,
              textAlign: style.textAlign,
              maxWidth: '80%',
            }}
          >
            Sample subtitle text
          </p>
        </div>
      </div>
    </div>
  );
}