import React, { useState, useEffect } from 'react';
import { FiFileText, FiMic, FiUpload, FiEdit3, FiVideo, FiPlus, FiTrash2, FiPenTool } from 'react-icons/fi';

export default function Transcribe({ videoData, setSubtitles, prevStep, state, setState }) {
  const [transcriptionMethod, setTranscriptionMethod] = useState(state?.transcriptionMethod || 'upload');
  const [srtFile, setSrtFile] = useState(state?.srtFile || null);
  const [srtContent, setSrtContent] = useState(state?.srtContent || '');
  const [isTranscribing, setIsTranscribing] = useState(state?.isTranscribing || false);
  const [selectedVideo, setSelectedVideo] = useState(state?.selectedVideo || null);
  const [parsedSubtitles, setParsedSubtitles] = useState(state?.parsedSubtitles || []);

  const videoType = videoData?.videoType || 'single';
  const joinType = videoData?.joinType || null;

  useEffect(() => {
    if (srtContent) {
      const parsed = parseSRT(srtContent);
      setParsedSubtitles(parsed);
      setSubtitles(parsed);
    }
  }, [srtContent, setSubtitles]);

  useEffect(() => {
    setState({
      transcriptionMethod,
      srtFile,
      srtContent,
      isTranscribing,
      selectedVideo,
      parsedSubtitles,
    });
  }, [transcriptionMethod, srtFile, srtContent, isTranscribing, selectedVideo, parsedSubtitles, setState]);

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

    // Handle single video case
    if (videoType === 'single') {
      if (videoData.videos && videoData.videos.length > 0) {
        formData.append('video', videoData.videos[0].file);
      } else {
        console.error('No video file found in videoData');
        alert('Error: No video file found. Please upload a video first.');
        setIsTranscribing(false);
        return;
      }
    } else {
      // Handle split video case
      const selectedVideoObj = videoData.videos.find(v => v.position === selectedVideo);
      if (selectedVideoObj && selectedVideoObj.file) {
        formData.append('video', selectedVideoObj.file);
      } else {
        console.error('Selected video not found or has no file');
        alert('Error: Selected video not found. Please select a valid video.');
        setIsTranscribing(false);
        return;
      }
    }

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

  const handleTimecodeChange = (index, isStart, field, value) => {
    const updatedSubtitles = [...parsedSubtitles];
    const timeKey = isStart ? 'start' : 'end';
    const currentTime = updatedSubtitles[index][timeKey];
    const { hours, minutes, seconds } = secondsToTime(currentTime);
    
    let updatedTime;
    switch (field) {
      case 'hours':
        updatedTime = `${value.padStart(2, '0')}:${minutes}:${seconds}`;
        break;
      case 'minutes':
        updatedTime = `${hours}:${value.padStart(2, '0')}:${seconds}`;
        break;
      case 'seconds':
        updatedTime = `${hours}:${minutes}:${value.padStart(2, '0')}`;
        break;
    }
    
    updatedSubtitles[index][timeKey] = parseTimecode(updatedTime);
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const addNewSubtitle = () => {
    const lastSubtitle = parsedSubtitles[parsedSubtitles.length - 1];
    const newSubtitle = {
      start: lastSubtitle ? lastSubtitle.end : 0,
      end: lastSubtitle ? lastSubtitle.end + 2 : 2,
      text: '',
    };
    const updatedSubtitles = [...parsedSubtitles, newSubtitle];
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const deleteSubtitle = (index) => {
    const updatedSubtitles = parsedSubtitles.filter((_, i) => i !== index);
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleCreateTranscript = () => {
    const newSubtitle = {
      start: 0,
      end: 2,
      text: '',
    };
    setParsedSubtitles([newSubtitle]);
    setSubtitles([newSubtitle]);
    setSrtContent(generateSRT([newSubtitle]));
  };

  const renderVideoSelection = () => {
    if (videoType === 'single') {
      return (
        <button
          onClick={() => handleTranscribe()}
          disabled={isTranscribing || !videoData}
          className="w-full flex items-center justify-center p-4 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
        >
          {isTranscribing ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Transcribing...
            </>
          ) : (
            <>
              <FiMic className="mr-2" />
              Transcribe Video
            </>
          )}
        </button>
      );
    }

    const positions = joinType === 'vertical' ? ['left', 'right'] : ['top', 'bottom'];

    return (
      <div className="grid grid-cols-2 gap-4">
        {positions.map((position) => (
          <button
            key={position}
            onClick={() => setSelectedVideo(position)}
            className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
              selectedVideo === position
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FiVideo className="text-2xl mr-2" />
            <span className="text-base font-medium capitalize">{position} Video</span>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 text-center">Transcribe Video</h2>
      
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Transcription Method</h3>
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => setTranscriptionMethod('upload')}
              className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                transcriptionMethod === 'upload'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiUpload className="text-2xl mb-2" />
              <span className="text-base font-medium">Upload SRT File</span>
            </button>
            <button
              onClick={() => setTranscriptionMethod('transcribe')}
              className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                transcriptionMethod === 'transcribe'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiMic className="text-2xl mb-2" />
              <span className="text-base font-medium">Transcribe Video</span>
            </button>
            <button
              onClick={() => {
                setTranscriptionMethod('create');
                handleCreateTranscript();
              }}
              className={`flex flex-col items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                transcriptionMethod === 'create'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiPenTool className="text-2xl mb-2" />
              <span className="text-base font-medium">Create Transcript</span>
            </button>
          </div>
        </div>
      </div>

      {transcriptionMethod === 'upload' ? (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Upload SRT File</h3>
            <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
              <div className="space-y-1 text-center">
                <FiFileText className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <label
                    htmlFor="srt"
                    className="relative cursor-pointer bg-white rounded-md font-medium text-indigo-600 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-500"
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
        </div>
      ) : (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Transcribe Video</h3>
            <div className="mb-6">
              {videoType === 'split' && (
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Video to Transcribe
                </label>
              )}
              {renderVideoSelection()}
            </div>
            {videoType === 'split' && (
              <button
                type="button"
                onClick={handleTranscribe}
                disabled={isTranscribing || !videoData || !selectedVideo}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-colors duration-200"
              >
                {isTranscribing ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Transcribing...
                  </>
                ) : (
                  <>
                    <FiMic className="mr-2" />
                    Transcribe Selected Video
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {(parsedSubtitles.length > 0 || transcriptionMethod === 'create') && (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Edit Subtitles</h3>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {parsedSubtitles.map((subtitle, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-md shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                    <div className="flex space-x-2">
                      {['start', 'end'].map((timeType) => (
                        <div key={timeType} className="flex items-center space-x-1">
                          <span className="text-xs text-gray-400">{timeType === 'start' ? 'From' : 'To'}:</span>
                          {['hours', 'minutes', 'seconds'].map((field) => (
                            <input
                              key={field}
                              type="text"
                              value={formatTimecodeField(subtitle[timeType], field)}
                              onChange={(e) => handleTimecodeChange(index, timeType === 'start', field, e.target.value)}
                              className="w-8 px-1 py-0.5 text-xs border rounded"
                            />
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <textarea
                      rows="2"
                      className="flex-grow px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={subtitle.text}
                      onChange={(e) => handleSubtitleChange(index, e.target.value)}
                    ></textarea>
                    <button
                      onClick={() => deleteSubtitle(index)}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-full transition-colors duration-200"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={addNewSubtitle}
              className="mt-4 flex items-center justify-center w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200"
            >
              <FiPlus className="mr-2" />
              Add New Subtitle
            </button>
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
  const [hours, minutes, seconds] = timecode.split(':').map(Number);
  return hours * 3600 + minutes * 60 + seconds;
}

function secondsToTime(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return {
    hours: hours.toString().padStart(2, '0'),
    minutes: minutes.toString().padStart(2, '0'),
    seconds: seconds.toString().padStart(2, '0')
  };
}

function formatTimecode(seconds) {
  const { hours, minutes, seconds: secs } = secondsToTime(seconds);
  return `${hours}:${minutes}:${secs}`;
}

function formatTimecodeField(seconds, field) {
  const { hours, minutes, seconds: secs } = secondsToTime(seconds);
  switch (field) {
    case 'hours': return hours;
    case 'minutes': return minutes;
    case 'seconds': return secs;
  }
}

function generateSRT(subtitles) {
  return subtitles
    .map((subtitle, index) => {
      return `${index + 1}\n${formatTimecode(subtitle.start)} --> ${formatTimecode(subtitle.end)}\n${subtitle.text}`;
    })
    .join('\n\n');
}