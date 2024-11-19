import lottie from 'lottie-web';
import emojiData from './ffmpegEmojiData.json';

const getEmojiSize = (style, videoData, resolutionWidth) => {
  const isSplitVideo = videoData?.videoType === 'split' && videoData?.videos?.length === 2;
  const isSideBySide = isSplitVideo && videoData?.joinType === 'vertical';
  const is16by9 = videoData?.aspectRatio === '16:9';
  const is1by1 = videoData?.aspectRatio === '1:1';
  
  let multiplier;
  
  if (is16by9) {
    multiplier = 3.2;
    if (isSplitVideo) {
      multiplier = isSideBySide ? 3.2 : 1.6;
    }
  } else if (is1by1) {
    multiplier = 3.7;
    if (isSplitVideo) {
      multiplier = isSideBySide ? 3.8 : 1.85;
    }
  } else {
    multiplier = 5;
    if (isSplitVideo) {
      multiplier = isSideBySide ? 4.8 : 2;
    }
  }
  
  switch (resolutionWidth) {
    case 3840: return style.fontSize * (multiplier * 2);
    case 1920: return style.fontSize * multiplier;
    case 1280: return style.fontSize * (multiplier * 0.67);
    default: return style.fontSize * (multiplier * 0.5);
  }
};

export const convertLottieToFrames = async (style, subtitles, videoQuality, videoData) => {
  try {
    const animations = [];
    let wordPositionIndex = 0;
    const processedTimeBlocks = new Set();
    
    const hiddenContainer = document.createElement('div');
    hiddenContainer.style.position = 'fixed';
    hiddenContainer.style.left = '-9999px';
    hiddenContainer.style.top = '-9999px';
    document.body.appendChild(hiddenContainer);
    
    const qualitySettings = getQualitySettings(videoQuality);
    const resolutionWidth = qualitySettings.width;
    
    const emojiSize = getEmojiSize(style, videoData, resolutionWidth);
    
    const sortedSubtitles = [...subtitles].sort((a, b) => a.start - b.start);
    
    for (const sub of sortedSubtitles) {
      const timeBlockKey = `${sub.start}-${sub.end}`;
      
      if (processedTimeBlocks.has(timeBlockKey)) continue;
      
      const words = sub.text.toLowerCase().split(/\s+/);
      const matchingWord = words.find(word => 
        emojiData.some(emoji => emoji.tags.some(tag => tag.toLowerCase() === word))
      );
      
      if (matchingWord) {
        processedTimeBlocks.add(timeBlockKey);
        
        const matchingEmoji = emojiData.find(emoji => 
          emoji.tags.some(tag => tag.toLowerCase() === matchingWord)
        );
        
        const container = document.createElement('div');
        container.style.width = `${emojiSize}px`;
        container.style.height = `${emojiSize}px`;
        hiddenContainer.appendChild(container);

        const lottiePath = `/lottie/${matchingEmoji.file_name}`;
        
        let lottieData;
        try {
          const response = await fetch(lottiePath);
          if (!response.ok) throw new Error(`Failed to load ${lottiePath}`);
          lottieData = await response.json();
        } catch (err) {
          console.error(`Failed to load Lottie animation from ${lottiePath}, skipping`);
          container.remove();
          continue;
        }

        const animation = lottie.loadAnimation({
          container,
          renderer: 'canvas',
          loop: false,
          autoplay: false,
          animationData: lottieData
        });

        const frames = [];
        const totalFrames = animation.totalFrames;

        for (let i = 0; i < totalFrames; i += 2) {
          animation.goToAndStop(i, true);
          await new Promise(resolve => setTimeout(resolve, 10));
          const canvas = container.querySelector('canvas');
          const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
          frames.push(blob);
        }

        const frameRate = (animation.frameRate || 30) / 2;

        container.remove();

        animations.push({
          frames,
          frameRate,
          totalFrames,
          startTime: sub.start,
          endTime: sub.end,
          tag: matchingWord,
          positionIndex: wordPositionIndex++
        });
      }
    }

    hiddenContainer.remove();
    return animations;
  } catch (err) {
    console.error('Error converting Lottie to frames:', err);
    throw err;
  }
};

const getQualitySettings = (quality) => {
  switch (quality) {
    case 'low':
      return {
        width: 854,
        bitrate: '1M',
        crf: '28',
      };
    case 'medium':
      return {
        width: 1280,
        bitrate: '2M',
        crf: '23',
      };
    case 'high':
      return {
        width: 1920,
        bitrate: '2M',
        crf: '18',
      };
    case 'ultra':
      return {
        width: 3840,
        bitrate: '8M',
        crf: '16',
      };
    default:
      return {
        width: 1280,
        bitrate: '2M',
        crf: '23'
      };
  }
};

