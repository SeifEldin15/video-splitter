import { AbsoluteFill, Sequence, Video, Audio, useCurrentFrame, useVideoConfig, spring, interpolate } from 'remotion';

export const MyComposition2 = ({ font, fontSize, color, videos, videoType, joinType, aspectRatio, subtitles = [], position, music, musicVolume = 0.2, subtitleStyle = {} }) => {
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
    if (videoType === 'single' || videos.length === 1) {
      return <Video src={videos[0]} />;
    } else if (videoType === 'split' && videos.length === 2) {
      if (joinType === 'vertical') {
        return (
          <>
            <Video src={videos[0]} style={{ width: '50%', height: '100%', objectFit: 'cover' }} />
            <Video src={videos[1]} style={{ width: '50%', height: '100%', objectFit: 'cover', marginLeft: '50%' }} />
          </>
        );
      } else if (joinType === 'horizontal') {
        return (
          <>
            <Video src={videos[0]} style={{ width: '100%', height: '50%', objectFit: 'cover' }} />
            <Video src={videos[1]} style={{ width: '100%', height: '50%', objectFit: 'cover', marginTop: '50%' }} />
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
      {music && (
        <Sequence from={0}>
          <Audio src={music} volume={musicVolume} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};