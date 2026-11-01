export function coverCrop(sourceWidth: number, sourceHeight: number, width: number, height: number) {
  const ratio = Math.max(width / sourceWidth, height / sourceHeight);
  const cropWidth = width / ratio;
  const cropHeight = height / ratio;
  return { x: (sourceWidth - cropWidth) / 2, y: (sourceHeight - cropHeight) / 2, width: cropWidth, height: cropHeight };
}

export function productFilter(clarity: number) {
  return `brightness(${clarity / 100}) contrast(${1 + (clarity - 100) / 200})`;
}