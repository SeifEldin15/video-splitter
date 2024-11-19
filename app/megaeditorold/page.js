'use client';
import { Suspense } from 'react';
import Image from 'next/image';
import React, { useState, useCallback, useEffect, useRef } from 'react';
const SearchParamsHandler = ({ children }) => {
  const searchParams = useSearchParams();
  return children(searchParams);
};
import { Player } from '@remotion/player';
import { MyComposition2 } from '../../components/MyComposition2';
import UploadAndCrop from '../../components/UploadAndCrop';
import Transcribe from '../../components/Transcribe';
import SubtitleStyling from '../../components/SubtitleStyling';
import GenerateVideo from '../../components/GenerateVideo';
import {
  FiUpload,
  FiVideo,
  FiFileText,
  FiCheck,
  FiEdit2,
  FiMic,
  FiChevronRight,
  FiDownload, // Add this import
  FiMaximize,
} from 'react-icons/fi';
import { useSearchParams } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';

const PlaceHolderImage = () => {
  return (
    <Image
      src="/assets/cellPhonePlaceHolder.png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img1By1SideBySide = () => {
  return (
    <Image
      src="/assets/1_1 side by side .png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img1By1Single = () => {
  return (
    <Image
      src="/assets/1_1 single .png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img1By1TopBottom = () => {
  return (
    <Image
      src="/assets/1_1 top and bottonm .png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img916SideBySide = () => {
  return (
    <Image
      src="/assets/9_16 side by side.png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img916Single = () => {
  return (
    <Image
      src="/assets/9_16 single .png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img916TopBottom = () => {
  return (
    <Image
      src="/assets/9_16 top and bottom.png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img169SideBySide = () => {
  return (
    <Image
      src="/assets/16_9 side by side .png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img169Single = () => {
  return (
    <Image
      src="/assets/16_9 single png.png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const Img169TopBottom = () => {
  return (
    <Image
      src="/assets/16_9 top and bottom .png"
      width={300}
      height={600}
      alt="Placeholder for cell phone"
    />
  );
};
const steps = [
  { name: 'Upload & Crop', icon: FiUpload },
  { name: 'Transcribe', icon: FiMic },
  { name: 'Subtitle Styling', icon: FiEdit2 },
  { name: 'Generate', icon: FiVideo },
];

// Create a new component for the credit info section
const CreditInfoSection = ({ creditsNeeded = 0, onCreditsUpdate }) => {
  const [userSession, setUserSession] = useState(null);

  return (
    <Suspense fallback={<div className="credit-info custom-border">Loading credits...</div>}>
      <SearchParamsHandler>
        {(searchParams) => {
          useEffect(() => {
            const checkTokenExpiration = (decodedToken) => {      const currentTime = Math.floor(Date.now() / 1000);
      
      if (!decodedToken || !decodedToken.exp || decodedToken.exp < currentTime) {
        // Token is missing, invalid, or expired
        localStorage.removeItem('sessionToken');
        window.location.href = `${process.env.NEXT_PUBLIC_API_HOST}`;
        return false;
      }
      return true;
    };

    // First check sessiontoken from URL
    const sessionToken = searchParams.get('sessiontoken');
    if (sessionToken) {
      try {
        const decodedToken = jwtDecode(sessionToken);
        if (checkTokenExpiration(decodedToken)) {
          localStorage.setItem('sessionToken', sessionToken);
          setUserSession(decodedToken);
        }
      } catch (error) {
        // console.error('Error decoding session token:', error);
        window.location.href = `${process.env.NEXT_PUBLIC_API_HOST}`;
      }
    } else {
      // If no URL token, check localStorage
      const storedToken = localStorage.getItem('sessionToken');
      if (!storedToken) {
        // No token found at all
        window.location.href = `${process.env.NEXT_PUBLIC_API_HOST}`;
        return;
      }

      try {
        const decodedToken = jwtDecode(storedToken);
        if (checkTokenExpiration(decodedToken)) {
          setUserSession(decodedToken);
        }
      } catch (error) {
        // console.error('Error decoding stored token:', error);
        window.location.href = `${process.env.NEXT_PUBLIC_API_HOST}`;
      }
    }
  }, [searchParams]);

  // Update the credit update handler
  useEffect(() => {
    const handleCreditUpdate = (event) => {
      if (event.detail && event.detail.credits !== undefined) {
        setUserSession(prevSession => ({
          ...prevSession,
          credits: event.detail.credits
        }));
        
        // Dispatch a global event for other components
        const globalEvent = new CustomEvent('globalCreditsUpdated', {
          detail: { credits: event.detail.credits }
        });
        window.dispatchEvent(globalEvent);
      }
    };

    window.addEventListener('creditsUpdated', handleCreditUpdate);
    return () => window.removeEventListener('creditsUpdated', handleCreditUpdate);
  }, []);

  if (!userSession) return null;
  const remainingCredits = userSession.credits - creditsNeeded;

  return (
    <div className="credit-info custom-border">
      <span>Your Credits: {userSession.credits}</span>
      <span className="credits-needed">Credits Needed: {creditsNeeded}</span>
      <span>Remaining Credits: {remainingCredits}</span>
    </div>
  );
}}
</SearchParamsHandler>
</Suspense>
);
};

export default function MegaEditor() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [calculatedValues, setCalculatedValues] = useState({});
  const [isVisible, setIsVisible] = useState(false);
  const [durationInFrames, setDurationInFrames] = useState(1); 
  const [activeSection, setActiveSection] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [videoData, setVideoData] = useState(null);
  const [subtitles, setSubtitles] = useState([]);
  const [subtitleStyle, setSubtitleStyle] = useState({
    fontSize: 42,
    verticalPosition: 30,
    hasEmoji: false,
  });
  const [playerRef, setPlayerRef] = useState(null);
  const [audioSettings, setAudioSettings] = useState(null);

  const [uploadAndCropState, setUploadAndCropState] = useState(null);
  const [transcribeState, setTranscribeState] = useState(null);
  const [subtitleStylingState, setSubtitleStylingState] = useState(null);
  const [generateVideoState, setGenerateVideoState] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [showVideoInPreview, setShowVideoInPreview] = useState(false);

  const [isClient, setIsClient] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);

  const [completedSteps, setCompletedSteps] = useState([
    false,
    false,
    false,
    false,
  ]);

  const [visitedSteps, setVisitedSteps] = useState([true, false, false, false]);

  const scaleFontSize = (size) => size * 3;

  const handleCalculatedValue = (position, value) => {
    setCalculatedValues((prevValues) => ({
      ...prevValues,
      [position]: value,
    }));
    console.log(`Received calculatedValue for ${position}:`, value);

    setDurationInFrames(Math.floor(value));
  };

  useEffect(() => {
    const checkVisibility = () => {
      if (typeof window === 'undefined' || typeof document === 'undefined') {
        return;
      }

      const generateStepButton = document.getElementById(
        'generate-step-button'
      );

      if (!generateStepButton) {
        setIsVisible(false);
        return;
      }

      const isVisible = generateStepButton.offsetParent !== null;
      setIsVisible(isVisible);
    };

    checkVisibility();

    const observer = new MutationObserver(checkVisibility);
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener('scroll', checkVisibility);
    window.addEventListener('resize', checkVisibility);

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', checkVisibility);
      window.removeEventListener('resize', checkVisibility);
    };
  }, []);

  useEffect(() => {
    if ((showModal || showVideoInPreview) && videoData) {
      setIsGenerated(true);
    } else {
      setIsGenerated(false);
    }
  }, [showModal, showVideoInPreview, videoData]);

  useEffect(() => {
    if (videoData && videoData.videos.length > 0) {
      const primaryVideo =
        videoData.videos.find((video) => video.isPrimary) ||
        videoData.videos[0];
      if (primaryVideo) {
        setDurationInFrames(Math.floor(primaryVideo.duration * 30)); 
      }
    }
  }, [videoData]);

  const sections = [
    'Uploads & Crop',
    'Transcribe & Edit Captions',
    'Edit Caption & Effects and Animations',
    'Generate & Download Video',
  ];

  const nextStep = () => {
    setCurrentStep((prev) => {
      const newStep = Math.min(prev + 1, steps.length - 1);
      const updatedCompleted = [...completedSteps];
      updatedCompleted[prev] = true;
      setCompletedSteps(updatedCompleted);

      const updatedVisited = [...visitedSteps];
      updatedVisited[newStep] = true;
      setVisitedSteps(updatedVisited);

      return newStep;
    });
    setActiveSection((prev) => Math.min(prev + 1, sections.length - 1));

    window.scrollTo(0, 0);

    const scrollableContainers = document.querySelectorAll('.custom-scroll');
    scrollableContainers.forEach((container) => {
      container.scrollTop = 0;
    });
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    setActiveSection((prev) => Math.max(prev - 1, 0));

    window.scrollTo(0, 0);

    setTimeout(() => {
      const scrollableContainers = document.querySelectorAll('.custom-scroll');
      scrollableContainers.forEach((container) => {
        container.scrollTop = 0;
      });

      const mainContentContainer = document.querySelector(
        '.main-content-container'
      );
      if (mainContentContainer) {
        mainContentContainer.scrollTop = 0;
      }

      const otherContainers = [
        document.querySelector('.video-editor-header-container'),
        document.querySelector('.preview-side'),
      ];

      otherContainers.forEach((container) => {
        if (container) {
          container.scrollTop = 0;
        }
      });
    }, 0);
  };

  const handleStepCompletion = (stepIndex) => {
    const updatedCompleted = [...completedSteps];
    updatedCompleted[stepIndex] = true;
    setCompletedSteps(updatedCompleted);

    const updatedVisited = [...visitedSteps];
    updatedVisited[stepIndex] = true;
    setVisitedSteps(updatedVisited);
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  const skipToGenerateVideo = () => {
    setCurrentStep(3); 
    setActiveSection(3); 
    setSubtitles([]); 
    setSubtitleStyle({
      color: '#FFFFFF',
      backgroundColor: '#00000000',
      textOutlineColor: '#000000',
      shadowBlur: 10,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      fontSize: 64,
      textAlign: 'center',
      textTransform: 'none',

      textOutline: 'outline',
      textOutlineWidth: 2,
      verticalPosition: 50,
    }); 
    window.scrollTo(0, 0);
  };

  const [audioStatus, setAudioStatus] = useState(null);

  const handleUploadAndCropComplete = (data) => {
    setVideoData(data);
    setShowVideoInPreview(true);
  };

  const handleSubtitleStyleChange = (newStyle) => {
    setSubtitleStyle(prevStyle => ({
      ...prevStyle,
      ...newStyle,
      hasEmoji: newStyle.hasEmoji ?? prevStyle.hasEmoji,
    }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <UploadAndCrop
            setVideoData={handleUploadAndCropComplete}
            state={uploadAndCropState}
            setState={setUploadAndCropState}
            onCalculatedValue={handleCalculatedValue}
            onSkipTranscribe={skipToGenerateVideo}
            onComplete={() => handleStepCompletion(0)}
            audioStatus={audioStatus}
            setAudioStatus={setAudioStatus}
          />
        );
      case 1:
        return (
          <Transcribe
            videoData={videoData}
            setSubtitles={setSubtitles}
            prevStep={prevStep}
            state={transcribeState}
            setState={setTranscribeState}
            userSession={userSession}
            setUserSession={setUserSession}
            onComplete={() => handleStepCompletion(1)}
            setCreditsNeeded={setCreditsNeeded}
          />
        );
      case 2:
        return (
          <SubtitleStyling
            videoData={videoData}
            subtitles={subtitles}
            setSubtitles={setSubtitles}
            setSubtitleStyle={handleSubtitleStyleChange}
            state={subtitleStylingState}
            setState={setSubtitleStylingState}
            onComplete={() => handleStepCompletion(2)}
          />
        );
      case 3:
        return (
          <GenerateVideo
            videoData={videoData}
            subtitles={subtitles}
            subtitleStyle={subtitleStyle}
            audioSettings={audioSettings}
            overlayImage="art.png"
            onComplete={() => handleStepCompletion(3)}
            audioStatus={audioStatus}
            hasLottie={subtitleStyle.hasEmoji}
          />
        );
      default:
        return null;
    }
  };

  const setPlayerRefCallback = useCallback((ref) => {
    setPlayerRef(ref);
  }, []);

  const getCompositionDimensions = () => {
    if (!videoData || !videoData.aspectRatio) {
      return { width: 1920, height: 1080 };
    }

    const aspectRatio = parseAspectRatio(videoData.aspectRatio);
    const baseWidth = 1280; 
    const baseHeight = Math.round(baseWidth / aspectRatio);

    return { width: baseWidth, height: baseHeight };
  };

  const parseAspectRatio = (ratio) => {
    const [width, height] = ratio.split(':').map(Number);
    return width / height;
  };

  const renderPreviewContent = () => {
    if (!isClient) {
      return null;
    }

    const previewDiv = document.getElementById('step-for-preview');
    const videoType = previewDiv
      ? previewDiv.getAttribute('data-video-type')
      : 'single';
    const joinType = previewDiv
      ? previewDiv.getAttribute('data-join-type')
      : null;
    const selectedAspectRatio = previewDiv
      ? previewDiv.getAttribute('data-video-ratio')
      : null;

    if ((showModal || showVideoInPreview) && videoData) {
      return (
        <Player
          component={MyComposition2}
          durationInFrames={durationInFrames} 
          fps={30}
          compositionWidth={getCompositionDimensions().width}
          compositionHeight={getCompositionDimensions().height}
          style={{
            width: '100%',
            height: '100%',
          }}
          inputProps={{
            videoData,
            subtitles,
            subtitleStyle: {
              ...subtitleStyle,
              fontSize: scaleFontSize(subtitleStyle.fontSize), 
            },
            audioSettings,
            hasLottie: subtitleStyle.hasEmoji,
          }}
          controls
          loop
          muted={true} 
        />
      );
    }

    if (videoType === 'single') {
      switch (selectedAspectRatio) {
        case '1:1':
          return <Img1By1Single />;
        case '9:16':
          return <Img916Single />;
        case '16:9':
          return <Img169Single />;
        default:
          return <PlaceHolderImage />;
      }
    }

    if (videoType === 'split') {
      if (joinType === 'vertical') {
        switch (selectedAspectRatio) {
          case '1:1':
            return <Img1By1SideBySide />;
          case '9:16':
            return <Img916SideBySide />;
          case '16:9':
            return <Img169SideBySide />;
          default:
            return <PlaceHolderImage />;
        }
      } else if (joinType === 'horizontal') {
        switch (selectedAspectRatio) {
          case '1:1':
            return <Img1By1TopBottom />;
          case '9:16':
            return <Img916TopBottom />;
          case '16:9':
            return <Img169TopBottom />;
          default:
            return <PlaceHolderImage />;
        }
      }
    }

    return <PlaceHolderImage />;
  };

  const handleSectionClick = (index) => {
    if (
      visitedSteps[index] ||
      index === 0 ||
      (index > 0 && completedSteps[index - 1])
    ) {
      setCurrentStep(index);
      setActiveSection(index);
      window.scrollTo(0, 0);

      const scrollableContainers = document.querySelectorAll('.custom-scroll');
      scrollableContainers.forEach((container) => {
        container.scrollTop = 0;
      });
    }
  };

  const [isGeneratedVideoPresent, setIsGeneratedVideoPresent] = useState(false);

  const downloadButtonRef = useRef(null);
  var Scrolled = false

  useEffect(() => {
    const checkGeneratedVideo = () => {
      const generatedVideoElement = document.getElementById('generatedvideo');
      setIsGeneratedVideoPresent(!!generatedVideoElement);

      if (generatedVideoElement && downloadButtonRef.current && !Scrolled) {
        Scrolled = true
        setTimeout(() => {
          downloadButtonRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });

          setTimeout(() => {
            let highlightCount = 0;
            const runHighlight = () => {
              downloadButtonRef.current.classList.add('highlight-button');

              setTimeout(() => {
                downloadButtonRef.current.classList.remove('highlight-button');
                highlightCount++;
                if (highlightCount < 3) {
                  setTimeout(runHighlight, 1000);
                }
              }, 1000);
            };

            runHighlight();
          }, 2000); // 2-second delay for highlighting
        }, 2000); // 2-second delay for scrolling
      }
    };

    checkGeneratedVideo();

    const observer = new MutationObserver(checkGeneratedVideo);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  const handleDownload = () => {
    const videoElement = document.getElementById('generatedvideo');
    if (videoElement) {
      const videoSrc = videoElement.src;
      const link = document.createElement('a');
      link.href = videoSrc;
      link.download = 'generated_video.mp4'; 
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // console.error('Generated video element not found');
    }
  };

  const requestFullscreen = (element) => {
    if (element.requestFullscreen) {
      element.requestFullscreen();
    } else if (element.webkitRequestFullscreen) { // Safari
      element.webkitRequestFullscreen();
    } else if (element.msRequestFullscreen) { // IE11
      element.msRequestFullscreen();
    } else if (element.mozRequestFullScreen) { // Firefox
      element.mozRequestFullScreen();
    }
  };

  const exitFullscreen = () => {
    if (document.exitFullscreen) {
      document.exitFullscreen();
    } else if (document.webkitExitFullscreen) { // Safari
      document.webkitExitFullscreen();
    } else if (document.msExitFullscreen) { // IE11
      document.msExitFullscreen();
    } else if (document.mozCancelFullScreen) { // Firefox
      document.mozCancelFullScreen();
    }
  };

  const toggleFullscreen = () => {
    const playerContainer = document.querySelector('.player-container'); // Add this class to your Player wrapper
    if (!playerContainer) return;

    if (!document.fullscreenElement && 
        !document.webkitFullscreenElement && 
        !document.msFullscreenElement && 
        !document.mozFullScreenElement) {
      requestFullscreen(playerContainer);
    } else {
      exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      // Handle fullscreen state changes here if needed
      const isFullscreen = !!(document.fullscreenElement || 
                             document.webkitFullscreenElement || 
                             document.msFullscreenElement || 
                             document.mozFullScreenElement);
      // Update state or UI as needed
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, []);

  const [userSession, setUserSession] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('sessionToken');
    if (storedToken) {
      try {
        const decodedToken = jwtDecode(storedToken);
        if (decodedToken) {
          setUserSession(decodedToken);
          // console.log('Parent session from storage:', decodedToken);
        } else {
          throw new Error('Failed to decode token');
        }
      } catch (error) {
        // console.error('Error decoding stored token:', error);
        localStorage.removeItem('sessionToken'); // Remove invalid token
        setUserSession(null);
      }
    }
  }, []); // Empty dependency array means this runs once on component mount

  const [creditsNeeded, setCreditsNeeded] = useState(0);

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchParamsHandler>
        {(searchParams) => {
          useEffect(() => {
            const checkTokenExpiration = (decodedToken) => {
              const currentTime = Math.floor(Date.now() / 1000);
              return decodedToken && decodedToken.exp && decodedToken.exp > currentTime;
            };

            const validateToken = () => {
              const sessionToken = searchParams.get('sessiontoken');
              if (sessionToken) {
                try {
                  const decodedToken = jwtDecode(sessionToken);
                  if (checkTokenExpiration(decodedToken)) {
                    localStorage.setItem('sessionToken', sessionToken);
                    setIsAuthenticated(true);
                    return;
                  }
                } catch (error) {
                  // console.error('Error decoding session token:', error);
                }
              }

              const storedToken = localStorage.getItem('sessionToken');
              if (storedToken) {
                try {
                  const decodedToken = jwtDecode(storedToken);
                  if (checkTokenExpiration(decodedToken)) {
                    setIsAuthenticated(true);
                    return;
                  }
                } catch (error) {
                  // console.error('Error decoding stored token:', error);
                }
              }

              localStorage.removeItem('sessionToken');
              window.location.href = `${process.env.NEXT_PUBLIC_API_HOST}`;
            };

            validateToken();
          }, [searchParams]);

          if (!isAuthenticated) {
            return null;
          }

          return (
            <div className="main-content-container">
              <div className="min-h-screen">
                <div className="rounded-xl overflow-hidden">
                  <nav className="nav-bar">
                    {sections.map((section, index) => (
                      <React.Fragment key={index}>
                        <button
                          onClick={() => handleSectionClick(index)}
                          className={`px-4 py-2 rounded ${
                            visitedSteps[index] || index === currentStep
                              ? 'nav-button-active'
                              : 'nav-button cursor-not-allowed opacity-50'
                          }`}
                          disabled={
                            !visitedSteps[index] &&
                            index !== currentStep &&
                            !(index === 0 || (index > 0 && completedSteps[index - 1]))
                          }
                        >
                          {completedSteps[index] ? (
                            <span>{section}</span>
                          ) : (
                            <span className="text-gray-100">{section}</span>
                          )}
                        </button>
                        {index < sections.length - 1 && (
                          <div
                            className={index < activeSection ? 'line' : 'line2'}
                          ></div>
                        )}
                      </React.Fragment>
                    ))}
                  </nav>
                  {showModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-[9999]">
                      <div className="relative bg-white rounded-lg w-11/12 max-w-4xl h-[90vh] flex flex-col p-4">
                        {videoData ? (
                          <div className="flex-grow relative w-full">
                            <div className="player-container relative w-full h-full">
                              <Player
                                ref={setPlayerRefCallback}
                                component={MyComposition2}
                                durationInFrames={durationInFrames}
                                fps={30}
                                compositionWidth={getCompositionDimensions().width}
                                compositionHeight={getCompositionDimensions().height}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                }}
                                inputProps={{
                                  videoData,
                                  subtitles,
                                  subtitleStyle: {
                                    ...subtitleStyle,
                                    fontSize: scaleFontSize(subtitleStyle.fontSize),
                                  },
                                  audioSettings,
                                  hasLottie: subtitleStyle.hasEmoji,
                                }}
                                controls
                                loop
                                muted={true}
                              />
                              <button 
                                onClick={toggleFullscreen}
                                className="absolute bottom-4 right-4 z-10 p-2 bg-black bg-opacity-50 rounded-full text-white"
                              >
                                <FiMaximize size={20} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-gray-500">No video data available</p>
                        )}
                        <button
                          onClick={() => {
                            setShowModal(false);
                            setShowVideoInPreview(true);
                          }}
                          className="mt-4 px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 self-end"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="">
                    <div className="flex flex-col lg:flex-row lg:space-x-8 p-2">
                      <div className="rounded-lg mt-6 w-full">
                        <div
                          className={`lg:pl-4 md:pl-4 ${
                            currentStep === 0 ? '' : 'pb-9'
                          }  relative w-full custom-color box-custom-shadow rounded-lg lg:h-[670px]  overflow-scroll overflow-x-hidden custom-scroll`}
                        >
                          <h2 className="text-3xl font-bold mb-2 pt-8 ml-[22px]">
                            Create Your Video
                          </h2>
                          <div className="p-6 rounded-lg mt-2">
                            {renderStep()}
                            <div
                              className={`flex justify-end    ${
                                currentStep === 0 ? 'lg:top-[-68px] md:top-[-68px] flex-col' : ''
                              } w-[95%] relative pb-4 mt-5 mx-auto w-full lg:flex-row md:flex-row                                    
 `}
                            >
                              {currentStep > 0 && (
                                <button
                                  onClick={prevStep}
                                  className="absolute left-0 px-6 py-3 border border-transparent text-base font-medium rounded-md text-black bg-white focus:outline-none transition-colors duration-200"
                                >
                                  Back
                                </button>
                              )}
                              {currentStep === steps.length - 1 && isGeneratedVideoPresent && (
                                <button
                                  onClick={() => window.location.reload()}
                                  className="ml-[-25px]  lg:absolute md:absolute left-1/2 transform lg:-translate-x-1/2 md:-translate-x-1/2 px-6 py-3 border border-transparent text-base font-medium rounded-md text-white custom-button focus:outline-none transition-colors duration-200 highlight-button"
                                >
                                  Start New Project
                                </button>
                              )}
                              {(currentStep < steps.length - 1 || (currentStep === steps.length - 1 && isGeneratedVideoPresent)) && (
                                <button
                                  ref={downloadButtonRef}
                                  onClick={currentStep === steps.length - 1 ? handleDownload : nextStep}
                                  disabled={currentStep === 0 && !isGenerated}
                                  className={`
                                    ${currentStep === 0 ? (isVisible ? 'block' : 'hidden') : 'block'}
                                    lg:absolute md:absolute px-6 py-3 border border-transparent text-base font-medium 
                                    rounded-md text-white custom-button focus:outline-none 
                                                                        ${currentStep !== 0 ? 'w-1/2 ' : ''}
                                    flex justify-center lg:max-w-[250px] md:max-w-[250px] max-w-[200px]
                                    ${currentStep === 0 && !isGenerated ? 'opacity-50 cursor-not-allowed bg-gray-400' : ''}
                                    transition-colors duration-200
                                    lg:right-0 md:right-0
                                  `}
                                >
                                  {currentStep === steps.length - 1 ? (
                                    <span className="flex items-center">
                                      <FiDownload className="mr-2" />
                                      Download
                                    </span>
                                  ) : (
                                    <span className="flex items-center">
                                      {steps[currentStep + 1].icon({ className: 'mr-2' })}
                                      Next: {steps[currentStep + 1].name}
                                    </span>
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="w-full lg:w-1/2 custom-color box-custom-shadow rounded-lg mt-6 pt-4">
                        <section className="preview-side h-[650px]">
                          <h2 className="text-xl font-semibold mb-4 text-center">
                            Preview
                          </h2>
                          <div className="phone-frame">
                            <div className="screen">
                              <div className="content custom-color2">
                                {renderPreviewContent()}
                              </div>
                            </div>
                          </div>
                          <Suspense fallback={<div className="credit-info custom-border">Loading credits...</div>}>
                            <CreditInfoSection creditsNeeded={creditsNeeded} />
                          </Suspense>
                        </section>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }}
      </SearchParamsHandler>
    </Suspense>
  );
}