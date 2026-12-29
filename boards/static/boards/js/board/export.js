// Saving the board as a PNG picture
import { canvas } from './draw.js';

export function savePNG() {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const c = out.getContext('2d');
  c.drawImage(canvas, 0, 0);
  c.globalCompositeOperation = 'destination-over';
  c.fillStyle = '#FFF8F2';
  c.fillRect(0, 0, out.width, out.height);
  out.toBlob(async blob => {
    const file = new File([blob], 'whiteboard.png', { type: 'image/png' });
    // phones: open the share menu, which can save to Photos or Files
    if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if (error.name === 'AbortError') return;  // the person closed the menu
      }
    }
    // computers, or phones without file sharing: normal download
    const link = document.createElement('a');
    link.download = 'whiteboard.png';
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }, 'image/png');
}