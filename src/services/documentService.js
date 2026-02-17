const fs = require('fs');
const path = require('path');
const { AppError } = require('../utils/errors');
const { validateFile } = require('../utils/validators');
const env = require('../config/env');
const { preprocessImage } = require('./imageService');
const { runOCR, runPdfTextExtraction } = require('./ocrService');
const { upsertEncryptedProfile } = require('./profileService');

const processUploadedDocument = async ({ file, userId }) => {
  validateFile(file, env.uploadMaxBytes);

  const sourcePath = file.path;
  const isPdf = file.mimetype === 'application/pdf';

  let ocr;
  let processedPath = null;

  try {
    if (isPdf) {
      ocr = await runPdfTextExtraction(sourcePath);
    } else {
      processedPath = await preprocessImage(sourcePath);
      ocr = await runOCR(processedPath);
    }
  } catch (err) {
    throw new AppError('OCR processing failed', 422, err.message);
  }

  if (!Object.values(ocr.structured).some(Boolean)) {
    throw new AppError('No structured data could be extracted from document', 422);
  }

  const finalPath = path.resolve(process.cwd(), 'uploads', 'documents', path.basename(sourcePath));
  if (!fs.existsSync(path.dirname(finalPath))) {
    fs.mkdirSync(path.dirname(finalPath), { recursive: true });
  }
  fs.renameSync(sourcePath, finalPath);

  await upsertEncryptedProfile(userId, ocr.structured, finalPath);

  if (processedPath && fs.existsSync(processedPath)) {
    fs.unlinkSync(processedPath);
  }

  return {
    extractedData: ocr.structured,
    fullText: ocr.fullText,
    storedPath: finalPath
  };
};

module.exports = {
  processUploadedDocument
};
