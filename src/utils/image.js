// ImageBB (i.ibb.co) always serves the original upload — its API `thumb`/
// `medium` URLs point back at the same multi-MB file, and no `w`/`thumb` query
// param resizes it. To actually shrink those images we hand them to Next's
// Image Optimization API, which reads the remote file once and serves a
// resized, re-encoded copy for every requested width (TASK 6.4).
//
// Only i.ibb.co URLs are rewritten; local assets and other hosts are returned
// untouched so the caller can drop this in front of any `<img src>`.
const IMGBB_HOST = /^https?:\/\/i\.ibb\.co\//i;

// Must be a value from `images.deviceSizes` / `images.imageSizes`, otherwise
// the optimizer answers 400. `nearestImageWidth` snaps an arbitrary request to
// the closest allowed breakpoint.
const ALLOWED_WIDTHS = [
  16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048,
  3840,
];

export function nearestImageWidth(width) {
  if (!Number.isFinite(width) || width <= 0) return 640;
  return ALLOWED_WIDTHS.reduce((closest, candidate) =>
    Math.abs(candidate - width) < Math.abs(closest - width) ? candidate : closest
  );
}

/**
 * Rewrite an ImageBB URL through Next's optimizer so the browser downloads a
 * sized/re-encoded copy instead of the original. Any other URL passes through
 * unchanged.
 *
 * @param {string} src        Original image URL.
 * @param {number} width      Desired rendered width (snapped to an allowed size).
 * @param {number} quality    Encoded quality; 75 is the only configured value.
 * @returns {string}          Optimizer URL, or the original `src`.
 */
export function optimizedImageUrl(src, width = 640, quality = 75) {
  if (!src || typeof src !== "string" || !IMGBB_HOST.test(src)) return src;

  const w = nearestImageWidth(width);
  return `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=${quality}`;
}
