import { NextResponse } from 'next/server';
import fetch from 'node-fetch';

export async function POST(req) {
  try {
    console.log('API Key present:', process.env.ASSEMBLYAI_API_KEY?.length);

    const formData = await req.formData();
    const video = formData.get('video');

    if (!video) {
      console.error('No video file provided');
      return NextResponse.json(
        { error: 'No video file provided' },
        { status: 400 }
      );
    }

    console.log('Video file details:', {
      name: video.name,
      type: video.type,
      size: video.size,
    });

    // Convert the file to a Buffer
    const bytes = await video.arrayBuffer();
    const buffer = Buffer.from(bytes);

    console.log('Uploading video to AssemblyAI...');
    const uploadResponse = await fetch('https://api.assemblyai.com/v2/upload', {
      method: 'POST',
      headers: {
        Authorization: process.env.ASSEMBLYAI_API_KEY,
        'Content-Type': 'application/octet-stream',
      },
      body: buffer,
    });

    if (!uploadResponse.ok) {
      const errorText = await uploadResponse.text();
      console.error('Failed to upload video. Status:', uploadResponse.status);
      console.error('Error details:', errorText);
      return NextResponse.json(
        {
          error: 'Failed to upload video',
          status: uploadResponse.status,
          details: errorText,
        },
        { status: 500 }
      );
    }

    const { upload_url } = await uploadResponse.json();
    console.log('Video uploaded successfully. URL:', upload_url);

    console.log('Starting transcription job...');
    const transcribeResponse = await fetch(
      'https://api.assemblyai.com/v2/transcript',
      {
        method: 'POST',
        headers: {
          Authorization: process.env.ASSEMBLYAI_API_KEY,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audio_url: upload_url,
          language_code: 'en', // Specify the language of the audio
          speaker_labels: true, // Enable speaker diarization if needed
          format_text: true, // Enable text formatting
          punctuate: true, // Enable automatic punctuation
          // Remove the subtitle_format field for now
        }),
      }
    );

    if (!transcribeResponse.ok) {
      const errorText = await transcribeResponse.text();
      console.error('Failed to start transcription:', errorText);
      return NextResponse.json(
        { error: 'Failed to start transcription', details: errorText },
        { status: 500 }
      );
    }

    const transcriptionResult = await transcribeResponse.json();
    console.log('Transcription job started. ID:', transcriptionResult.id);

    console.log('Polling for transcription completion...');
    let transcript;
    while (true) {
      await new Promise((resolve) => setTimeout(resolve, 3000));

      const pollResponse = await fetch(
        `https://api.assemblyai.com/v2/transcript/${transcriptionResult.id}`,
        {
          headers: {
            Authorization: process.env.ASSEMBLYAI_API_KEY,
          },
        }
      );

      if (!pollResponse.ok) {
        const errorText = await pollResponse.text();
        console.error('Failed to poll transcription status:', errorText);
        return NextResponse.json(
          { error: 'Failed to poll transcription status', details: errorText },
          { status: 500 }
        );
      }

      transcript = await pollResponse.json();

      if (transcript.status === 'completed') {
        console.log('Transcription completed successfully');
        break;
      } else if (transcript.status === 'error') {
        console.error('Transcription failed:', transcript.error);
        return NextResponse.json(
          { error: 'Transcription failed', details: transcript.error },
          { status: 500 }
        );
      }
      console.log('Transcription status:', transcript.status);
    }

    // Fetch the SRT format
    const srtResponse = await fetch(
      `https://api.assemblyai.com/v2/transcript/${transcriptionResult.id}/srt`,
      {
        headers: {
          Authorization: process.env.ASSEMBLYAI_API_KEY,
        },
      }
    );

    if (!srtResponse.ok) {
      const errorText = await srtResponse.text();
      console.error('Failed to fetch SRT:', errorText);
      return NextResponse.json(
        { error: 'Failed to fetch SRT', details: errorText },
        { status: 500 }
      );
    }

    const srtContent = await srtResponse.text();
    return NextResponse.json({ srtContent });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred', details: error.message },
      { status: 500 }
    );
  }
}
