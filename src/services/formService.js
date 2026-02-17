const fs = require('fs');
const path = require('path');
const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
const sharp = require('sharp');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const env = require('../config/env');
const { validateFile } = require('../utils/validators');
const { AppError } = require('../utils/errors');
const { runOCR } = require('./ocrService');
const { getDecryptedProfile } = require('./profileService');

const semanticMap = {
  name: 'full_name',
  'full name': 'full_name',
  dob: 'dob',
  'date of birth': 'dob',
  address: 'address',
  id: 'id_number',
  'id number': 'id_number',
  phone: 'phone',
  mobile: 'phone',
  contact: 'phone'
};

const escapeXml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;');

const detectFieldKey = (label) => {
  const normalized = (label || '').toLowerCase();
  return Object.keys(semanticMap).find((key) => normalized.includes(key));
};

const mapDetectedLabels = (labels) => {
  const mapping = {};
  for (const label of labels) {
    const matched = detectFieldKey(label.text);
    if (matched) {
      mapping[label.text] = semanticMap[matched];
    }
  }
  return mapping;
};

const toPrintablePdfFromImage = async (imagePath, outputPdfPath) => {
  const imageBuffer = fs.readFileSync(imagePath);
  const imageMeta = await sharp(imagePath).metadata();

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([
    imageMeta.width || 1200,
    imageMeta.height || 1600
  ]);

  const pngImage = await pdfDoc.embedPng(imageBuffer);
  page.drawImage(pngImage, {
    x: 0,
    y: 0,
    width: page.getWidth(),
    height: page.getHeight()
  });

  const bytes = await pdfDoc.save();
  fs.writeFileSync(outputPdfPath, bytes);
};

const fillPdfForm = async (inputPath, outputPath, userData) => {
  const bytes = fs.readFileSync(inputPath);
  const pdfDoc = await PDFDocument.load(bytes);
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const extractedLabels = [];
  try {
    const form = pdfDoc.getForm();
    const fields = form.getFields();
    fields.forEach((field) => {
      const label = field.getName();
      const matched = detectFieldKey(label);
      if (matched) {
        extractedLabels.push({ text: label });
        const value = userData[semanticMap[matched]] || '';
        if (field.setText) field.setText(value);
      }
    });
    form.flatten();
  } catch (err) {
    // If no AcroForm exists, fall back to static label placement.
  }

  if (!extractedLabels.length) {
    const labelRows = [
      ['Full Name', userData.full_name],
      ['DOB', userData.dob],
      ['Address', userData.address],
      ['ID Number', userData.id_number],
      ['Phone', userData.phone]
    ];
    const page = pages[0];
    const startY = page.getHeight() - 80;
    labelRows.forEach((row, idx) => {
      page.drawText(`${row[0]}: ${row[1] || ''}`, {
        x: 50,
        y: startY - idx * 22,
        size: 12,
        font,
        color: rgb(0, 0, 0)
      });
      extractedLabels.push({ text: row[0] });
    });
  }

  const out = await pdfDoc.save();
  fs.writeFileSync(outputPath, out);

  return {
    labels: extractedLabels,
    mapping: mapDetectedLabels(extractedLabels)
  };
};

const fillImageForm = async (inputPath, outputPath, userData) => {
  const ocr = await runOCR(inputPath);
  const labels = [];

  // Detect likely labels and write values to the right side of detected label boxes.
  const overlays = (ocr.words || [])
    .map((word) => {
      const key = detectFieldKey(word.text);
      if (!key) return null;
      labels.push({ text: word.text });
      const value = userData[semanticMap[key]] || '';
      if (!value) return null;

      const x = (word.bbox?.x1 || 40) + 180;
      const y = (word.bbox?.y1 || 40);
      return `<text x='${x}' y='${y}' font-size='20' fill='black'>${escapeXml(value)}</text>`;
    })
    .filter(Boolean);

  const metadata = await sharp(inputPath).metadata();
  const svg = `<svg width='${metadata.width || 1200}' height='${metadata.height || 1600}' xmlns='http://www.w3.org/2000/svg'>${overlays.join('')}</svg>`;

  await sharp(inputPath)
    .composite([{ input: Buffer.from(svg), top: 0, left: 0 }])
    .toFile(outputPath);

  return {
    labels,
    mapping: mapDetectedLabels(labels)
  };
};

const processFormUploadAndFill = async ({ file, userId }) => {
  validateFile(file, env.uploadMaxBytes);
  const userData = await getDecryptedProfile(userId);
  if (!userData) {
    throw new AppError('No user profile data found. Upload identity document first.', 404);
  }

  const originalExt = path.extname(file.originalname || '').toLowerCase();
  const formFileName = `${uuidv4()}_form${originalExt || (file.mimetype === 'application/pdf' ? '.pdf' : '.png')}`;
  const originalFormPath = path.resolve(process.cwd(), 'uploads', 'forms', formFileName);
  fs.renameSync(file.path, originalFormPath);

  const outputName = `${uuidv4()}_filled.pdf`;
  const outputPath = path.resolve(process.cwd(), 'uploads', 'filled', outputName);

  let detected;
  if (file.mimetype === 'application/pdf') {
    detected = await fillPdfForm(originalFormPath, outputPath, userData);
  } else {
    const tempImagePath = path.resolve(process.cwd(), 'uploads', 'filled', `${uuidv4()}_filled.png`);
    detected = await fillImageForm(originalFormPath, tempImagePath, userData);
    await toPrintablePdfFromImage(tempImagePath, outputPath);
    if (fs.existsSync(tempImagePath)) {
      fs.unlinkSync(tempImagePath);
    }
  }

  const formId = uuidv4();
  await db.query(
    `INSERT INTO forms (id, user_id, original_form_path, filled_form_path, mapping_json)
     VALUES ($1, $2, $3, $4, $5::jsonb)`,
    [formId, userId, originalFormPath, outputPath, JSON.stringify(detected.mapping)]
  );

  return {
    formId,
    downloadPath: outputPath,
    printReadyPath: outputPath,
    mappedFields: detected.mapping,
    usedData: userData
  };
};

module.exports = {
  processFormUploadAndFill
};
