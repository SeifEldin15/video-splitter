import { exec } from "child_process";
import { writeFile, unlink } from "fs/promises";
import { NextResponse } from "next/server";
import path from "path";
import { sendProgressUpdate } from "../generate-video-progress/route";

export async function POST(req) {
  console.log("Video generation started");
  try {
    const {
      topVideoData,
      bottomVideoUrl,
      splitPercentage,
      mirrorTop,
      mirrorBottom,
      zoomTop,
      zoomBottom,
      videoQuality,
    } = await req.json();

    console.log("Received video generation request with parameters:", {
      bottomVideoUrl,
      splitPercentage,
      mirrorTop,
      mirrorBottom,
      zoomTop,
      zoomBottom,
      videoQuality,
    });

    const outputPath = path.join(
      process.cwd(),
      "public",
      "generated-video.mp4"
    );

    // Save top video data
    const topVideoPath = path.join(process.cwd(), "public", "top-video.mp4");
    await saveBase64Video(topVideoData, topVideoPath);
    console.log("Top video saved to:", topVideoPath);

    // Handle bottom video
    let bottomVideoPath = path.join(
      process.cwd(),
      "public",
      "bottom-video.mp4"
    );
    if (!bottomVideoUrl.startsWith("/")) {
      await downloadVideo(bottomVideoUrl, bottomVideoPath);
      console.log("Bottom video downloaded to:", bottomVideoPath);
    } else {
      // If it's a server path, just use it directly
      bottomVideoPath = path.join(process.cwd(), "public", bottomVideoUrl);
      console.log("Using existing bottom video:", bottomVideoPath);
    }

    // Generate FFmpeg command
    const ffmpegCommand = generateFFmpegCommand(
      topVideoPath,
      bottomVideoPath,
      outputPath,
      splitPercentage,
      mirrorTop,
      mirrorBottom,
      zoomTop,
      zoomBottom,
      videoQuality
    );
    console.log("Generated FFmpeg command:", ffmpegCommand);

    // Execute FFmpeg command
    console.log("Executing FFmpeg command...");
    await executeFFmpegCommand(ffmpegCommand);
    console.log("FFmpeg command execution completed");

    // Clean up temporary files
    await unlink(topVideoPath);
    if (!bottomVideoUrl.startsWith("/")) {
      await unlink(bottomVideoPath);
    }
    console.log("Temporary files cleaned up");

    console.log("Video generation completed successfully");
    return NextResponse.json({
      success: true,
      videoUrl: "/generated-video.mp4",
    });
  } catch (error) {
    console.error("Error generating video:", error);
    return NextResponse.json(
      { success: false, error: error.message, stack: error.stack },
      { status: 500 }
    );
  }
}

async function saveBase64Video(base64Data, outputPath) {
  const base64Content = base64Data.split(";base64,").pop();
  const buffer = Buffer.from(base64Content, "base64");
  await writeFile(outputPath, buffer);
}

async function downloadVideo(url, outputPath) {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await writeFile(outputPath, buffer);
}

function generateFFmpegCommand(
  topVideoPath,
  bottomVideoPath,
  outputPath,
  splitPercentage,
  mirrorTop,
  mirrorBottom,
  zoomTop,
  zoomBottom,
  videoQuality
) {
  const topHeight = Math.floor(1920 * (splitPercentage / 100));
  const bottomHeight = 1920 - topHeight;

  const mirrorTopFilter = mirrorTop ? "hflip," : "";
  const mirrorBottomFilter = mirrorBottom ? "hflip," : "";

  // Limit zoom factors to prevent extreme values
  zoomTop = Math.min(Math.max(zoomTop, 1), 5);
  zoomBottom = Math.min(Math.max(zoomBottom, 1), 5);

  const zoomTopFilter =
    zoomTop !== 1
      ? `scale=iw/${zoomTop}:-1,scale=iw*${zoomTop}:ih*${zoomTop},crop=iw/${zoomTop}:ih/${zoomTop},`
      : "";
  const zoomBottomFilter =
    zoomBottom !== 1
      ? `scale=iw/${zoomBottom}:-1,scale=iw*${zoomBottom}:ih*${zoomBottom},crop=iw/${zoomBottom}:ih/${zoomBottom},`
      : "";

  const filterComplex =
    `[0:v]${mirrorTopFilter}${zoomTopFilter}scale=1080:${topHeight}[top];` +
    `[1:v]${mirrorBottomFilter}${zoomBottomFilter}scale=1080:${bottomHeight}[bottom];` +
    `[top][bottom]vstack,setsar=1`;

  const preset = videoQuality === "high" ? "slow" : "veryfast";
  const crf =
    videoQuality === "high" ? "18" : videoQuality === "medium" ? "23" : "28";

  return `ffmpeg -y -i "${topVideoPath}" -i "${bottomVideoPath}" -filter_complex "${filterComplex}" -c:v libx264 -preset ${preset} -crf ${crf} -c:a aac -b:a 192k "${outputPath}"`;
}

function executeFFmpegCommand(command) {
  return new Promise((resolve, reject) => {
    const ffmpegProcess = exec(command);
    let duration = 0;

    ffmpegProcess.stderr.on("data", (data) => {
      console.log("FFmpeg output:", data);
      // Parse duration if not already set
      if (duration === 0) {
        const durationMatch = data.match(
          /Duration: (\d{2}):(\d{2}):(\d{2})\.\d{2}/
        );
        if (durationMatch) {
          duration =
            parseInt(durationMatch[1]) * 3600 +
            parseInt(durationMatch[2]) * 60 +
            parseInt(durationMatch[3]);
          console.log("Video duration:", duration, "seconds");
        }
      }

      // Parse progress
      const timeMatch = data.match(/time=(\d{2}):(\d{2}):(\d{2})\.\d{2}/);
      if (timeMatch && duration > 0) {
        const currentTime =
          parseInt(timeMatch[1]) * 3600 +
          parseInt(timeMatch[2]) * 60 +
          parseInt(timeMatch[3]);
        const progress = Math.min((currentTime / duration) * 100, 100);
        console.log("Current progress:", progress.toFixed(2) + "%");
        sendProgressUpdate(progress);
      }
    });

    ffmpegProcess.on("error", (error) => {
      console.error(`FFmpeg error: ${error}`);
      reject(error);
    });

    ffmpegProcess.on("close", (code) => {
      if (code === 0) {
        console.log("FFmpeg process completed successfully");
        resolve();
      } else {
        console.error(`FFmpeg process exited with code ${code}`);
        reject(new Error(`FFmpeg process exited with code ${code}`));
      }
    });
  });
}
