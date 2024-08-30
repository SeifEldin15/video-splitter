import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import ffmpegStatic from 'ffmpeg-static';

const execAsync = promisify(exec);

export async function POST(req) {
  try {
    const { videoData, subtitles, subtitleStyle, audioSettings } = await req.json();

    // Generate unique filenames
    const inputFilenames = videoData.videos.map((_, index) => `input_${Date.now()}_${index}.mp4`);
    const outputFilename = `output_${Date.now()}.mp4`;
    const srtFilename = `subtitles_${Date.now()}.srt`;

    const inputPaths = inputFilenames.map(filename => path.join(process.cwd(), 'public', 'temp', filename));
    const outputPath = path.join(process.cwd(), 'public', 'generated', outputFilename);
    const srtPath = path.join(process.cwd(), 'public', 'generated', srtFilename);

    // Ensure the directories exist
    await fs.mkdir(path.dirname(inputPaths[0]), { recursive: true });
    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    // Save the video files from base64 data
    for (let i = 0; i < videoData.videos.length; i++) {
      const videoBuffer = Buffer.from(videoData.videos[i].base64, 'base64');
      await fs.writeFile(inputPaths[i], videoBuffer);
    }

    // Generate SRT file from subtitles
    await generateSrtFile(subtitles, srtPath);

    // Construct FFmpeg command
    let ffmpegCommand = `"${ffmpegStatic}"`;

    // Add input files
    inputPaths.forEach(inputPath => {
      ffmpegCommand += ` -i "${inputPath}"`;
    });

    ffmpegCommand += ' -filter_complex "';

    const aspectRatio = videoData.aspectRatio;
    let targetWidth, targetHeight;

    switch (aspectRatio) {
      case '9:16':
        targetWidth = 720;
        targetHeight = 1280;
        break;
      case '16:9':
        targetWidth = 1280;
        targetHeight = 720;
        break;
      case '1:1':
        targetWidth = 1080;
        targetHeight = 1080;
        break;
      default:
        targetWidth = 720;
        targetHeight = 1280;
    }

    if (videoData.videoType === 'single') {
      const { crop } = videoData.videos[0];
      ffmpegCommand += `[0:v]crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},` +
        `scale=${targetWidth}:${targetHeight}:force_original_aspect_ratio=decrease,` +
        `pad=${targetWidth}:${targetHeight}:(ow-iw)/2:(oh-ih)/2,` +
        `fps=30[v]`;
    } else if (videoData.videoType === 'split') {
      videoData.videos.forEach((video, index) => {
        const { crop } = video;
        let scaleWidth, scaleHeight;

        if (videoData.joinType === 'vertical') {
          scaleWidth = targetWidth;
          scaleHeight = targetHeight / 2;
        } else { // horizontal
          scaleWidth = targetWidth / 2;
          scaleHeight = targetHeight;
        }

        ffmpegCommand += `[${index}:v]crop=${crop.width}:${crop.height}:${crop.x}:${crop.y},` +
          `scale=${scaleWidth}:${scaleHeight}:force_original_aspect_ratio=decrease,` +
          `pad=${scaleWidth}:${scaleHeight}:(ow-iw)/2:(oh-ih)/2,` +
          `fps=30[v${index}];`;
      });

      if (videoData.joinType === 'vertical') {
        ffmpegCommand += `[v0][v1]vstack=inputs=2[v]`;
      } else { // horizontal
        ffmpegCommand += `[v0][v1]hstack=inputs=2[v]`;
      }
    }

    // Add subtitles
    ffmpegCommand += `;[v]subtitles='${srtPath.replace(/\\/g, '/').replace(/:/g, '\\:')}':` +
      `force_style='FontSize=${subtitleStyle.fontSize || 24},` +
      `FontName=${subtitleStyle.fontFamily || 'Arial'},` +
      `PrimaryColour=${rgbaToASSColor(subtitleStyle.color)},` +
      `BackColour=${rgbaToASSColor(subtitleStyle.backgroundColor)},` +
      `Alignment=${getASSAlignment(subtitleStyle.textAlign, subtitleStyle.verticalPosition)},` +
      `BorderStyle=1,Outline=1,Shadow=0,'[outv]"`;

    // Add output options
    ffmpegCommand += ' -map "[outv]" -map 0:a';
    ffmpegCommand += ' -c:v libx264 -preset superfast -crf 28 -c:a aac -b:a 128k';
    ffmpegCommand += ' -movflags +faststart';
    ffmpegCommand += ' -vsync vfr'; // Variable frame rate output
    ffmpegCommand += ' -progress pipe:1';

    ffmpegCommand += ` "${outputPath}"`;

    console.log('FFmpeg command:', ffmpegCommand);

    // Execute FFmpeg command
    const ffmpeg = exec(ffmpegCommand);

    ffmpeg.stderr.on('data', (data) => {
      console.error('FFmpeg stderr:', data);
    });

    ffmpeg.stdout.on('data', (data) => {
      // Parse progress data
      const lines = data.toString().trim().split('\n');
      const progress = {};
      lines.forEach(line => {
        const [key, value] = line.split('=');
        progress[key] = value;
      });

      // Log progress
      if (progress.out_time_ms) {
        const durationMs = parseInt(progress.out_time_ms);
        const durationSec = durationMs / 1000000;
        console.log(`Progress: ${durationSec.toFixed(2)} seconds processed`);
      }
    });

    await new Promise((resolve, reject) => {
      ffmpeg.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`FFmpeg process exited with code ${code}`));
        }
      });
    });

    // Clean up temporary files
    for (const inputPath of inputPaths) {
      await fs.unlink(inputPath);
    }
    await fs.unlink(srtPath);

    // Return the URL of the generated video
    const videoUrl = `/generated/${outputFilename}`;
    return NextResponse.json({ videoUrl });
  } catch (error) {
    console.error('Error generating video:', error);
    return NextResponse.json({ error: 'Failed to generate video', details: error.message }, { status: 500 });
  }
}

