import {
  AbsoluteFill,
  Sequence,
  Video,
  Audio,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from 'remotion';

export const MyComposition = ({
  font,
  fontSize,
  color,
  video,
  subtitles,
  position,
  music,
  musicVolume = 0.2,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();

  const currentTime = frame / fps;
  const currentSubtitle = subtitles.find(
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

  const subtitleStyle = {
    fontFamily: font,
    fontSize: `${fontSize}px`, // Use the scaled fontSize directly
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
    ...(position === 'bottom'
      ? { bottom: 200 }
      : { top: '50%', transform: 'translateY(-50%)' }),
    opacity: opacity,
  };

  return (
    <AbsoluteFill>
      <Sequence from={0}>
        <Video src={video} />
      </Sequence>
      {music && (
        <Sequence from={0}>
          <Audio src={music} volume={musicVolume} />
        </Sequence>
      )}
      <Sequence from={0}>
        <div style={subtitleStyle}>
          {currentSubtitle ? currentSubtitle.text : ''}
        </div>
      </Sequence>
    </AbsoluteFill>
  );
};
