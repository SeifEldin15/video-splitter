import React, { useState, useEffect } from 'react';
import { FiFileText, FiMic, FiChevronDown } from 'react-icons/fi';

export default function Transcribe({ videoData, setSubtitles, prevStep }) {
  const [transcriptionMethod, setTranscriptionMethod] = useState('upload');
  const [srtFile, setSrtFile] = useState(null);
  const [srtContent, setSrtContent] = useState('');
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState('top');
  const [parsedSubtitles, setParsedSubtitles] = useState([]);

  useEffect(() => {
    if (srtContent) {
      const parsed = parseSRT(srtContent);
      setParsedSubtitles(parsed);
      setSubtitles(parsed);
    }
  }, [srtContent, setSubtitles]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    setSrtFile(file);
    const reader = new FileReader();
    reader.onload = (e) => {
      setSrtContent(e.target.result);
    };
    reader.readAsText(file);
  };

  const handleTranscribe = async () => {
    if (!videoData) return;

    setIsTranscribing(true);
    const formData = new FormData();
    formData.append('video', videoData[selectedVideo].file);

    try {
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setSrtContent(result.srtContent);
      } else {
        console.error('Error transcribing video:', result.error, result.details);
        alert(`Error transcribing video: ${result.error}\n\nDetails: ${result.details}`);
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('An unexpected error occurred. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleSubtitleChange = (index, newText) => {
    const updatedSubtitles = [...parsedSubtitles];
    updatedSubtitles[index].text = newText;
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Transcribe Video</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Transcription Method
        </label>
        <select
          value={transcriptionMethod}
          onChange={(e) => setTranscriptionMethod(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
        >
          <option value="upload">Upload SRT File</option>
          <option value="transcribe">Transcribe Video</option>
        </select>
      </div>

      {transcriptionMethod === 'upload' ? (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Upload SRT File
          </label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex text-sm text-gray-600">
                <label
                  htmlFor="srt"
                  className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
                >
                  <span>Upload a file</span>
                  <input id="srt" name="srt" type="file" className="sr-only" accept=".srt" onChange={handleFileUpload} />
                </label>
                <p className="pl-1">or drag and drop</p>
              </div>
              <p className="text-xs text-gray-500">{srtFile?.name || 'SRT file up to 10MB'}</p>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Select Video to Transcribe
          </label>
          <select
            value={selectedVideo}
            onChange={(e) => setSelectedVideo(e.target.value)}
            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
          >
            <option value="top">Top Video</option>
            <option value="bottom">Bottom Video</option>
            <option value="left">Left Video</option>
            <option value="right">Right Video</option>
          </select>
          <button
            type="button"
            onClick={handleTranscribe}
            disabled={isTranscribing || !videoData}
            className="mt-4 w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
          >
            {isTranscribing ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Transcribing...
              </span>
            ) : (
              <span className="flex items-center">
                <FiMic className="mr-2" />
                Transcribe Video
              </span>
            )}
          </button>
        </div>
      )}

      {parsedSubtitles.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Subtitles</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {parsedSubtitles.map((subtitle, index) => (
              <div key={index} className="bg-gray-50 p-4 rounded-md shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                  <span className="text-xs text-gray-400">
                    {formatTimecode(subtitle.start)} → {formatTimecode(subtitle.end)}
                  </span>
                </div>
                <textarea
                  rows="2"
                  className="w-full px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:border-blue-500"
                  value={subtitle.text}
                  onChange={(e) => handleSubtitleChange(index, e.target.value)}
                ></textarea>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function parseSRT(srtContent) {
  const subtitles = [];
  const blocks = srtContent.trim().split('\n\n');

  for (const block of blocks) {
    const lines = block.split('\n');
    const [, timecodes, ...textLines] = lines;
    const [start, end] = timecodes.split(' --> ').map(parseTimecode);
    subtitles.push({
      start,
      end,
      text: textLines.join('\n')
    });
  }

  return subtitles;
}

function parseTimecode(timecode) {
  const [time, ms] = timecode.split(',');
  const [hours, minutes, seconds] = time.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds + Number(ms) / 1000;
}

function formatTimecode(seconds) {
  const pad = (num) => num.toString().padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const ms = Math.floor((seconds % 1) * 1000);
  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${ms.toString().padStart(3, '0')}`;
}

function generateSRT(subtitles) {
  return subtitles
    .map((subtitle, index) => {
      return `${index + 1}\n${formatTimecode(subtitle.start)} --> ${formatTimecode(subtitle.end)}\n${subtitle.text}`;
    })
    .join('\n\n');
}