async function generateSrtFile(subtitles, outputPath) {
  let srtContent = '';
  subtitles.forEach((subtitle, index) => {
    srtContent += `${index + 1}\n`;
    srtContent += `${formatTime(subtitle.start)} --> ${formatTime(subtitle.end)}\n`;
    srtContent += `${subtitle.text}\n\n`;
  });
  await fs.writeFile(outputPath, srtContent);
}

function formatTime(seconds) {
  const date = new Date(seconds * 1000);
  const hh = date.getUTCHours().toString().padStart(2, '0');
  const mm = date.getUTCMinutes().toString().padStart(2, '0');
  const ss = date.getUTCSeconds().toString().padStart(2, '0');
  const ms = date.getUTCMilliseconds().toString().padStart(3, '0');
  return `${hh}:${mm}:${ss},${ms}`;
}

// Helper functions for subtitle styling
function rgbaToASSColor(rgba) {
  if (!rgba) return '&HFFFFFFFF'; // Default to white if no color is provided

  // Check if the color is in hex format
  if (rgba.startsWith('#')) {
    const hex = rgba.slice(1);
    const r = parseInt(hex.slice(0, 2), 16);
    const g = parseInt(hex.slice(2, 4), 16);
    const b = parseInt(hex.slice(4, 6), 16);
    const a = hex.length === 8 ? parseInt(hex.slice(6, 8), 16) : 255;
    return `&H${a.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${r.toString(16).padStart(2, '0')}`;
  }

  // If it's in rgba format
  const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*(\d+(?:\.\d+)?))?\)/);
  if (match) {
    const [, r, g, b, a = '1'] = match;
    const alpha = Math.round(parseFloat(a) * 255);
    return `&H${alpha.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${r.toString(16).padStart(2, '0')}`;
  }

  return '&HFFFFFFFF'; // Default to white if parsing fails
}

function getASSAlignment(textAlign, verticalPosition) {
  const horizontal = textAlign === 'left' ? 1 : textAlign === 'right' ? 3 : 2;
  const vertical = verticalPosition < 33 ? 3 : verticalPosition > 66 ? 1 : 2;
  return (vertical - 1) * 3 + horizontal;
}