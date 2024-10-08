'use client';

import { useState, useEffect } from 'react';
import {
  FiUpload,
  FiVideo,
  FiFileText,
  FiCheck,
  FiEdit2,
  FiMic,
} from 'react-icons/fi';

export default function SubtitleAdder() {
  const [videoFile, setVideoFile] = useState(null);
  const [srtFile, setSrtFile] = useState(null);
  const [srtContent, setSrtContent] = useState('');
  const [outputUrl, setOutputUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [videoMetadata, setVideoMetadata] = useState(null);
  const [parsedSubtitles, setParsedSubtitles] = useState([]);
  const [transcriptionMethod, setTranscriptionMethod] = useState('upload');
  const [isTranscribing, setIsTranscribing] = useState(false);

  useEffect(() => {
    if (videoFile) {
      const video = document.createElement('video');
      video.preload = 'metadata';
      video.onloadedmetadata = () => {
        URL.revokeObjectURL(video.src);
        setVideoMetadata({
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
          size: videoFile.size,
        });
      };
      video.src = URL.createObjectURL(videoFile);
    }
  }, [videoFile]);

  useEffect(() => {
    if (srtFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSrtContent(e.target.result);
      };
      reader.readAsText(srtFile);
    }
  }, [srtFile]);

  useEffect(() => {
    if (srtContent) {
      setParsedSubtitles(parseSRT(srtContent));
    }
  }, [srtContent]);

  const handleSubtitleChange = (index, newText) => {
    const updatedSubtitles = [...parsedSubtitles];
    updatedSubtitles[index].text = newText;
    setParsedSubtitles(updatedSubtitles);
    setSrtContent(generateSRT(updatedSubtitles));
  };

  const handleTranscribe = async () => {
    if (!videoFile) return;

    // Check file size (5GB limit)
    if (videoFile.size > 5 * 1024 * 1024 * 1024) {
      alert('File size exceeds 5GB limit. Please choose a smaller file.');
      return;
    }

    // Check file type
    const allowedTypes = [
      'video/mp4',
      'video/webm',
      'video/ogg',
      'audio/mpeg',
      'audio/ogg',
      'audio/wav',
    ];
    if (!allowedTypes.includes(videoFile.type)) {
      alert(
        'Unsupported file type. Please choose a valid video or audio file.'
      );
      return;
    }

    setIsTranscribing(true);
    const formData = new FormData();
    formData.append('video', videoFile);

    try {
      console.log('Sending transcription request...');
      console.log('File details:', {
        name: videoFile.name,
        type: videoFile.type,
        size: videoFile.size,
      });

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      console.log('Response status:', response.status);
      const result = await response.json();
      console.log('Response body:', result);

      if (response.ok) {
        setSrtContent(result.srtContent);
        setParsedSubtitles(parseSRT(result.srtContent));
      } else {
        console.error(
          'Error transcribing video:',
          result.error,
          result.details
        );
        alert(
          `Error transcribing video: ${result.error}\n\nDetails: ${result.details}`
        );
      }
    } catch (error) {
      console.error('Fetch error:', error);
      alert('An unexpected error occurred. Please try again.');
    } finally {
      setIsTranscribing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('srtContent', srtContent);

    try {
      const response = await fetch('/api/add-subtitlesV2', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        setOutputUrl(result.outputUrl);
      } else {
        console.error('Error adding subtitles');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="main-content-container">
      <div className="video-editor-header-container ">
        <h1 class="video-editor-header">Video Editor</h1>
        <p>(beta)</p>
      </div>
      <div className="min-h-[50vh] custom-color py-12 px-4 sm:px-6 lg:px-8  flex justify-center flex-col">
        <div className="w-full mx-auto custom-border rounded-xl shadow-md overflow-hidden">
          <div className="p-8">
            <h1 className="text-3xl font-bold  mb-6">Add Subtitles to Video</h1>
            <form onSubmit={handleSubmit} className="space-y-6">
              <FileInput
                id="video"
                label="Select Video File"
                accept="video/*"
                icon={<FiVideo className="custom-text-color2 mr-2 text-3xl" />}
                onChange={(e) => setVideoFile(e.target.files[0])}
                fileName={videoFile?.name}
              />
              {videoMetadata && (
                <div className="mt-2 text-sm text-gray-600">
                  <p>Length: {formatDuration(videoMetadata.duration)}</p>
                  <p>Size: {formatFileSize(videoMetadata.size)}</p>
                  <p>
                    Resolution: {videoMetadata.width}x{videoMetadata.height}
                  </p>
                </div>
              )}

              <div className="mt-4">
                <label className="block text-sm font-medium  mb-2">
                  Subtitle Source
                </label>
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={() => setTranscriptionMethod('upload')}
                    className={`px-4 py-2 rounded-md ${
                      transcriptionMethod === 'upload'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-200 '
                    }`}
                  >
                    Upload SRT
                  </button>
                  <button
                    type="button"
                    onClick={() => setTranscriptionMethod('transcribe')}
                    className={`px-4 py-2 rounded-md ${
                      transcriptionMethod === 'transcribe'
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-200 '
                    }`}
                  >
                    Transcribe Video
                  </button>
                </div>
              </div>

              {transcriptionMethod === 'upload' ? (
                <FileInput
                  id="srt"
                  label="Select SRT File"
                  accept=".srt"
                  icon={
                    <FiFileText className="custom-text-color2 mr-2 text-3xl" />
                  }
                  onChange={(e) => setSrtFile(e.target.files[0])}
                  fileName={srtFile?.name}
                />
              ) : (
                <button
                  type="button"
                  onClick={handleTranscribe}
                  disabled={isTranscribing || !videoFile}
                  className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {isTranscribing ? (
                    <span className="flex items-center">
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
                    </span>
                  ) : (
                    <span className="flex items-center">
                      <FiMic className="mr-2" />
                      Transcribe Video
                    </span>
                  )}
                </button>
              )}

              {parsedSubtitles.length > 0 && (
                <div className="mt-4">
                  <label className="block text-sm font-medium  mb-2">
                    Edit Subtitles
                  </label>
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                    {parsedSubtitles.map((subtitle, index) => (
                      <div
                        key={index}
                        className="bg-gray-50 p-4 rounded-md shadow-sm"
                      >
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium ">
                            #{index + 1}
                          </span>
                          <span className="text-xs text-gray-400">
                            {formatTimecode(subtitle.start)} →{' '}
                            {formatTimecode(subtitle.end)}
                          </span>
                        </div>
                        <textarea
                          rows="2"
                          className="w-full px-3 py-2  border rounded-lg focus:outline-none focus:border-blue-500"
                          value={subtitle.text}
                          onChange={(e) =>
                            handleSubtitleChange(index, e.target.value)
                          }
                        ></textarea>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="flex items-center">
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
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <FiUpload className="mr-2" />
                    Generate Video with Subtitles
                  </span>
                )}
              </button>
            </form>
            {outputUrl && (
              <div className="mt-8">
                <h2 className="text-2xl font-bold  mb-4">Output Video</h2>
                <div className="max-w-sm mx-auto">
                  <video
                    src={outputUrl}
                    controls
                    className="w-full rounded-lg shadow-lg"
                  >
                    Your browser does not support the video tag.
                  </video>
                </div>
                <div className="mt-4 text-center">
                  <a
                    href={outputUrl}
                    download
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    <FiCheck className="mr-2" />
                    Download Video
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FileInput({ id, label, accept, icon, onChange, fileName }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium  mb-2">
        {label}
      </label>
      <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 custom-border2 border-dashed rounded-md">
        <div className="space-y-1 text-center flex-col flex items-center">
          {icon}
          <div className="flex text-sm text-gray-600">
            <label
              htmlFor={id}
              className="relative cursor-pointer rounded-md font-medium custom-text-color2 hover:text-indigo-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-indigo-500"
            >
              <span>Upload a file</span>
              <input
                id={id}
                name={id}
                type="file"
                className="sr-only"
                accept={accept}
                onChange={onChange}
                required
              />
            </label>
          </div>
          <p className="text-xs ">{fileName || 'No file selected'}</p>
        </div>
      </div>
    </div>
  );
}

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
      text: textLines.join('\n'),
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
