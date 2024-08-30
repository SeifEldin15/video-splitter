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
    const inputFilename = `input_${Date.now()}.mp4`;
    const outputFilename = `output_${Date.now()}.mp4`;
    const srtFilename = `subtitles_${Date.now()}.srt`;

    const inputPath = path.join(process.cwd(), 'public', 'temp', inputFilename);
    const outputPath = path.join(process.cwd(), 'public', 'generated', outputFilename);
    const srtPath = path.join(process.cwd(), 'public', 'generated', srtFilename);

    // Ensure the directories exist
    await fs.mkdir(path.dirname(inputPath), { recursive: true });
    await fs.mkdir(path.dirname(outputPath), { recursive: true });

    // Save the video file from base64 data
    const videoBuffer = Buffer.from(videoData.videos[0].base64, 'base64');
    await fs.writeFile(inputPath, videoBuffer);

    // Generate SRT file from subtitles
    await generateSrtFile(subtitles, srtPath);

    // Construct FFmpeg command with advanced subtitle styling
    let ffmpegCommand = `"${ffmpegStatic}" -i "${inputPath}" -vf "subtitles='${srtPath.replace(/\\/g, '/').replace(/:/g, '\\:')}':force_style='`;

    // Add subtitle styles
    if (subtitleStyle.fontFamily) {
      ffmpegCommand += `FontName=${subtitleStyle.fontFamily.replace(/\s/g, '\\ ')},`;
    }
    if (subtitleStyle.fontSize) {
      ffmpegCommand += `FontSize=${parseInt(subtitleStyle.fontSize)},`;
    }
    if (subtitleStyle.color) {
      ffmpegCommand += `PrimaryColour=${rgbaToASSColor(subtitleStyle.color)},`;
    }
    if (subtitleStyle.backgroundColor) {
      ffmpegCommand += `BackColour=${rgbaToASSColor(subtitleStyle.backgroundColor)},`;
    }
    if (subtitleStyle.textAlign && subtitleStyle.verticalPosition) {
      ffmpegCommand += `Alignment=${getASSAlignment(subtitleStyle.textAlign, subtitleStyle.verticalPosition)},`;
    }
    ffmpegCommand += `BorderStyle=1,OutlineColour=&H000000&,Outline=1,`;

    if (subtitleStyle.textShadow && subtitleStyle.textShadow !== 'none') {
      ffmpegCommand += `Shadow=1,`;
    } else {
      ffmpegCommand += `Shadow=0,`;
    }

    if (subtitleStyle.textTransform && subtitleStyle.textTransform !== 'none') {
      ffmpegCommand += `${subtitleStyle.textTransform},`;
    }

    ffmpegCommand += `'"`;

    // Add audio if specified
    if (audioSettings && audioSettings.src) {
      ffmpegCommand += ` -i "${audioSettings.src}" -filter_complex "[1:a]volume=${audioSettings.volume}[a1];[0:a][a1]amix=inputs=2:duration=longest"`;
    }

    // Add output file
    ffmpegCommand += ` -c:v libx264 -preset ultrafast -crf 22 -c:a aac  "${outputPath}"`;

    console.log('FFmpeg command:', ffmpegCommand);

    // Execute FFmpeg command
    const { stdout, stderr } = await execAsync(ffmpegCommand);
    console.log('FFmpeg stdout:', stdout);
    console.error('FFmpeg stderr:', stderr);

    // Clean up temporary files
    await fs.unlink(inputPath);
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