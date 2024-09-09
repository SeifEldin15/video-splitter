import { exec } from "child_process";
import { writeFile, unlink } from "fs/promises";
import { NextResponse } from "next/server";
import path from "path";

export async function POST(req) {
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

    const outputPath = path.join(
      process.cwd(),
      "public",
      "generated-video.mp4"
    );

    // Save top video data
    const topVideoPath = path.join(process.cwd(), "public", "top-video.mp4");
    await saveBase64Video(topVideoData, topVideoPath);

    // Handle bottom video
    let bottomVideoPath = path.join(
      process.cwd(),
      "public",
      "bottom-video.mp4"
    );
    if (!bottomVideoUrl.startsWith("/")) {
      await downloadVideo(bottomVideoUrl, bottomVideoPath);
    } else {
      // If it's a server path, just use it directly
      bottomVideoPath = path.join(process.cwd(), "public", bottomVideoUrl);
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

    // Execute FFmpeg command
    await executeFFmpegCommand(ffmpegCommand);

    // Clean up temporary files
    await unlink(topVideoPath);
    if (!bottomVideoUrl.startsWith("/")) {
      await unlink(bottomVideoPath);
    }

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
  const splitFilter = `split=2[top][bottom];[top]crop=iw:ih*${
    splitPercentage / 100
  }:0:0[croppedtop];[bottom]crop=iw:ih*${(100 - splitPercentage) / 100}:0:ih*${
    splitPercentage / 100
  }[croppedbottom]`;
  const mirrorTopFilter = mirrorTop ? "hflip," : "";
  const mirrorBottomFilter = mirrorBottom ? "hflip," : "";
  const zoomTopFilter = `scale=${zoomTop * 100}%:${
    zoomTop * 100
  }%,crop=iw/${zoomTop}:ih/${zoomTop}`;
  const zoomBottomFilter = `scale=${zoomBottom * 100}%:${
    zoomBottom * 100
  }%,crop=iw/${zoomBottom}:ih/${zoomBottom}`;

  const crf =
    videoQuality === "high" ? "18" : videoQuality === "medium" ? "23" : "28";

  return `ffmpeg -i "${topVideoPath}" -i "${bottomVideoPath}" -filter_complex "${splitFilter};[croppedtop]${mirrorTopFilter}${zoomTopFilter}[top];[croppedbottom]${mirrorBottomFilter}${zoomBottomFilter}[bottom];[top][bottom]vstack,scale=1080:1920,setsar=1" -c:v libx264 -preset slow -crf ${crf} -c:a aac -b:a 192k "${outputPath}"`;
}

function executeFFmpegCommand(command) {
  return new Promise((resolve, reject) => {
    exec(command, (error, stdout, stderr) => {
      if (error) {
        console.error(`FFmpeg error: ${error}`);
        reject(error);
      } else {
        console.log(`FFmpeg output: ${stdout}`);
        resolve();
      }
    });
  });
}
