const gamePresets = [
  {
    name: 'Castle Mine 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Castle%20Mine%201.mp4',
    thumbnail: '/presetgifs/CastleMine1.gif',
  },
  {
    name: 'Castle Mine 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Castle%20Mine%202.mp4',
    thumbnail: '/presetgifs/CastleMine2.gif',
  },
  {
    name: 'Castle Mine 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Castle%20Mine%203.mp4',
    thumbnail: '/presetgifs/CastleMine3.gif',
  },
  {
    name: 'Castle Mine 4',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Castle%20Mine%204.mp4',
    thumbnail: '/presetgifs/CastleMine4.gif',
  },
  {
    name: 'Edge Run Mine 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Edge%20Run%20Mine%201.mp4',
    thumbnail: '/presetgifs/EdgeRunMine1.gif',
  },
  {
    name: 'Edge Run Mine 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Edge%20Run%20Mine%202.mp4',
    thumbnail: '/presetgifs/EdgeRunMine2.gif',
  },
  {
    name: 'Edge Run Mine 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Edge%20Run%20Mine%203.mp4',
    thumbnail: '/presetgifs/EdgeRunMine3.gif',
  },
  {
    name: 'GTA Mclaren 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/GTA%20Mclaren%201.mp4',
    thumbnail: '/presetgifs/GTAMclaren1.gif',
  },
  {
    name: 'GTA Mclaren 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/GTA%20Mclaren%202.mp4',
    thumbnail: '/presetgifs/GTAMclaren2.gif',
  },
  {
    name: 'GTA Mclaren 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/GTA%20Mclaren%203.mp4',
    thumbnail: '/presetgifs/GTAMclaren3.gif',
  },
  {
    name: 'Garden Mine 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Garden%20Mine%201.mp4',
    thumbnail: '/presetgifs/GardenMine1.gif',
  },
  {
    name: 'Graden Mine 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Graden%20Mine%202.mp4',
    thumbnail: '/presetgifs/GradenMine2.gif',
  },
  {
    name: 'Graden Mine 20 sec',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Graden%20Mine%2020%20sec.mp4',
    thumbnail: '/presetgifs/GradenMine20sec.gif',
  },
  {
    name: 'Graden Mine 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Graden%20Mine%203.mp4',
    thumbnail: '/presetgifs/GradenMine3.gif',
  },
  {
    name: 'Lava Mine 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Lava%20Mine%201.mp4',
    thumbnail: '/presetgifs/LavaMine1.gif',
  },
  {
    name: 'Lava Mine 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Lava%20Mine%202.mp4',
    thumbnail: '/presetgifs/LavaMine2.gif',
  },
  {
    name: 'Lava Mine 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Lava%20Mine%203.mp4',
    thumbnail: '/presetgifs/LavaMine3.gif',
  },
  {
    name: 'Lava Mine 4',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Lava%20Mine%204.mp4',
    thumbnail: '/presetgifs/LavaMine4.gif',
  },
  {
    name: 'Mobile Game 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Mobile%20Game%201.mp4',
    thumbnail: '/presetgifs/MobileGame1.gif',
  },
  {
    name: 'Mobile Game 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Mobile%20Game%202.mp4',
    thumbnail: '/presetgifs/MobileGame2.gif',
  },
  {
    name: 'Mobile Game 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Mobile%20Game%203.mp4',
    thumbnail: '/presetgifs/MobileGame3.gif',
  },
  {
    name: 'Ocean Mine 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Ocean%20Mine%201.mp4',
    thumbnail: '/presetgifs/OceanMine1.gif',
  },
  {
    name: 'Ocean Mine 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Ocean%20Mine%202.mp4',
    thumbnail: '/presetgifs/OceanMine2.gif',
  },
  {
    name: 'Ocean Mine 30 sec',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Ocean%20Mine%2030%20sec.mp4',
    thumbnail: '/presetgifs/OceanMine30sec.gif',
  },
  {
    name: 'Ocean Mines 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Ocean%20Mines%203.mp4',
    thumbnail: '/presetgifs/OceanMines3.gif',
  },
  {
    name: 'Santa Subway 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Santa%20Subway%201.mp4',
    thumbnail: '/presetgifs/SantaSubway1.gif',
  },
  {
    name: 'Santa Subway 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Santa%20Subway%202.mp4',
    thumbnail: '/presetgifs/SantaSubway2.gif',
  },
  {
    name: 'Santa Subway 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Santa%20Subway%203.mp4',
    thumbnail: '/presetgifs/SantaSubway3.gif',
  },
  {
    name: 'Snow Subway 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Snow%20Subway%201.mp4',
    thumbnail: '/presetgifs/SnowSubway1.gif',
  },
  {
    name: 'Snow Subway 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Snow%20Subway%202.mp4',
    thumbnail: '/presetgifs/SnowSubway2.gif',
  },
  {
    name: 'Snow Subway 3',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Snow%20Subway%203.mp4',
    thumbnail: '/presetgifs/SnowSubway3.gif',
  },
  {
    name: 'Snow Subway 30 sec',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Snow%20Subway%2030%20sec.mp4',
    thumbnail: '/presetgifs/SnowSubway30sec.gif',
  },
  {
    name: 'Town Subway 1',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Town%20Subway%201.mp4',
    thumbnail: '/presetgifs/TownSubway1.gif',
  },
  {
    name: 'Town Subway 2',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Town%20Subway%202.mp4',
    thumbnail: '/presetgifs/TownSubway2.gif',
  },
  {
    name: 'Town Subway 20 Sec',
    aspectRatio: '16:9',
    url: 'https://assets.clippergoat.com/editor-assets/videos/Town%20Subway%2020%20Sec.mp4',
    thumbnail: '/presetgifs/TownSubway20Sec.gif',
  },
];

