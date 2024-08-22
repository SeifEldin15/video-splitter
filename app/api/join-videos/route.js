import { NextResponse } from "next/server";
import ffmpeg from "ffmpeg-static";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

export async function POST(request) {
  const data = await request.formData();
  const topVideo = data.get("topVideo");
  const bottomVideo = data.get("bottomVideo");

  if (!topVideo || !bottomVideo) {
    return NextResponse.json(
      { error: "Both videos are required" },
      { status: 400 }
    );
  }

  // Create temporary directory
  const tempDir = await fs.promises.mkdtemp(
    path.join(os.tmpdir(), "video-join-")
  );

  // Save uploaded files
  const topVideoPath = path.join(tempDir, "top.mp4");
  const bottomVideoPath = path.join(tempDir, "bottom.mp4");
  const outputPath = path.join(tempDir, "output.mp4");

  await fs.promises.writeFile(
    topVideoPath,
    Buffer.from(await topVideo.arrayBuffer())
  );
  await fs.promises.writeFile(
    bottomVideoPath,
    Buffer.from(await bottomVideo.arrayBuffer())
  );

  // Updated FFmpeg command with optimizations
  const ffmpegProcess = spawn(ffmpeg, [
    "-i",
    topVideoPath,
    "-i",
    bottomVideoPath,
    "-filter_complex",
    "[0:v]scale=720:640:force_original_aspect_ratio=increase,crop=720:640,setsar=1,fps=30[v0];" +
      "[1:v]scale=720:640:force_original_aspect_ratio=increase,crop=720:640,setsar=1,fps=30[v1];" +
      "[v0][v1]vstack=inputs=2[v]",
    "-map",
    "[v]",
    "-map",
    "0:a?",
    "-map",
    "1:a?",
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-crf",
    "23",
    "-maxrate",
    "4M",
    "-bufsize",
    "8M",
    "-profile:v",
    "high",
    "-level:v",
    "4.0",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-movflags",
    "+faststart",
    "-y",
    outputPath,
  ]);

  // Capture and log FFmpeg output
  ffmpegProcess.stdout.on("data", (data) => {
    console.log(`FFmpeg stdout: ${data}`);
  });

  ffmpegProcess.stderr.on("data", (data) => {
    console.error(`FFmpeg stderr: ${data}`);
  });

  // Wait for FFmpeg to finish
  try {
    await new Promise((resolve, reject) => {
      ffmpegProcess.on("close", (code) => {
        if (code === 0) {
          console.log("FFmpeg process completed successfully");
          resolve();
        } else {
          console.error(`FFmpeg process exited with code ${code}`);
          reject(new Error(`FFmpeg process exited with code ${code}`));
        }
      });

      ffmpegProcess.on("error", (err) => {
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
        "Content-Type": "video/mp4",
        "Content-Disposition": 'attachment; filename="joined_video.mp4"',
      },
    });
  } catch (error) {
    console.error("Error in video processing:", error);

    // Clean up temporary files
    await fs.promises.rm(tempDir, { recursive: true, force: true });

    return NextResponse.json(
      { error: "Video processing failed" },
      { status: 500 }
    );
  }
}
