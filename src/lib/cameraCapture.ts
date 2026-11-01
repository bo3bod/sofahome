export function coverCrop(sourceWidth: number, sourceHeight: number, width: number, height: number) {
  const ratio = Math.max(width / sourceWidth, height / sourceHeight);
  const cropWidth = width / ratio;
  const cropHeight = height / ratio;
  return { x: (sourceWidth - cropWidth) / 2, y: (sourceHeight - cropHeight) / 2, width: cropWidth, height: cropHeight };
}

export function productOpacity(visibility: number) {
  return Math.min(100, Math.max(0, visibility)) / 100;
}