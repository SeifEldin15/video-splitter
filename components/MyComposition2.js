import { AbsoluteFill, Sequence, Video, Audio, useCurrentFrame, useVideoConfig } from 'remotion';

export const MyComposition2 = ({ videoData, subtitles = [], subtitleStyle = {}, audioSettings }) => {
  console.log("MyComposition2 props:", { videoData, subtitles, subtitleStyle, audioSettings });

  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  
  const currentTime = frame / fps;
  const safeSubtitles = Array.isArray(subtitles) ? subtitles : [];
  const currentSubtitle = safeSubtitles.find(
    (subtitle) => currentTime >= subtitle.start && currentTime <= subtitle.end
  );

  const renderVideos = () => {
    if (!videoData || !videoData.videos || videoData.videos.length === 0) {
      console.warn("No valid video data provided");
      return <div style={{ color: 'white', padding: '20px' }}>No video data available</div>;
    }

    const renderVideo = (video, index) => {
      const crop = video.crop || { unit: '%', width: 100, height: 100, x: 0, y: 0 };
      const cropPercentage = {
        x: crop.unit === 'px' ? (crop.x / video.width) * 100 : crop.x,
        y: crop.unit === 'px' ? (crop.y / video.height) * 100 : crop.y,
        width: crop.unit === 'px' ? (crop.width / video.width) * 100 : crop.width,
        height: crop.unit === 'px' ? (crop.height / video.height) * 100 : crop.height,
      };

      const videoStyle = {
        position: 'absolute',
        width: '100%',
        height: '100%',
        objectFit: 'cover',
      };

      const containerStyle = {
        position: 'absolute',
        overflow: 'hidden',
        width: '100%',
        height: '100%',
      };

      if (videoData.videoType === 'split') {
        if (videoData.joinType === 'vertical') {
          containerStyle.width = '50%';
          containerStyle.left = index === 0 ? '0%' : '50%';
        } else if (videoData.joinType === 'horizontal') {
          containerStyle.height = '50%';
          containerStyle.top = index === 0 ? '0%' : '50%';
        }
      }

      return (
        <div key={index} style={containerStyle}>
          <Video
            src={video.url}
            style={{
              ...videoStyle,
              transform: `scale(${100 / cropPercentage.width}, ${100 / cropPercentage.height})`,
              transformOrigin: `${cropPercentage.x}% ${cropPercentage.y}%`,
            }}
          />
        </div>
      );
    };

    return videoData.videos.map(renderVideo);
  };

  return (
    <AbsoluteFill>
      {renderVideos()}
      {currentSubtitle && (
        <Sequence from={0}>
          <div style={{
            position: 'absolute',
            bottom: 50,
            left: 0,
            right: 0,
            textAlign: 'center',
            fontSize: '24px',
            color: 'white',
            textShadow: '0 0 5px black',
            ...subtitleStyle,
          }}>
            {currentSubtitle.text}
          </div>
        </Sequence>
      )}
      {audioSettings && (
        <Sequence from={0}>
          <Audio src={audioSettings.src} volume={0.5} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};