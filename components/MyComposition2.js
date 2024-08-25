import { AbsoluteFill, Sequence, Video, Audio, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

export const MyComposition2 = ({ videoData, subtitles = [], subtitleStyle = {}, audioSettings }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  
  const currentTime = frame / fps;
  const safeSubtitles = Array.isArray(subtitles) ? subtitles : [];
  const currentSubtitle = safeSubtitles.find(
    (subtitle) => currentTime >= subtitle.start && currentTime <= subtitle.end
  );

  const fadeInDuration = 10; // Duration of fade-in animation in frames

  const opacity = spring({
    frame: frame % fadeInDuration,
    from: 0,
    to: 1,
    fps,
    config: {
      damping: 100,
      stiffness: 200,
    },
  });

  const subtitleStyleWithDefaults = {
    fontFamily: font,
    fontSize: `${fontSize}px`,
    color: color,
    textShadow: `
      -1px -1px 0 #000,  
       1px -1px 0 #000,
      -1px  1px 0 #000,
       1px  1px 0 #000,
       0 0 10px #FFF
    `,
    textAlign: 'center',
    width: '100%',
    padding: '20px',
    position: 'absolute',
    ...(position === 'bottom' ? { bottom: 200 } : { top: '50%', transform: 'translateY(-50%)' }),
    opacity: opacity,
    ...subtitleStyle,
  };

  const renderVideos = () => {
    if (!videoData || !videoData.videos) return null;

    if (videoData.videoType === 'single' || videoData.videos.length === 1) {
      return <Video src={videoData.videos[0].url} />;
    } else if (videoData.videoType === 'split' && videoData.videos.length === 2) {
      if (videoData.joinType === 'vertical') {
        return (
          <>
            <Video src={videoData.videos[0].url} style={{ width: '50%', height: '100%', objectFit: 'cover' }} />
            <Video src={videoData.videos[1].url} style={{ width: '50%', height: '100%', objectFit: 'cover', marginLeft: '50%' }} />
          </>
        );
      } else if (videoData.joinType === 'horizontal') {
        return (
          <>
            <Video src={videoData.videos[0].url} style={{ width: '100%', height: '50%', objectFit: 'cover' }} />
            <Video src={videoData.videos[1].url} style={{ width: '100%', height: '50%', objectFit: 'cover', marginTop: '50%' }} />
          </>
        );
      }
    }
    return null;
  };

  return (
    <AbsoluteFill>
      {renderVideos()}
      {currentSubtitle && (
        <Sequence from={0}>
          <div style={subtitleStyleWithDefaults}>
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