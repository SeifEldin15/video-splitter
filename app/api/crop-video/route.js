import { NextResponse } from "next/server";
import { writeFile, unlink } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import ffmpeg from "fluent-ffmpeg";
import ffmpegStatic from "ffmpeg-static";
import { readFile } from "fs/promises";

// Set the ffmpeg path to use the static build
ffmpeg.setFfmpegPath(ffmpegStatic);

export const config = {
  api: {
    bodyParser: false,
  },
};

export async function POST(request) {
  try {
    const formData = await request.formData();
    const videoFile = formData.get("video");
    const cropData = JSON.parse(formData.get("cropData"));

    if (!videoFile) {
      return NextResponse.json(
        { error: "No video file uploaded" },
        { status: 400 }
      );
    }

    const buffer = await videoFile.arrayBuffer();
    const videoBuffer = Buffer.from(buffer);

    // Create temporary file paths
    const tempDir = tmpdir();
    const inputPath = join(tempDir, `input_${Date.now()}.mp4`);
    const outputPath = join(tempDir, `output_${Date.now()}.mp4`);

    // Write the uploaded file to a temporary location
    await writeFile(inputPath, videoBuffer);

    // Perform video cropping
    await new Promise((resolve, reject) => {
      ffmpeg(inputPath)
        .videoFilters([
          {
            filter: "crop",
            options: {
              w: cropData.width,
              h: cropData.height,
              x: cropData.x,
              y: cropData.y,
            },
          },
        ])
        .output(outputPath)
        .on("end", resolve)
        .on("error", reject)
        .run();
    });

    // Read the output file
    const outputBuffer = await readFile(outputPath);

    // Clean up temporary files
    await Promise.all([unlink(inputPath), unlink(outputPath)]);

    // Return the processed video
    return new NextResponse(outputBuffer, {
      status: 200,
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": 'attachment; filename="cropped_video.mp4"',
      },
    });
  } catch (error) {
    console.error("Error processing video:", error);
    return NextResponse.json(
      { error: "Error processing video" },
      { status: 500 }
    );
  }
}
