export function getVideoEmbed(url) {
  if (!url) return { type: 'none', src: '' };
  const trimmed = url.trim();

  // Direct video file (.mp4, .webm, .ogg)
  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(trimmed)) {
    return { type: 'video', src: trimmed };
  }

  // Already an embed URL
  if (trimmed.includes('youtube.com/embed/')) {
    return { type: 'iframe', src: trimmed };
  }

  // youtube.com/watch?v=ID
  const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
  if (watchMatch) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${watchMatch[1]}` };
  }

  // youtu.be/ID
  const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
  if (shortMatch) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${shortMatch[1]}` };
  }

  return { type: 'iframe', src: trimmed };
}