export const getAlternatingPosition = (index, verticalPosition, verticalOffset, fontSize, animation, videoQuality, videoData) => {
  const isLargeOffset = animation === 'HormoziViralSentence4' || animation === 'GreenToRedPair' || animation === 'ThinToBold';
  const is16by9 = videoData?.aspectRatio === '16:9';
  const is1by1 = videoData?.aspectRatio === '1:1';
  const is9by16 = videoData?.aspectRatio === '9:16';
  const isSplitVertical = videoData?.videoType === 'split' && videoData?.joinType === 'vertical';
  const isSplit = videoData?.videoType === 'split' && videoData?.joinType !== 'vertical';

  // Calculate base vertical position as percentage of video height
  const baseVerticalPosition = (100 - verticalPosition) / 100;
  
  // Adjust offset multiplier based on aspect ratio and split type
  let offsetMultiplier;
  if (is16by9) {
    offsetMultiplier = isLargeOffset ? 8 : 4;
  } else if (is1by1) {
    offsetMultiplier = isLargeOffset ? 6 : 3;
  } else if (is9by16 && isSplitVertical) {
    offsetMultiplier = isLargeOffset ? 2.5 : 1.5;
  } else {
    offsetMultiplier = isLargeOffset ? 4 : 2;
  }
  
  const offsetPercentage = (fontSize * offsetMultiplier) / 720 * 100;
  
  // Adjust horizontal positions for 9:16 vertical split
  let leftPosition, rightPosition;
  if (is9by16 && isSplitVertical) {
    leftPosition = '(W*0.22-overlay_w/2)';
    rightPosition = '(W*0.77-overlay_w/2)';
  } 
  else if (is9by16 && isSplit) {
    leftPosition = '(W*0.23-overlay_w/2)';
    rightPosition = '(W*0.77-overlay_w/2)';
  }
  else {
    leftPosition = '(W*0.24-overlay_w/2)';
    rightPosition = '(W*0.75-overlay_w/2)';
  }
  
  // Calculate vertical positions using percentages
  const topPosition = `(H*${baseVerticalPosition}-overlay_h/2-H*${offsetPercentage/100})`;
  const bottomPosition = `(H*${baseVerticalPosition}-overlay_h/2+H*${offsetPercentage/100})`;
  
  // Calculate position based on index
  const position = index % 4;
  
  switch (position) {
    case 0: return { x: leftPosition, y: topPosition };
    case 1: return { x: rightPosition, y: topPosition };
    case 2: return { x: leftPosition, y: bottomPosition };
    case 3: return { x: rightPosition, y: bottomPosition };
    default: return { x: leftPosition, y: topPosition };
  }
};

export const processLottieAnimations = async (ffmpegArgs, filterComplex, inputs, subtitles, subtitleStyle, videoQuality, videoData) => {
  const lottieAnimations = await convertLottieToFrames(
    subtitleStyle, 
    subtitles, 
    videoQuality,
    videoData
  );
  
  if (lottieAnimations.length > 0) {
    let processedAnimations = [];  // Create array to store processed animations

    // Write all frame sequences to FFmpeg
    for (let animIndex = 0; animIndex < lottieAnimations.length; animIndex++) {
      const animation = lottieAnimations[animIndex];
      
      // Create frame list for this animation
      const frameList = animation.frames.map((_, index) => {
        return `file 'lottie_${animIndex}_${index.toString().padStart(4, '0')}.png'`;
      }).join('\n');
      
      ffmpegArgs.push(
        '-f', 'concat',
        '-safe', '0',
        '-stream_loop', '-1',
        '-r', animation.frameRate.toString(),
        '-i', `frames_${animIndex}.txt`
      );

      processedAnimations.push({
        frameList,
        frames: animation.frames,
        animIndex,
        animation
      });
    }

    // Update filter complex to handle multiple overlays
    let currentInput = '[v_with_subs]';
    
    lottieAnimations.forEach((animation, index) => {
      const nextInput = index === lottieAnimations.length - 1 ? '[v_with_lottie]' : `[v_with_lottie_${index}]`;
      const verticalOffset = 120 + subtitleStyle.fontSize * 2;
      
      const position = getAlternatingPosition(
        animation.positionIndex,
        subtitleStyle.verticalPosition, 
        verticalOffset,
        subtitleStyle.fontSize,
        subtitleStyle.animation,
        videoQuality,
        videoData
      );

      filterComplex += `; [${inputs + index}:v]setpts=PTS-STARTPTS+${animation.startTime}/TB[lottie_timed_${index}];`;
      filterComplex += `${currentInput}[lottie_timed_${index}]overlay=${position.x}:${position.y}:` +
        `enable='between(t,${animation.startTime},${animation.endTime})'${nextInput}`;
      
      currentInput = nextInput;
    });

    // Add final format conversion
    filterComplex += '; [v_with_lottie]format=yuv420p[v_final]';

    return { filterComplex, lottieAnimations: processedAnimations };  // Return the processed animations
  } else {
    // No Lottie animations found, use regular output
    filterComplex += '; [v_with_subs]format=yuv420p[v_final]';
    return { filterComplex, lottieAnimations: [] };  // Return empty array if no animations
  }
};