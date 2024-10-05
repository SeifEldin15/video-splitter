import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { spawn } from 'child_process';
import path from 'path';
import ffmpeg from 'ffmpeg-static';

export async function POST(req) {
  try {
    const formData = await req.formData();
    const video = formData.get('video');
    const srtContent = formData.get('srtContent');

    if (!video || !srtContent) {
      return NextResponse.json(
        { error: 'Missing video or subtitle content' },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    await mkdir(uploadDir, { recursive: true });

    const videoBuffer = Buffer.from(await video.arrayBuffer());
    const videoPath = path.join(uploadDir, video.name);
    await writeFile(videoPath, videoBuffer);

    const srtPath = path.join(uploadDir, 'subtitles.srt');
    await writeFile(srtPath, srtContent);

    const outputFileName = `output_${Date.now()}.mp4`;
    const outputPath = path.join(uploadDir, outputFileName);

    const ffmpegArgs = [
      '-y',
      '-i',
      videoPath,
      '-vf',
      `subtitles='${srtPath.replace(/\\/g, '/').replace(/:/g, '\\:')}'`,
      '-c:a',
      'copy',
      '-preset',
      'ultrafast',
      '-crf',
      '23',
      outputPath,
    ];

    await new Promise((resolve, reject) => {
      const ffmpegProcess = spawn(ffmpeg, ffmpegArgs);
      ffmpegProcess.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`FFmpeg process exited with code ${code}`));
        }
      });
    });

    const outputUrl = `/uploads/${outputFileName}`;
    return NextResponse.json({ outputUrl });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
