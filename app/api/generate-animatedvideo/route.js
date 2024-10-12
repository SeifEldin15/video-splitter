import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';
import path from 'path';

const execAsync = promisify(exec);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const { video, subtitles, font, fontSize, color } = req.body;

    // Generate a unique filename for the output
    const outputFilename = `output_${Date.now()}.mp4`;
    const outputPath = path.join(
      process.cwd(),
      'public',
      'generated',
      outputFilename
    );

    // Create a temporary SRT file
    const srtFilename = `subtitles_${Date.now()}.srt`;
    const srtPath = path.join(process.cwd(), 'public', 'temp', srtFilename);
    fs.writeFileSync(srtPath, generateSRTContent(subtitles));

    // Construct the FFmpeg command
    const ffmpegCommand = `ffmpeg -i ${video} -vf "subtitles=${srtPath}:force_style='FontName=${font},FontSize=${fontSize},PrimaryColour=${color.replace('#', '&H')}&'" -c:a copy ${outputPath}`;

    // Execute the FFmpeg command
    await execAsync(ffmpegCommand);

    // Clean up the temporary SRT file
    fs.unlinkSync(srtPath);

    // Generate the download URL
    const downloadUrl = `/generated/${outputFilename}`;

    res.status(200).json({ downloadUrl });
  } catch (error) {
    console.error('Error generating video:', error);
    res.status(500).json({ message: 'Error generating video' });
  }
}

function generateSRTContent(subtitles) {
  return subtitles
    .map((sub, index) => {
      const startTime = formatTime(sub.start);
      const endTime = formatTime(sub.end);
      return `${index + 1}\n${startTime} --> ${endTime}\n${sub.text}\n\n`;
    })
    .join('');
}

function formatTime(seconds) {
  const date = new Date(seconds * 1000);
  const hh = date.getUTCHours().toString().padStart(2, '0');
  const mm = date.getUTCMinutes().toString().padStart(2, '0');
  const ss = date.getUTCSeconds().toString().padStart(2, '0');
  const ms = date.getUTCMilliseconds().toString().padStart(3, '0');
  return `${hh}:${mm}:${ss},${ms}`;
}
