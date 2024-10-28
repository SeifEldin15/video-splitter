'use client';

import { useState, useCallback } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { MyComposition } from '../../components/MyComposition';
import parseSRT from '../utils/parseSRT';

export default function CaptionEditor() {
  const [font, setFont] = useState('Arial');
  const [fontSize, setFontSize] = useState(24);
  const [color, setColor] = useState('#FFFFFF');
  const [video, setVideo] = useState(null);
  const [subtitles, setSubtitles] = useState([]);
  const [playerRef, setPlayerRef] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [position, setPosition] = useState('bottom');
  const [music, setMusic] = useState(null);
  const [musicVolume, setMusicVolume] = useState(20);

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setVideo(URL.createObjectURL(file));
    }
  };

  const handleSubtitleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const srtContent = event.target.result;
        const parsedSubtitles = parseSRT(srtContent);
        setSubtitles(parsedSubtitles);
      };
      reader.readAsText(file);
    }
  };

  const handleMusicUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMusic(URL.createObjectURL(file));
    }
  };

  const setPlayerRefCallback = useCallback((ref) => {
    setPlayerRef(ref);
  }, []);

  const handleGenerateVideo = async () => {
    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-animatedvideo', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          video,
          subtitles,
          font,
          fontSize,
          color,
          position,
          music,
          musicVolume: musicVolume / 100,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate video');
      }

      const result = await response.json();
      alert(
        `Video generated successfully! Download URL: ${result.downloadUrl}`
      );
    } catch (error) {
      console.error('Error generating video:', error);
      alert('Failed to generate video. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const fonts = [
    'Arial',
    'Erica One',  
    'Montserrat',
    'Montserrat Black',
    'Montserrat Thin',
    'Montserrat Bold',
    'Verdana',
    'Helvetica',
    'Times New Roman',
    'Courier New',
    'Bungee',
    'Bodoni Moda',
    'Georgia',
    'Palatino Linotype',
    'Garamond',
    'Bookman',
    'Comic Sans MS',
    'Trebuchet MS',
    'ArialBlack',
  ];

  const fontSizeScalingFactor = 3;

  return (
    <div className=" mx-auto min-h-screen  main-content-container">
      <div class="video-editor-header-container">
        <h1 class="video-editor-header">Video Editor</h1>
        <p>(beta)</p>
      </div>
      <nav class="nav-bar">
        <button class="nav-button-active">Uploads & Crop</button>
        <div class="line"></div>
        <button class="nav-button-active">Transcribe & edit captions</button>
        <div class="line"></div>
        <button class="nav-button-active">
          Edit Caption & effects and animations
        </button>
        <div class="line"></div>
        <button class="nav-button">Generate & Download video</button>
      </nav>

      <div className=" pt-6 ">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-full md:w-1/3 space-y-6">
            <div className=" hover-box-shadow p-6 rounded-lg custom-color">
              <h2 className="text-xl font-semibold mb-4 custom-text-color">
                Upload Files
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Video File
                  </label>
                  <input
                    type="file"
                    accept="video/*"
                    onChange={handleVideoUpload}
                    className="w-full p-2 border  rounded-md focus:ring-2 "
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Subtitle File (.srt)
                  </label>
                  <input
                    type="file"
                    accept=".srt"
                    onChange={handleSubtitleUpload}
                    className="w-full p-2 border  rounded-md focus:ring-2 "
                  />
                </div>
              </div>
            </div>

            <div className=" hover-box-shadow p-6 rounded-lg custom-color">
              <h2 className="text-xl font-semibold mb-4 custom-text-color">
                Background Music
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Music File
                  </label>
                  <input
                    type="file"
                    accept="audio/*"
                    onChange={handleMusicUpload}
                    className="w-full p-2 border  rounded-md focus:ring-2 "
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Music Volume
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="72"
                    value={musicVolume}
                    onChange={(e) => setMusicVolume(Number(e.target.value))}
                    className="w-full"
                  />
                  <span className="text-sm ">{musicVolume}%</span>
                </div>
              </div>
            </div>

            <div className="custom-color hover-box-shadow p-6 rounded-lg custom-color">
              <h2 className="text-xl font-semibold mb-4 custom-text-color">
                Caption Styling
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Font
                  </label>
                  <select
                    value={font}
                    onChange={(e) => setFont(e.target.value)}
                    className="w-full p-2 border  rounded-md focus:ring-2 "
                  >
                    {fonts.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium  mb-2">
                    Font Size
                  </label>
                  <input
                    type="number"
                    value={fontSize}
                    onChange={(e) => setFontSize(Number(e.target.value))}
                    className=" w-full p-2 border  rounded-md focus:ring-2  "
                    min="8"
                    max="72"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Color
                  </label>
                  <div className="flex items-center space-x-2">
                    <input
                      type="color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="p-1 border  rounded"
                    />
                    <span className="text-sm ">{color}</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium custom-text-color mb-2">
                    Position
                  </label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    className="w-full p-2 border  rounded-md focus:ring-2 "
                  >
                    <option value="bottom">Bottom</option>
                    <option value="center">Center</option>
                  </select>
                </div>
              </div>
              <div class="preview-container">
                <div class="subtitle-container">
                  <p class="subtitle-text">Sample Subtitle Text</p>
                </div>
              </div>
            </div>
          </div>

          <div className="w-full md:w-2/3">
            <div className="custom-color hover-box-shadow p-6 rounded-lg custom-color">
              <h2 className="text-xl font-semibold mb-4 custom-text-color ">
                Preview
              </h2>
              <div className="flex justify-center">
                <div className="w-full max-w-[calc(100vh*9/16)] aspect-[9/16]">
                  {video ? (
                    <Player
                      ref={setPlayerRefCallback}
                      component={MyComposition}
                      inputProps={{
                        font,
                        fontSize: fontSize * fontSizeScalingFactor, // This will now be a much larger number
                        color,
                        video,
                        subtitles,
                        position,
                        music,
                        musicVolume: musicVolume / 100,
                      }}
                      durationInFrames={300}
                      compositionWidth={1080}
                      compositionHeight={1920}
                      fps={30}
                      style={{
                        width: '100%',
                        height: '100%',
                      }}
                      controls
                    />
                  ) : (
                    <section class="preview-side">
                      <div class="phone-frame">
                        <div class="screen">
                          <div class="notch"></div>
                          <div class="content">
                            {/* Preview content goes here */}
                          </div>
                        </div>
                      </div>
                      <div class="credit-info">
                        <span>Your Credits: 3910</span>
                        <span class="credits-needed">Credits Needed: 1</span>
                        <span>Remaining Credits: 3909</span>
                      </div>
                    </section>
                  )}
                </div>
              </div>

              {playerRef && (
                <div className="mt-4 flex justify-center space-x-4">
                  <button
                    onClick={() => playerRef.seekTo(0)}
                    className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition duration-200"
                  >
                    Restart
                  </button>
                  <button
                    onClick={() => playerRef.play()}
                    className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition duration-200"
                  >
                    Play
                  </button>
                  <button
                    onClick={() => playerRef.pause()}
                    className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition duration-200"
                  >
                    Pause
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={handleGenerateVideo}
            className={`px-6 py-3  text-white rounded-md text-lg font-semibold  transition duration-200 custom-button ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
            disabled={isGenerating}
          >
            {isGenerating ? 'Generating...' : 'Generate Video'}
          </button>
        </div>
      </div>
    </div>
  );
}
