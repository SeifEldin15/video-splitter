import { NextResponse } from 'next/server';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import ffmpegStatic from 'ffmpeg-static';
import os from 'os';

const execAsync = promisify(exec);

export async function POST(req) {
  try {
    const {
      videoData,
      subtitles,
      subtitleStyle,
      audioSettings,
      videoFormat,
      videoQuality,
      includeSubtitles,
    } = await req.json();

    console.log('Received videoQuality:', videoQuality);
    console.log('FFmpeg path:', ffmpegStatic);

    // Generate unique filenames
    const inputFilename = `input_${Date.now()}.mp4`;
    const outputFilename = `output_${Date.now()}.${videoFormat}`;
    const srtFilename = `subtitles_${Date.now()}.srt`;

    const tempDir = os.tmpdir();
    const inputPath = path.join(tempDir, inputFilename);
    const srtPath = path.join(tempDir, srtFilename);
    const outputPath = path.join(
      process.cwd(),
      'public',
      'generated',
      outputFilename
    );

    // Ensure the output directory exists
    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    // Save the video file from base64 data
    const videoBuffer = Buffer.from(videoData.videos[0].base64, 'base64');
    await fs.writeFile(inputPath, videoBuffer);

    // Generate SRT file from subtitles if included
    if (includeSubtitles && subtitles) {
      await generateSrtFile(subtitles, srtPath);
    }

    // Construct FFmpeg command
    let ffmpegCommand = `"${ffmpegStatic}" -i "${inputPath.replace(/\\/g, '/')}"`;

    // Video processing filters
    ffmpegCommand += ` -vf "scale=${getVideoQualityDimensions(videoQuality)}:force_original_aspect_ratio=decrease,pad=${getVideoQualityDimensions(videoQuality)}:(ow-iw)/2:(oh-ih)/2`;

    // Add subtitles if included
    if (includeSubtitles && subtitles) {
      ffmpegCommand += `,subtitles='${srtPath.replace(/\\/g, '/').replace(/:/g, '\\:')}'`;
    }

    ffmpegCommand += `"`;

    // Set video codec and quality
    ffmpegCommand += ` -c:v libx264 -preset ultrafast -crf ${getVideoCRF(videoQuality)}`;

    // Set audio codec
    ffmpegCommand += ` -c:a aac -b:a 128k`;

    ffmpegCommand += ' -movflags +faststart';
    ffmpegCommand += ` "${outputPath.replace(/\\/g, '/')}"`;

    console.log('FFmpeg command:', ffmpegCommand);

    // Execute FFmpeg command
    try {
      const { stdout, stderr } = await execAsync(ffmpegCommand);
      console.log('FFmpeg output:', stdout);
      if (stderr) console.error('FFmpeg stderr:', stderr);
    } catch (error) {
      console.error('FFmpeg error:', error);
      console.error('FFmpeg stderr:', error.stderr);
      throw error;
    }

    // Clean up temporary files
    await fs.unlink(inputPath);
    if (includeSubtitles && subtitles) {
      await fs.unlink(srtPath);
    }

    // Return the URL of the generated video
    const videoUrl = `/generated/${outputFilename}`;
    return NextResponse.json({ videoUrl });
  } catch (error) {
    console.error('Error generating video:', error);
    return NextResponse.json(
      { error: 'Failed to generate video', details: error.message },
      { status: 500 }
    );
  }
}

// Helper functions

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

function getVideoQualityDimensions(quality) {
  const dimensions = {
    low: '854:480',
    medium: '1280:720',
    high: '1920:1080',
    ultra: '3840:2160',
  };
  return dimensions[quality] || dimensions.medium;
}

function getVideoCRF(quality) {
  const crfValues = {
    low: 28,
    medium: 23,
    high: 18,
    ultra: 15,
  };
  return crfValues[quality] || crfValues.medium;
}