const fs = require('fs');
const { exec } = require('child_process');
const axios = require('axios');
const progress = require('progress-stream');

// Create necessary directories if they don't exist
const directories = ['webm', 'mp4', 'gif'];
directories.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
  }
});

// Function to download a video
async function downloadVideo(url, outputPath) {
  const response = await axios({
    method: 'get',
    url,
    responseType: 'stream',
  });

  const totalLength = response.headers['content-length'];
  const str = progress({
    length: totalLength,
    time: 100 /* ms */,
  });

  response.data.pipe(str).pipe(fs.createWriteStream(outputPath));

  return new Promise((resolve, reject) => {
    str.on('progress', (progress) => {
      console.log(
        `Downloading ${outputPath}: ${Math.round(progress.percentage)}%`
      );
    });

    str.on('finish', () => {
      console.log(`Downloaded ${outputPath}`);
      resolve();
    });

    str.on('error', (err) => {
      reject(err);
    });
  });
}

// Convert each MP4 URL to WEBM and GIF
(async () => {
  for (const preset of gamePresets) {
    const mp4Url = preset.url;
    const mp4FileName = `mp4/${preset.name.replace(/ /g, '_')}.mp4`;
    const webmFileName = `webm/${preset.name.replace(/ /g, '_')}.webm`;
    const gifFileName = `gif/${preset.name.replace(/ /g, '_')}.gif`;

    // Download the video
    await downloadVideo(mp4Url, mp4FileName);

    // Convert to WEBM
    const ffmpegWebmCommand = `ffmpeg -i "${mp4FileName}" -c:v libvpx -crf 30 -b:v 1M -c:a libvorbis "${webmFileName}"`;
    exec(ffmpegWebmCommand, (error, stdout, stderr) => {
      if (error) {
        console.error(
          `Error converting ${mp4FileName} to WEBM: ${error.message}`
        );
        return;
      }
      if (stderr) {
        console.error(`FFmpeg stderr: ${stderr}`);
        return;
      }
      console.log(`Converted ${mp4FileName} to ${webmFileName}`);
    });

    // Convert to GIF (10 seconds)
    const ffmpegGifCommand = `ffmpeg -i "${mp4FileName}" -t 10 -vf "fps=10,scale=320:-1:flags=lanczos" "${gifFileName}"`;
    exec(ffmpegGifCommand, (error, stdout, stderr) => {
      if (error) {
        console.error(
          `Error converting ${mp4FileName} to GIF: ${error.message}`
        );
        return;
      }
      if (stderr) {
        console.error(`FFmpeg stderr: ${stderr}`);
        return;
      }
      console.log(`Converted ${mp4FileName} to ${gifFileName}`);
    });
  }
})();
