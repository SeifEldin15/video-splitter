import React, { useState, useEffect, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  FiFileText,
  FiMic,
  FiUpload,
  FiEdit3,
  FiVideo,
  FiTrash2,
  FiPlus,
  FiDownload,
  FiAlignLeft,
  FiList,
  FiEye,
  FiEyeOff,
  FiEdit,
  FiRotateCcw,
} from 'react-icons/fi';
import axios from 'axios';
import encode from 'jwt-encode';
import { jwtDecode } from "jwt-decode";
import https from 'https';

const SrtDropzone = ({ onDrop }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/srt': ['.srt'],
      'text/plain': ['.srt'],
    },
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-700 border-dashed rounded-lg cursor-pointer"
    >
      <div className="space-y-1 text-center">
        <FiFileText className="mx-auto h-12 w-12 custom-text-color2" />
        <div className="flex text-sm">
          <label
            htmlFor="srt"
            className="relative cursor-pointer rounded-md font-medium text-blue-500 hover:text-blue-400 focus-within:outline-none"
          >
            <span>{isDragActive ? 'Drop the file here' : 'Upload a file'}</span>
            <input
              {...getInputProps()}
              id="srt"
              name="srt"
              className="sr-only"
            />
          </label>
          <p className="pl-1">{isDragActive ? '' : 'or drag and drop'}</p>
        </div>
        <p className="text-sm text-blue-500 hover:text-blue-400">
          SRT file up to 10MB
        </p>
      </div>
    </div>
  );
};

