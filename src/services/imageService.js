const path = require('path');
const sharp = require('sharp');

let cv = null;
try {
  cv = require('opencv4nodejs');
} catch (err) {
  // Fallback path uses Sharp only when OpenCV binding is not available.
}

const preprocessImage = async (inputPath) => {
  const outputPath = path.resolve(process.cwd(), 'uploads', 'documents', `${path.basename(inputPath)}_processed.png`);

  if (cv) {
    const mat = cv.imread(inputPath);
    const gray = mat.bgrToGray();
    const denoised = gray.gaussianBlur(new cv.Size(3, 3), 0);

    // Deskew approximation using image moments and affine transform.
    const moments = denoised.moments();
    const skew = moments.mu11 / (moments.mu02 || 1);
    const warpMat = new cv.Mat([
      [1, skew, -0.5 * denoised.rows * skew],
      [0, 1, 0]
    ], cv.CV_64F);
    const deskewed = denoised.warpAffine(
      warpMat,
      new cv.Size(denoised.cols, denoised.rows),
      cv.INTER_LINEAR,
      cv.BORDER_CONSTANT,
      new cv.Vec(255, 255, 255)
    );

    const normalized = deskewed.equalizeHist();
    cv.imwrite(outputPath, normalized);
    return outputPath;
  }

  // Sharp fallback: grayscale + denoise + normalize (no true geometric deskew).
  await sharp(inputPath)
    .grayscale()
    .median(1)
    .normalize()
    .toFile(outputPath);

  return outputPath;
};

module.exports = {
  preprocessImage
};
