// Quality settings and other FFmpeg-specific utilities
export const getQualitySettings = (quality) => {
    switch (quality) {
      case 'low':
        return {
          resolution: '854:480',
          bitrate: '1000k',
          bufsize: '2000k',
          width: 854,
          height: 480
        };
      // ... rest of quality settings
    }
  };
  
  export const loadImage = async (ffmpeg, name, path) => {
    // ... image loading logic
  };
  
  export const loadFont = async (ffmpeg, fontFamily) => {
    // ... font loading logic
  };
  