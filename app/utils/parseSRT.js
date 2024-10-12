export default function parseSRT(srtContent) {
  const subtitles = [];
  const subtitleBlocks = srtContent.trim().split('\n\n');

  for (const block of subtitleBlocks) {
    const lines = block.split('\n');
    if (lines.length < 3) continue;

    const timeCode = lines[1].split(' --> ');
    const start = timeStringToSeconds(timeCode[0]);
    const end = timeStringToSeconds(timeCode[1]);
    const text = lines.slice(2).join(' ');

    subtitles.push({ start, end, text });
  }

  return subtitles;
}

function timeStringToSeconds(timeString) {
  const [hours, minutes, seconds] = timeString.split(':');
  return parseInt(hours) * 3600 + parseInt(minutes) * 60 + parseFloat(seconds);
}
