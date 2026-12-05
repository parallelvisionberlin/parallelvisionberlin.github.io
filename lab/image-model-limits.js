// Mirrors the per-model limits enforced before provider submission by lab-worker/worker.mjs.
// Check input files before uploading or reserving paid generations. Originals stay unchanged.
const MIB = 1024 * 1024;
const mib = bytes => (bytes / MIB).toFixed(1);
const mb = bytes => (bytes / 1000000).toFixed(1);

export function modelImageInputIssue(engine, items = [], {count = 1, processing = 'normal'} = {}) {
  const refs = (Array.isArray(items) ? items : [])
    .map(item => item?.file ? item : {file:item})
    .filter(item => item.file && Number.isFinite(Number(item.file.size)));
  if(engine==='gptimage'&&(refs.length>10||refs.some(item=>Number(item.file.size)>10000000)))
    return 'GPT Image accepts up to 10 reference images, at most 10 MB each. Nothing submitted.';
  const total = refs.reduce((sum, item) => sum + Number(item.file.size), 0);
  if (engine === 'zspicy' && refs.length)
    return 'Z-Image Spicy is text-to-image only. Remove reference photographs or choose Qwen Image 3.0. Nothing submitted.';
  if (engine === 'krea3' && refs.length > 4)
    return 'Krea 3 accepts up to four input photographs. Remove extra references. Nothing submitted.';
  if (engine === 'qwen3' && refs.length > 3)
    return 'Qwen Image 3.0 accepts up to three reference photos. Remove extras before generating. Nothing submitted.';
  // Qwen reference photos over 10 MB are converted to private working copies
  // before its quote. Do not reject original files at attachment or Generate.

  // SpicyAPI accepts ten Flash references. Files over 10 MiB use the
  // existing prepared working-copy flow without modifying their originals.
  if (engine === 'flash' && refs.length > 10)
    return 'Seedream Flash accepts up to 10 reference images. Remove extras before generating. No generation submitted.';
  if (['gemini','gemini21'].includes(engine) && total > 14 * MIB)
    return 'Image too large for Nano Banana: ' + mib(total) + ' MiB across ' + refs.length +
      ' reference image(s). This Lab supports a maximum of 14 MiB combined for Nano Banana. Compress or remove references. No generation submitted.';
  const requested = Math.max(1, Number(count) || 1);
  if (engine === 'gemini' && processing === 'batch' && total * requested * 1.38 > 18 * MIB)
    return 'Batch input too large for Nano Banana: ' + refs.length + ' reference image(s) repeated across ' +
      requested + ' generations exceed the Google inline-batch limit. Use fewer references, smaller files or Normal mode. No generation submitted.';
  if (engine === 'kling') {
    for (const item of refs) {
      const {file} = item, name = file.name || 'image';
      if (Number(file.size) > 10000000)
        return 'Image too large for Kling: ' + name + ' (' + mb(file.size) +
          ' MB). Maximum 10 MB per image. Compress the image and try again. No generation submitted.';
      const width = Number(item.width ?? item.ref?.width), height = Number(item.height ?? item.ref?.height);
      if (width > 0 && height > 0) {
        if (width < 300 || height < 300)
          return 'Image too small for Kling: ' + name + ' (' + width + ' × ' + height +
            ' px). Minimum 300 × 300 px. Use a larger image. No generation submitted.';
        const ratio = width / height;
        if (ratio < 0.4 || ratio > 2.5)
          return 'Unsupported image proportions for Kling: ' + name + ' (' + width + ' × ' + height +
            ' px). Kling accepts aspect ratios from 0.4 to 2.5. Crop the image. No generation submitted.';
      }
    }
  }
  return '';
}