export default function Transcribe({
  videoData,
  setSubtitles,
  prevStep,
  state,
  setState,
  setCreditsNeeded,
}) {
  const [transcriptionType, setTranscriptionType] = useState('chunk');
  const [chunkLength, setChunkLength] = useState(4);

  const [transcriptionMethod, setTranscriptionMethod] = useState(
    state?.transcriptionMethod || 'transcribe'
  );
  const [srtFile, setSrtFile] = useState(state?.srtFile || null);
  const [srtContent, setSrtContent] = useState(state?.srtContent || '');
  const [isTranscribing, setIsTranscribing] = useState(
    state?.isTranscribing || false
  );
  const [selectedVideo, setSelectedVideo] = useState(
    state?.selectedVideo || null
  );
  const [parsedSubtitles, setParsedSubtitles] = useState(
    state?.parsedSubtitles || []
  );
  const [showTiming, setShowTiming] = useState(true);
  const [rawTranscript, setRawTranscript] = useState(
    state?.rawTranscript || null
  );
  const [originalTranscript, setOriginalTranscript] = useState(null);

  const videoType = videoData?.videoType || 'single';
  const joinType = videoData?.joinType || null;

  const [userSession, setUserSession] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('sessionToken');
    if (storedToken) {
      try {
        const decodedToken = jwtDecode(storedToken);
        if (decodedToken) {
          setUserSession(decodedToken);
          console.log('ss session from storage:', decodedToken);
        } else {
          throw new Error('Failed to decode token');
        }
      } catch (error) {
        console.error('Error decoding stored token:', error);
        localStorage.removeItem('sessionToken'); // Remove invalid token
        setUserSession(null);
      }
    }
  }, []); // Empty dependency array means this runs once on component mount

  useEffect(() => {
    if (srtContent) {
      const parsed = parseSRT(srtContent);
      setParsedSubtitles(parsed);
      setSubtitles(parsed);
    } else if (transcriptionMethod === 'create') {
      // Initialize with one empty subtitle starting at 0 with 1 second duration
      if (parsedSubtitles.length === 0) {
        const initialSubtitle = {
          start: 0,
          end: 1, // Changed from 5 to 1 second
          text: '',
          type: 'sentence',
        };
        setParsedSubtitles([initialSubtitle]);
        setSubtitles([initialSubtitle]);
      }
    }
  }, [srtContent, setSubtitles, transcriptionMethod]);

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
      rawTranscript,
    });
  }, [
    transcriptionMethod,
    transcriptionType,
    chunkLength,
    srtFile,
    srtContent,
    isTranscribing,
    selectedVideo,
    parsedSubtitles,
    rawTranscript,
    setState,
  ]);

  useEffect(() => {
    if (rawTranscript) {
      updateSubtitles();
    }
  }, [transcriptionType, chunkLength, rawTranscript]);

  const handleSrtDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      setSrtFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target.result;
        if (typeof content === 'string') {
          setSrtContent(content);
        } else {
          console.error('Invalid file content');
        }
      };
      reader.readAsText(file);
    }
  }, []);

  const handleTranscribe = async () => {
    console.log('ss session from storage when transcribe clicked:', userSession);

    if (!userSession?.user_id) {
      alert('Error: No user session found. Please log in again.');
      return;
    }

    try {
      const tokentest = {
        user_id: userSession.user_id,
        charge: 1,
        charge_type: "transcribe"
      }
      const newToken = encode(tokentest, process.env.NEXT_PUBLIC_JWT_SECRET_KEY);
      
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_HOST}/credits`,
        {},
        {
          withCredentials: true,
          headers: {
            'Authorization': `Bearer ${newToken}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        // Update local storage and state
        const sessionToken = localStorage.getItem('sessionToken');
        if (sessionToken) {
          const decodedToken = jwtDecode(sessionToken);
          const updatedCredits = response.data.remaining_credits;
          
          // Update the credits in the decoded token
          decodedToken.credits = updatedCredits;
          
          // Re-encode and store the updated token
          const updatedToken = encode(decodedToken, process.env.NEXT_PUBLIC_JWT_SECRET_KEY);
          localStorage.setItem('sessionToken', updatedToken);
          
          // Update the user session state
          setUserSession(decodedToken);
          
          // Dispatch event to update credits display
          const event = new CustomEvent('creditsUpdated', {
            detail: { credits: updatedCredits }
          });
          window.dispatchEvent(event);
        }
      } else {
        throw new Error('Failed to update credits');
      }
      
      // Continue with transcription...
      setIsTranscribing(true);
      
      if (!process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY) {
        alert('Error: AssemblyAI API key is missing. Please add your API key to the environment variables.');
        return;
      }

      if (!videoData) {
        alert('Error: No video file found. Please upload a video first.');
        return;
      }

      let videoFile;

      if (videoType === 'single') {
        if (videoData.videos && videoData.videos.length > 0) {
          videoFile = videoData.videos[0].file;
        } else {
          alert('Error: No video file found in videoData. Please upload a video first.');
          setIsTranscribing(false);
          return;
        }
      } else {
        const selectedVideoObj = videoData.videos.find(
          (v) => v.position === selectedVideo
        );
        if (selectedVideoObj && selectedVideoObj.file) {
          videoFile = selectedVideoObj.file;
        } else {
          alert('Error: Selected video not found or has no file. Please select a valid video.');
          setIsTranscribing(false);
          return;
        }
      }

      try {
        const uploadResponse = await axios.post(
          'https://api.assemblyai.com/v2/upload',
          videoFile,
          {
            headers: {
              Authorization: process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
              'Content-Type': 'application/octet-stream',
            },
          }
        );

        const uploadUrl = uploadResponse.data.upload_url;

        const transcribeResponse = await axios.post(
          'https://api.assemblyai.com/v2/transcript',
          {
            audio_url: uploadUrl,
            language_code: 'en',
            speaker_labels: true,
            format_text: true,
            punctuate: true,
          },
          {
            headers: {
              Authorization: process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
              'Content-Type': 'application/json',
            },
          }
        );

        const transcriptId = transcribeResponse.data.id;

        let transcript;
        while (true) {
          await new Promise((resolve) => setTimeout(resolve, 3000));

          const pollResponse = await axios.get(
            `https://api.assemblyai.com/v2/transcript/${transcriptId}`,
            {
              headers: {
                Authorization: process.env.NEXT_PUBLIC_ASSEMBLYAI_API_KEY,
              },
            }
          );

          transcript = pollResponse.data;

          if (transcript.status === 'completed') {
            console.log('Transcription completed successfully');
            break;
          } else if (transcript.status === 'error') {
            throw new Error(`Transcription failed: ${transcript.error}`);
          }
          console.log('Transcription status:', transcript.status);
        }
        setOriginalTranscript(transcript); // Store the original transcript
        setRawTranscript(transcript);
        updateSubtitles();
      } catch (error) {
        console.error('Error transcribing video:', error);
        alert(`Error transcribing video: ${error.message}`);

        // Check for specific AssemblyAI error messages
        if (error.response && error.response.data && error.response.data.error) {
          const assemblyAIError = error.response.data.error;
          if (assemblyAIError.includes('no speech found')) {
            alert(
              'Error: No speech detected in the video. Please ensure your video contains audio.'
            );
          } else if (assemblyAIError.includes('file is too short')) {
            alert(
              'Error: The audio in the video is too short. Please upload a longer video.'
            );
          }
        }
      } finally {
        setIsTranscribing(false);
      }
    } catch (error) {
      console.error('Error tracking transcription:', error);
      if (error.response) {
        console.error('Error Response Data:', error.response.data);
        console.error('Error Response Status:', error.response.status);
        console.error('Error Response Headers:', error.response.headers);
      }
      alert('Failed to process transcription. Please try again.');
      return;
    }
  };

  const handleRevertToOriginal = () => {
    if (originalTranscript) {
      setRawTranscript(originalTranscript);
      updateSubtitles();
    }
  };

  const updateSubtitles = () => {
    if (!rawTranscript) return;

    let newSubtitles;
    if (transcriptionType === 'word') {
      newSubtitles = rawTranscript.words.map((word) => ({
        start: word.start / 1000,
        end: word.end / 1000,
        text: word.text,
        type: 'word',
      }));
    } else if (transcriptionType === 'chunk') {
      newSubtitles = createChunkedSubtitles(rawTranscript.words, chunkLength);
    } else {
      // Sentence-based with gap detection
      newSubtitles = [];
      let currentSentence = [];
      const GAP_THRESHOLD = 1.0; // Define a gap threshold in seconds
      
      rawTranscript.words.forEach((word, index) => {
        // Check if there's a significant gap between this word and the previous one
        if (currentSentence.length > 0) {
          const previousWord = rawTranscript.words[index - 1];
          const gap = (word.start - previousWord.end) / 1000; // Convert to seconds
          
          if (gap > GAP_THRESHOLD) {
            // If there's a significant gap, end the current sentence
            newSubtitles.push({
              start: currentSentence[0].start / 1000,
              end: currentSentence[currentSentence.length - 1].end / 1000,
              text: currentSentence.map(w => w.text).join(' ').trim(),
              type: 'sentence',
            });
            currentSentence = [];
          }
        }
        
        currentSentence.push(word);
        
        // Check if word ends with sentence-ending punctuation
        if (word.text.match(/[.!?]$/)) {
          newSubtitles.push({
            start: currentSentence[0].start / 1000,
            end: currentSentence[currentSentence.length - 1].end / 1000,
            text: currentSentence.map(w => w.text).join(' ').trim(),
            type: 'sentence',
          });
          currentSentence = [];
        }
      });

      // Add any remaining words as a final sentence
      if (currentSentence.length > 0) {
        newSubtitles.push({
          start: currentSentence[0].start / 1000,
          end: currentSentence[currentSentence.length - 1].end / 1000,
          text: currentSentence.map(w => w.text).join(' ').trim(),
          type: 'sentence',
        });
      }
    }

    setParsedSubtitles(newSubtitles);
    setSubtitles(newSubtitles);
    setSrtContent(generateSRT(newSubtitles));
  };

  function createChunkedSubtitles(words, chunkSize) {
    const chunks = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      const chunk = words.slice(i, i + chunkSize);
      if (
        chunk.length > 0 &&
        chunk[0].start !== undefined &&
        chunk[chunk.length - 1].end !== undefined
      ) {
        chunks.push({
          start: chunk[0].start / 1000,
          end: chunk[chunk.length - 1].end / 1000,
          text: chunk.map((word) => word.text).join(' '),
          type: 'chunk',
        });
      }
    }
    return chunks;
  }

  const handleSubtitleChange = (index, newText) => {
    const updatedSubtitles = [...parsedSubtitles];
    
    if (transcriptionType === 'sentence' || transcriptionMethod === 'create') {
      // Get the current text with zero-width spaces removed
      const currentText = updatedSubtitles[index].text.replace(/\u200B/g, '');
      const newCleanText = newText.replace(/\u200B/g, '');
      
      // Check if we're deleting characters (newText is shorter than current text)
      if (newCleanText.length < currentText.length) {
        updatedSubtitles[index].text = newCleanText;
      } else {
        // For additions, handle spaces specially
        if (newCleanText.endsWith(' ')) {
          updatedSubtitles[index].text = newCleanText + '\u200B';
        } else {
          updatedSubtitles[index].text = newCleanText;
        }
      }
    } else if (transcriptionType === 'chunk') {
      // For chunk mode, allow spaces but enforce word limit
      const words = newText.trim().split(/\s+/);
      if (words.length <= chunkLength) {
        updatedSubtitles[index].text = newText;
      }
    } else {
      // For word mode, still prevent spaces
      updatedSubtitles[index].text = newText.trim();
    }
    
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleTimecodeChange = (index, isStart, field, value) => {
    const updatedSubtitles = [...parsedSubtitles];
    const timeKey = isStart ? 'start' : 'end';
    const currentTime = updatedSubtitles[index][timeKey];

    // Use formatTimecode to convert the numerical time back to a string
    const [hours, minutes, seconds, milliseconds] =
      formatTimecode(currentTime).split(/[:.,]/);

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
      default:
        updatedTime = formatTimecode(currentTime); // Fallback to original time if field is unrecognized
    }

    updatedSubtitles[index][timeKey] = parseTimecode(updatedTime);
    setParsedSubtitles(updatedSubtitles);
    setSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleDeleteSubtitle = (index) => {
    setParsedSubtitles((prevSubtitles) => {
      const updatedSubtitles = prevSubtitles.filter((_, i) => i !== index);
      
      // Update the SRT content with the new subtitles
      const newSrtContent = generateSRT(updatedSubtitles);
      setSrtContent(newSrtContent);
      
      // Update the parent component's subtitles
      setSubtitles(updatedSubtitles);
      
      return updatedSubtitles;
    });
  };

  const handleAddSubtitle = (index) => {
    setParsedSubtitles((prevSubtitles) => {
      const currentSubtitle = prevSubtitles[index];
      const newSubtitle = {
        start: currentSubtitle.end, // Start from the end of the current subtitle
        end: currentSubtitle.end + 1, // Add 1 second duration
        text: '',
        type: prevSubtitles[index].type,
      };
      
      // Insert the new subtitle after the current one
      const updatedSubtitles = [
        ...prevSubtitles.slice(0, index + 1),
        newSubtitle,
        ...prevSubtitles.slice(index + 1),
      ];
      
      // Update the start times of all subsequent subtitles
      for (let i = index + 2; i < updatedSubtitles.length; i++) {
        updatedSubtitles[i].start = updatedSubtitles[i - 1].end;
        updatedSubtitles[i].end = updatedSubtitles[i].start + 1;
      }
      
      return updatedSubtitles;
    });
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

  const renderTimeInput = (timeType, index) => (
    <div className="flex items-center space-x-2">
      <span className="text-sm text-gray-400 mb-2">
        {timeType === 'start' ? 'From' : 'To'}
      </span>
      <div className="flex items-center bg-gray-700 rounded mb-2">
        <input
          type="text"
          value={formatTimecodeField(parsedSubtitles[index][timeType], 'hours')}
          onChange={(e) =>
            handleTimecodeChange(
              index,
              timeType === 'start',
              'hours',
              e.target.value
            )
          }
          className="w-[2.5em] bg-transparent text-white focus:outline-none text-center"
        />
        <span className="text-gray-400">:</span>
        <input
          type="text"
          value={formatTimecodeField(parsedSubtitles[index][timeType], 'minutes')}
          onChange={(e) =>
            handleTimecodeChange(
              index,
              timeType === 'start',
              'minutes',
              e.target.value
            )
          }
          className="w-[2.5em] bg-transparent text-white focus:outline-none text-center"
        />
        <span className="text-gray-400">:</span>
        <input
          type="text"
          value={formatTimecodeField(parsedSubtitles[index][timeType], 'seconds')}
          onChange={(e) =>
            handleTimecodeChange(
              index,
              timeType === 'start',
              'seconds',
              e.target.value
            )
          }
          className="w-[2.5em] bg-transparent text-white focus:outline-none text-center"
        />
        <span className="text-gray-400">:</span>
        <input
          type="text"
          value={formatTimecodeField(parsedSubtitles[index][timeType], 'milliseconds')}
          onChange={(e) =>
            handleTimecodeChange(
              index,
              timeType === 'start',
              'milliseconds',
              e.target.value
            )
          }
          className="w-[3.5em] bg-transparent text-white focus:outline-none text-center"
        />
      </div>
    </div>
  );

  const renderVideoSelection = () => {
    if (videoType === 'single') {
      return (
        <button
          onClick={() => handleTranscribe()}
          disabled={isTranscribing || !videoData}
          className="w-full flex items-center justify-center p-4 rounded-lg bg-blue-500 text-white  focus:outline-none transition-colors duration-200 disabled:opacity-50
           disabled:cursor-not-allowed transition-colors duration-200
           
           custom-button
           "
        >
          {isTranscribing ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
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

    const positions =
      joinType === 'vertical' ? ['left', 'right'] : ['top', 'bottom'];

    return (
      <div className="grid grid-cols-2 gap-4">
        {positions.map((position) => (
          <button
            key={position}
            onClick={() => setSelectedVideo(position)}
            className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
              selectedVideo === position
                ? 'custom-button'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <FiVideo className="text-2xl mr-2" />
            <span className="text-base font-medium capitalize">
              {position} Video
            </span>
          </button>
        ))}
      </div>
    );
  };

  // Add this useEffect to handle transcription type changes for uploaded SRT
  useEffect(() => {
    if (transcriptionMethod === 'upload' && srtContent) {
      let newSubtitles;
      const parsed = parseSRT(srtContent);
      
      if (transcriptionType === 'word') {
        // Split each subtitle's text into words
        newSubtitles = parsed.flatMap(subtitle => {
          const words = subtitle.text.split(/\s+/);
          const timePerWord = (subtitle.end - subtitle.start) / words.length;
          
          return words.map((word, idx) => ({
            start: subtitle.start + (idx * timePerWord),
            end: subtitle.start + ((idx + 1) * timePerWord),
            text: word,
            type: 'word'
          }));
        });
      } else if (transcriptionType === 'chunk') {
        // Group words into chunks
        const allWords = parsed.flatMap(subtitle => {
          const words = subtitle.text.split(/\s+/);
          const timePerWord = (subtitle.end - subtitle.start) / words.length;
          
          return words.map((word, idx) => ({
            text: word,
            start: subtitle.start + (idx * timePerWord),
            end: subtitle.start + ((idx + 1) * timePerWord)
          }));
        });

        newSubtitles = [];
        for (let i = 0; i < allWords.length; i += chunkLength) {
          const chunk = allWords.slice(i, i + chunkLength);
          newSubtitles.push({
            start: chunk[0].start,
            end: chunk[chunk.length - 1].end,
            text: chunk.map(w => w.text).join(' '),
            type: 'chunk'
          });
        }
      } else {
        // Sentence-based (default)
        newSubtitles = parsed;
      }

      setParsedSubtitles(newSubtitles);
      setSubtitles(newSubtitles);
      setSrtContent(generateSRT(newSubtitles));
    }
  }, [transcriptionType, chunkLength, srtContent, transcriptionMethod]);

  // Add the transcription type selector UI for uploaded SRT files
  const renderTranscriptionTypeSelector = () => (
    <div className="rounded-lg overflow-hidden">
      <div className="p-6">
        <h3 className="text-xl font-semibold text-white mb-4">
          Transcription Type
        </h3>
        <div className="flex flex-col lg:flex-row gap-4">
          <button
            onClick={() => handleTranscriptionTypeChange('sentence')}
            className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
              transcriptionType === 'sentence'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800  hover:bg-gray-700'
            }`}
          >
            <FiAlignLeft className="text-2xl mr-2" />
            <span className="text-base font-medium">Sentence-based</span>
          </button>
          <button
            onClick={() => handleTranscriptionTypeChange('word')}
            className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
              transcriptionType === 'word'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800  hover:bg-gray-700'
            }`}
          >
            <FiEdit3 className="text-2xl mr-2" />
            <span className="text-base font-medium">Word-by-word</span>
          </button>
          <button
            onClick={() => handleTranscriptionTypeChange('chunk')}
            className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
              transcriptionType === 'chunk'
                ? 'bg-blue-500 text-white'
                : 'bg-gray-800  hover:bg-gray-700'
            }`}
          >
            <FiList className="text-2xl mr-2" />
            <span className="text-base font-medium">Chunked</span>
          </button>
        </div>
        {transcriptionType === 'chunk' && (
          <div className="mt-4">
            <label htmlFor="chunkLength" className="block text-sm font-medium">
              Words per chunk:
            </label>
            <input
              type="number"
              id="chunkLength"
              value={chunkLength}
              onChange={(e) => setChunkLength(Math.max(1, parseInt(e.target.value)))}
              className="mt-2 block w-full rounded-md border-gray-700 text-white px-3 py-2 sm:text-sm bg-gray-700 max-w-[97%] mx-auto"
              min="1"
            />
          </div>
        )}
      </div>
    </div>
  );

  useEffect(() => {
    if (transcriptionMethod === 'transcribe') {
      setCreditsNeeded(1);
    } else {
      setCreditsNeeded(0);
    }
  }, [transcriptionMethod, setCreditsNeeded]);

  const handleTranscriptionTypeChange = (newType) => {
    setTranscriptionType(newType);
    
    // Re-initialize the subtitles with the same content to refresh the handlers
    const refreshedSubtitles = parsedSubtitles.map(subtitle => ({
      ...subtitle,
      text: subtitle.text,
      type: newType
    }));
    
    setParsedSubtitles(refreshedSubtitles);
    setSubtitles(refreshedSubtitles);
    setSrtContent(generateSRT(refreshedSubtitles));
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <div className=" overflow-hidden">
        <div className="p-6 custom-border rounded-lg">
          <h3 className="text-xl font-semibold text-white mb-4">
            Transcription Method
          </h3>
          <div className="flex justify-around flex-col gap-10 lg:flex-row md:flex-row place-items-center	">
            <button
              onClick={() => setTranscriptionMethod('transcribe')}
              className={`box-custom-shadow flex flex-col items-center justify-center p-6 border-2 rounded-lg custom-border duration-200 max-w-[250px] w-full h-[100vh] max-h-[200px] mt-3 ${
                transcriptionMethod === 'transcribe'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              <FiMic
                className={`text-3xl mb-2 h-12 w-12 ${
                  transcriptionMethod === 'transcribe'
                    ? 'text-white'
                    : ' custom-text-color2 '
                }`}
              />
              <span className="text-sm font-medium">Transcribe Video</span>
            </button>

            <button
              onClick={() => setTranscriptionMethod('upload')}
              className={`box-custom-shadow flex flex-col items-center justify-center p-6 border-2 rounded-lg custom-border duration-200 max-w-[250px] w-full h-[100vh] max-h-[200px] mt-3 ${
                transcriptionMethod === 'upload'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              <FiUpload
                className={`text-3xl mb-2 h-12 w-12 ${
                  transcriptionMethod === 'upload'
                    ? 'text-white'
                    : ' custom-text-color2 '
                }`}
              />
              <span className="text-sm font-medium">Upload SRT file</span>
            </button>

            {/* Renamed button from "Crate Trancsript" to "Create Transcript" */}
            <button
              onClick={() => {
                setTranscriptionMethod('create');
                setParsedSubtitles([]); // Initialize empty subtitles
                setSrtContent(''); // Clear existing SRT content
              }}
              className={`box-custom-shadow flex flex-col items-center justify-center p-6 border-2 rounded-lg custom-border duration-200 max-w-[250px] w-full h-[100vh] max-h-[200px] mt-3 ${
                transcriptionMethod === 'create'
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-800 text-white hover:bg-gray-700'
              }`}
            >
              <FiEdit
                className={`text-3xl mb-2 h-12 w-12 ${
                  transcriptionMethod === 'create'
                    ? 'text-white'
                    : ' custom-text-color2 '
                }`}
              />
              <span className="text-sm font-medium">Create Transcript</span>
            </button>
          </div>
        </div>
      </div>

      {transcriptionMethod === 'upload' ? (
        <div className="rounded-lg overflow-hidden">
          <div className="px-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Upload SRT File
            </h3>
            <SrtDropzone onDrop={handleSrtDrop} />
            {srtFile && (
              <p className="mt-2 text-sm text-blue-500 hover:text-blue-400">
                {srtFile.name}
              </p>
            )}
          </div>
        </div>
      ) : transcriptionMethod === 'create' ? (
        <div className="rounded-lg overflow-hidden">
          <div className="px-6">
            <h3 className="text-xl font-semibold text-white mb-2">
              Create Transcript
            </h3>
            {/* The editor is already handled below in the Edit Subtitles section */}
            {/* No additional UI needed here */}
            {/* Optionally, you can add instructions or placeholders */}
            <p className="text-sm text-gray-400 ">
              Start adding your subtitles below.
            </p>
          </div>
        </div>
      ) : (
        <div className=" rounded-lg overflow-hidden">
          <div className="px-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Transcribe Video
            </h3>
            <div className="mb-6">
              {videoType === 'split' && (
                <label className="block text-sm font-medium mb-2">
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
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-500
                 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-colors duration-200"
              >
                {isTranscribing ? (
                  <>
                    <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 
                      7.938l3-2.647z"
                      ></path>
                    </svg>
                    Transcribing...
                  </>
                ) : (
                  <>
                    <FiMic className="mr-2 " />
                    Transcribe Selected Video
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      {((transcriptionMethod === 'transcribe') || (transcriptionMethod === 'upload' && srtContent)) && (
        <div className="rounded-lg overflow-hidden">
          <div className="p-6">
            <h3 className="text-xl font-semibold text-white mb-4">
              Transcription Type
            </h3>
            <div className="flex flex-col lg:flex-row gap-4">
              <button
                onClick={() => handleTranscriptionTypeChange('sentence')}
                className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                  transcriptionType === 'sentence'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-800  hover:bg-gray-700'
                }`}
              >
                <FiAlignLeft className="text-2xl mr-2" />
                <span className="text-base font-medium">Sentence-based</span>
              </button>
              <button
                onClick={() => handleTranscriptionTypeChange('word')}
                className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                  transcriptionType === 'word'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-800  hover:bg-gray-700'
                }`}
              >
                <FiEdit3 className="text-2xl mr-2" />
                <span className="text-base font-medium">Word-by-word</span>
              </button>
              <button
                onClick={() => handleTranscriptionTypeChange('chunk')}
                className={`flex items-center justify-center p-4 rounded-lg transition-all duration-200 ${
                  transcriptionType === 'chunk'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-800  hover:bg-gray-700'
                }`}
              >
                <FiList className="text-2xl mr-2" />
                <span className="text-base font-medium">Chunked</span>
              </button>
            </div>
            {transcriptionType === 'chunk' && (
              <div className="mt-4">
                <label
                  htmlFor="chunkLength"
                  className="block text-sm font-medium "
                >
                  Words per chunk:
                </label>
                <input
                  type="number"
                  id="chunkLength"
                  value={chunkLength}
                  onChange={(e) =>
                    setChunkLength(Math.max(1, parseInt(e.target.value)))
                  }
                  className="mt-2 block w-full rounded-md  border-gray-700 text-white px-3 py-2 sm:text-sm bg-gray-700 max-w-[97%] mx-auto"
                  min="1"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {parsedSubtitles.length > 0 && (
        <div className="rounded-lg overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-white">
                Edit Subtitles
              </h3>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowTiming(!showTiming)}
                  className="flex items-center px-3 py-1 text-sm font-medium text-blue-400 border border-blue-400 rounded-md hover:bg-blue-400 hover:text-white transition-colors duration-200"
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
                <button
                  onClick={handleRevertToOriginal}
                  disabled={!originalTranscript}
                  className="flex items-center px-3 py-1 text-sm font-medium text-green-400 border border-green-400 rounded-md hover:bg-green-400 hover:text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FiRotateCcw className="mr-2" />
                  Revert to Original
                </button>
              </div>
            </div>
            <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
              {parsedSubtitles.map((subtitle, index) => (
                <div
                  key={index}
                  className="bg-gray-800 px-4 py-0.5 rounded-md shadow-sm"
                >
                  {showTiming && (
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2">
                      <span className="text-lg font-medium mb-2 sm:mb-0">
                        #{index + 1}
                      </span>
                      <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                        {renderTimeInput('start', index)}
                        {renderTimeInput('end', index)}
                      </div>
                    </div>
                  )}
                  <textarea
                    rows={showTiming ? '2' : '1'}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white text-lg whitespace-pre-wrap"
                    value={subtitle.text.replace(/\u200B/g, '')}
                    onChange={(e) => handleSubtitleChange(index, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === ' ') {
                        if (transcriptionType === 'sentence' || transcriptionMethod === 'create') {
                          e.preventDefault();
                          const cursorPosition = e.target.selectionStart;
                          const currentText = subtitle.text.replace(/\u200B/g, '');
                          const newText = currentText.slice(0, cursorPosition) + ' ' + currentText.slice(cursorPosition);
                          handleSubtitleChange(index, newText);
                          // Restore cursor position after state update
                          setTimeout(() => {
                            e.target.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
                          }, 0);
                        } else if (transcriptionType === 'chunk') {
                          const currentWords = subtitle.text.trim().split(/\s+/);
                          if (currentWords.length < chunkLength) {
                            e.preventDefault();
                            const cursorPosition = e.target.selectionStart;
                            const currentText = subtitle.text.replace(/\u200B/g, '');
                            const newText = currentText.slice(0, cursorPosition) + ' ' + currentText.slice(cursorPosition);
                            handleSubtitleChange(index, newText);
                            // Restore cursor position after state update
                            setTimeout(() => {
                              e.target.setSelectionRange(cursorPosition + 1, cursorPosition + 1);
                            }, 0);
                          } else {
                            e.preventDefault(); // Prevent space if chunk is full
                          }
                        } else {
                          e.preventDefault(); // Prevent space in word mode
                        }
                      }
                    }}
                    placeholder="Enter subtitle text..."
                  ></textarea>
                  {showTiming && (
                    <div className="flex justify-end mt-2 space-x-2">
                      <button
                        onClick={() => handleDeleteSubtitle(index)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FiTrash2 />
                      </button>
                      <button
                        onClick={() => handleAddSubtitle(index)}
                        className="text-green-400 hover:text-green-300"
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
                className="flex items-center justify-center w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
    if (lines.length < 3) continue;

    const [, timecodes, ...textLines] = lines;
    if (!timecodes) continue;

    const [startTime, endTime] = timecodes.split(' --> ');
    if (!startTime || !endTime) continue;

    try {
      const start = parseTimecode(startTime.trim());
      const end = parseTimecode(endTime.trim());

      subtitles.push({
        start,
        end,
        text: textLines.join('\n'),
        type: 'sentence', // Default to sentence when parsing SRT
      });
    } catch (error) {
      console.error('Error parsing timecode:', error);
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
    case 'hours':
      return hours;
    case 'minutes':
      return minutes;
    case 'seconds':
      return secs;
    case 'milliseconds':
      return ms;
    default:
      return '';
  }
}

function generateSRT(subtitles) {
  return subtitles
    .map((subtitle, index) => {
      return `${index + 1}\n${formatTimecode(subtitle.start)} --> ${formatTimecode(subtitle.end)}\n${subtitle.text}`;
    })
    .join('\n\n');
}
