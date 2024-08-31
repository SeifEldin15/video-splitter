import React, { useState, useEffect } from 'react';
import { FiFileText, FiMic, FiUpload, FiEdit3, FiVideo, FiTrash2, FiPlus, FiDownload, FiAlignLeft, FiList, FiEye, FiEyeOff } from 'react-icons/fi';
import axios from 'axios'; // Make sure to install axios: npm install axios

export default function Transcribe({ videoData, setSubtitles, prevStep, state, setState }) {
  const [transcriptionMethod, setTranscriptionMethod] = useState(state?.transcriptionMethod || 'upload');
  const [transcriptionType, setTranscriptionType] = useState(state?.transcriptionType || 'sentence');
  const [chunkLength, setChunkLength] = useState(state?.chunkLength || 4);
  const [srtFile, setSrtFile] = useState(state?.srtFile || null);
  const [srtContent, setSrtContent] = useState(state?.srtContent || '');
  const [isTranscribing, setIsTranscribing] = useState(state?.isTranscribing || false);
  const [selectedVideo, setSelectedVideo] = useState(state?.selectedVideo || null);
  const [parsedSubtitles, setParsedSubtitles] = useState(state?.parsedSubtitles || []);
  const [showTiming, setShowTiming] = useState(true);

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
      transcriptionType,
      chunkLength,
      srtFile,
      srtContent,
      isTranscribing,
      selectedVideo,
      parsedSubtitles,
    });
  }, [transcriptionMethod, transcriptionType, chunkLength, srtFile, srtContent, isTranscribing, selectedVideo, parsedSubtitles, setState]);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSrtFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        if (typeof content === 'string') {
          setSrtContent(content);
        } else {
          console.error('Invalid file content');
          // Optionally, show an error message to the user
        }
      };
      reader.readAsText(file);
    }
  };

  const handleTranscribe = async () => {
    if (!videoData) return;

    setIsTranscribing(true);
    let videoFile;

    // Handle single video case
    if (videoType === 'single') {
      if (videoData.videos && videoData.videos.length > 0) {
        videoFile = videoData.videos[0].file;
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
        videoFile = selectedVideoObj.file;
      } else {
        console.error('Selected video not found or has no file');
        alert('Error: Selected video not found. Please select a valid video.');
        setIsTranscribing(false);
        return;
      }
    }

    try {
      // Step 1: Upload the video file
      const uploadResponse = await axios.post('https://api.assemblyai.com/v2/upload', videoFile, {
        headers: {
          'Authorization': process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/octet-stream',
        },
      });

      const uploadUrl = uploadResponse.data.upload_url;

      // Step 2: Start the transcription job
      const transcribeResponse = await axios.post('https://api.assemblyai.com/v2/transcript', {
        audio_url: uploadUrl,
        language_code: 'en',
        speaker_labels: true,
        format_text: true,
        punctuate: true,
      }, {
        headers: {
          'Authorization': process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/json',
        },
      });

      const transcriptId = transcribeResponse.data.id;

      // Step 3: Poll for transcription completion
      let transcript;
      while (true) {
        await new Promise(resolve => setTimeout(resolve, 3000));

        const pollResponse = await axios.get(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: {
            'Authorization': process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
          },
        });

        transcript = pollResponse.data;

        if (transcript.status === 'completed') {
          console.log('Transcription completed successfully');
          break;
        } else if (transcript.status === 'error') {
          throw new Error(`Transcription failed: ${transcript.error}`);
        }
        console.log('Transcription status:', transcript.status);
      }

      // Step 4: Process the transcript based on the selected type
      if (transcriptionType === 'word') {
        // Process word-by-word transcription
        const wordSubtitles = transcript.words.map((word, index) => ({
          start: word.start / 1000, // Convert milliseconds to seconds
          end: word.end / 1000,
          text: word.text
        }));
        setParsedSubtitles(wordSubtitles);
        setSubtitles(wordSubtitles);
        setSrtContent(generateSRT(wordSubtitles));
      } else if (transcriptionType === 'chunk') {
        const chunkSubtitles = createChunkedSubtitles(transcript.words, chunkLength);
        setParsedSubtitles(chunkSubtitles);
        setSubtitles(chunkSubtitles);
        setSrtContent(generateSRT(chunkSubtitles));
      } else {
        // Fetch the SRT format for sentence-based transcription
        const srtResponse = await axios.get(`https://api.assemblyai.com/v2/transcript/${transcriptId}/srt`, {
          headers: {
            'Authorization': process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
          },
        });
        setSrtContent(srtResponse.data);
      }
    } catch (error) {
      console.error('Error transcribing video:', error);
      alert(`Error transcribing video: ${error.message}`);
    } finally {
      setIsTranscribing(false);
    }
  };

  const createChunkedSubtitles = (words, chunkSize) => {
    const chunks = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      const chunk = words.slice(i, i + chunkSize);
      chunks.push({
        start: chunk[0].start / 1000,
        end: chunk[chunk.length - 1].end / 1000,
        text: chunk.map(word => word.text).join(' ')
      });
    }
    return chunks;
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
    const [hours, minutes, seconds, milliseconds] = parseTimecode(currentTime).split(':');
    
    let updatedTime;
    switch (field) {
      case 'hours':
        updatedTime = `${value.padStart(2, '0')}:${minutes}:${seconds},${milliseconds}`;
        break;
      case 'minutes':
        updatedTime = `${hours}:${value.padStart(2, '0')}:${seconds},${milliseconds}`;
        break;
      case 'seconds':
        updatedTime = `${hours}:${minutes}:${value.padStart(2, '0')},${milliseconds}`;
        break;
      case 'milliseconds':
        updatedTime = `${hours}:${minutes}:${seconds},${value.padStart(3, '0')}`;
        break;
    }
    
    updatedSubtitles[index][timeKey] = parseFloat(parseTimecode(updatedTime));
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleDeleteSubtitle = (index) => {
    const updatedSubtitles = parsedSubtitles.filter((_, i) => i !== index);
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleAddSubtitle = (index) => {
    const newSubtitle = {
      start: parsedSubtitles[index].end,
      end: parsedSubtitles[index].end + 2,
      text: ''
    };
    const updatedSubtitles = [
      ...parsedSubtitles.slice(0, index + 1),
      newSubtitle,
      ...parsedSubtitles.slice(index + 1)
    ];
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleCreateTranscriptionFile = () => {
    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transcription.srt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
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
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTranscriptionMethod('upload')}
              className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                transcriptionMethod === 'upload'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiUpload className="text-2xl mr-2" />
              <span className="text-base font-medium">Upload SRT File</span>
            </button>
            <button
              onClick={() => setTranscriptionMethod('transcribe')}
              className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                transcriptionMethod === 'transcribe'
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <FiMic className="text-2xl mr-2" />
              <span className="text-base font-medium">Transcribe Video</span>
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

      {transcriptionMethod === 'transcribe' && (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Transcription Type</h3>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <button
                onClick={() => setTranscriptionType('sentence')}
                className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                  transcriptionType === 'sentence'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <FiAlignLeft className="text-2xl mr-2" />
                <span className="text-base font-medium">Sentence-based</span>
              </button>
              <button
                onClick={() => setTranscriptionType('word')}
                className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                  transcriptionType === 'word'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <FiEdit3 className="text-2xl mr-2" />
                <span className="text-base font-medium">Word-by-word</span>
              </button>
              <button
                onClick={() => setTranscriptionType('chunk')}
                className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                  transcriptionType === 'chunk'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <FiList className="text-2xl mr-2" />
                <span className="text-base font-medium">Chunked</span>
              </button>
            </div>
            {transcriptionType === 'chunk' && (
              <div className="mt-4">
                <label htmlFor="chunkLength" className="block text-sm font-medium text-gray-700">
                  Words per chunk:
                </label>
                <input
                  type="number"
                  id="chunkLength"
                  value={chunkLength}
                  onChange={(e) => setChunkLength(Math.max(1, parseInt(e.target.value)))}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  min="1"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {parsedSubtitles.length > 0 && (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-800">Edit Subtitles</h3>
              <button
                onClick={() => setShowTiming(!showTiming)}
                className="flex items-center px-3 py-1 text-sm font-medium text-indigo-600 border border-indigo-600 rounded-md hover:bg-indigo-50 transition-colors duration-200"
              >
                {showTiming ? (
                  <>
                    <FiEyeOff className="mr-2" />
                    Hide Timing
                  </>
                ) : (
                  <>
                    <FiEye className="mr-2" />
                    Show Timing
                  </>
                )}
              </button>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {parsedSubtitles.map((subtitle, index) => (
                <div key={index} className="bg-gray-50 p-4 rounded-md shadow-sm">
                  {showTiming && (
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-500">#{index + 1}</span>
                      <div className="flex space-x-2">
                        {['start', 'end'].map((timeType) => (
                          <div key={timeType} className="flex items-center space-x-1">
                            <span className="text-xs text-gray-400">{timeType === 'start' ? 'From' : 'To'}:</span>
                            {['hours', 'minutes', 'seconds', 'milliseconds'].map((field) => (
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
                  )}
                  <textarea
                    rows={showTiming ? "2" : "1"}
                    className="w-full px-3 py-2 text-gray-700 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={subtitle.text}
                    onChange={(e) => handleSubtitleChange(index, e.target.value)}
                  ></textarea>
                  {showTiming && (
                    <div className="flex justify-end mt-2 space-x-2">
                      <button
                        onClick={() => handleDeleteSubtitle(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <FiTrash2 />
                      </button>
                      <button
                        onClick={() => handleAddSubtitle(index)}
                        className="text-green-600 hover:text-green-800"
                      >
                        <FiPlus />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4">
              <button
                onClick={handleCreateTranscriptionFile}
                className="flex items-center justify-center w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                <FiDownload className="mr-2" />
                Download Transcription File
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function parseSRT(srtContent) {
  if (typeof srtContent !== 'string') {
    console.error('Invalid SRT content:', srtContent);
    return [];
  }

  const subtitles = [];
  const blocks = srtContent.trim().split('\n\n');

  for (const block of blocks) {
    const lines = block.split('\n');
    if (lines.length < 3) continue; // Skip invalid blocks
    
    const [, timecodes, ...textLines] = lines;
    if (!timecodes) continue; // Skip if timecodes are missing

    const [startTime, endTime] = timecodes.split(' --> ');
    if (!startTime || !endTime) continue; // Skip if start or end time is missing

    try {
      const start = parseTimecode(startTime.trim());
      const end = parseTimecode(endTime.trim());
      
      subtitles.push({
        start,
        end,
        text: textLines.join('\n')
      });
    } catch (error) {
      console.error('Error parsing timecode:', error);
      // Continue to the next subtitle block
    }
  }

  return subtitles;
}

function parseTimecode(timecode) {
  if (typeof timecode === 'number') {
    return timecode;
  }
  
  if (typeof timecode !== 'string') {
    throw new Error('Invalid timecode format: ' + timecode);
  }

  const [time, ms] = timecode.split(',');
  if (!time || !ms) {
    throw new Error('Invalid timecode format: ' + timecode);
  }

  const [hours, minutes, seconds] = time.split(':').map(Number);
  if (isNaN(hours) || isNaN(minutes) || isNaN(seconds) || isNaN(Number(ms))) {
    throw new Error('Invalid timecode format: ' + timecode);
  }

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

function formatTimecodeField(seconds, field) {
  const [hours, minutes, secs, ms] = formatTimecode(seconds).split(/[:.,]/);
  switch (field) {
    case 'hours': return hours;
    case 'minutes': return minutes;
    case 'seconds': return secs;
    case 'milliseconds': return ms;
  }
}

function generateSRT(subtitles) {
  return subtitles
    .map((subtitle, index) => {
      return `${index + 1}\n${formatTimecode(subtitle.start)} --> ${formatTimecode(subtitle.end)}\n${subtitle.text}`;
    })
    .join('\n\n');
}