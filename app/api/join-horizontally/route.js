import { NextResponse } from 'next/server';
import ffmpeg from 'ffmpeg-static';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

export async function POST(request) {
  try {
    const data = await request.formData();
    const leftVideo = data.get('leftVideo');
    const rightVideo = data.get('rightVideo');
    const leftCrop = JSON.parse(data.get('leftCrop'));
    const rightCrop = JSON.parse(data.get('rightCrop'));

    console.log('Received data:', { leftCrop, rightCrop });

    if (!leftVideo || !rightVideo || !leftCrop || !rightCrop) {
      return NextResponse.json(
        { error: 'Both videos and crop data are required' },
        { status: 400 }
      );
    }

    // Create temporary directory
    const tempDir = await fs.promises.mkdtemp(
      path.join(os.tmpdir(), 'video-join-')
    );

    // Save uploaded files
    const leftVideoPath = path.join(tempDir, 'left.mp4');
    const rightVideoPath = path.join(tempDir, 'right.mp4');
    const outputPath = path.join(tempDir, 'output.mp4');

    await fs.promises.writeFile(
      leftVideoPath,
      Buffer.from(await leftVideo.arrayBuffer())
    );
    await fs.promises.writeFile(
      rightVideoPath,
      Buffer.from(await rightVideo.arrayBuffer())
    );

    // Updated FFmpeg command for horizontal joining
    const ffmpegProcess = spawn(ffmpeg, [
      '-i',
      leftVideoPath,
      '-i',
      rightVideoPath,
      '-filter_complex',
      `[0:v]crop=${leftCrop.width}:${leftCrop.height}:${leftCrop.x}:${leftCrop.y},scale=640:720:force_original_aspect_ratio=increase,crop=640:720,setsar=1,fps=30[v0];` +
        `[1:v]crop=${rightCrop.width}:${rightCrop.height}:${rightCrop.x}:${rightCrop.y},scale=640:720:force_original_aspect_ratio=increase,crop=640:720,setsar=1,fps=30[v1];` +
        `[v0][v1]hstack=inputs=2[v]`,
      '-map',
      '[v]',
      '-map',
      '0:a?',
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-crf',
      '23',
      '-maxrate',
      '4M',
      '-bufsize',
      '8M',
      '-profile:v',
      'high',
      '-level:v',
      '4.0',
      '-c:a',
      'aac',
      '-b:a',
      '128k',
      '-shortest',
      '-movflags',
      '+faststart',
      '-y',
      outputPath,
    ]);

    // Capture and log FFmpeg output
    ffmpegProcess.stdout.on('data', (data) => {
      console.log(`FFmpeg stdout: ${data}`);
    });

    ffmpegProcess.stderr.on('data', (data) => {
      console.error(`FFmpeg stderr: ${data}`);
    });

    // Wait for FFmpeg to finish
    await new Promise((resolve, reject) => {
      ffmpegProcess.on('close', (code) => {
        if (code === 0) {
          console.log('FFmpeg process completed successfully');
          resolve();
        } else {
          console.error(`FFmpeg process exited with code ${code}`);
          reject(new Error(`FFmpeg process exited with code ${code}`));
        }
      });

      ffmpegProcess.on('error', (err) => {
        console.error(`FFmpeg process error: ${err}`);
        reject(err);
      });
    });

    // Read the output file
    const outputBuffer = await fs.promises.readFile(outputPath);

    // Clean up temporary files
    await fs.promises.rm(tempDir, { recursive: true, force: true });

    // Return the processed video
    return new NextResponse(outputBuffer, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': 'attachment; filename="joined_video.mp4"',
      },
    });
  } catch (error) {
    console.error('Error in video processing:', error);
    return NextResponse.json(
      { error: 'Video processing failed', details: error.message },
      { status: 500 }
    );
  }
}
