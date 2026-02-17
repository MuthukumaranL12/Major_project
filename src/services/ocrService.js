const fs = require('fs');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');

const extractStructuredFields = (text) => {
  const patterns = {
    full_name: /(?:name|full\s*name)[:\s]+([A-Za-z\s.'-]{3,})/i,
    dob: /(?:dob|date\s*of\s*birth)[:\s]+([0-3]?\d[\/\-.][01]?\d[\/\-.](?:19|20)?\d\d)/i,
    address: /(?:address)[:\s]+(.{10,120})/i,
    id_number: /(?:id\s*(?:no|number)?|aadhaar|passport|ssn)[:\s#-]*([A-Z0-9-]{5,25})/i,
    phone: /(?:phone|mobile|contact)[:\s]+(\+?\d[\d\s-]{7,15}\d)/i
  };

  return {
    full_name: (text.match(patterns.full_name)?.[1] || '').trim(),
    dob: (text.match(patterns.dob)?.[1] || '').trim(),
    address: (text.match(patterns.address)?.[1] || '').trim(),
    id_number: (text.match(patterns.id_number)?.[1] || '').trim(),
    phone: (text.match(patterns.phone)?.[1] || '').trim()
  };
};

const runOCR = async (filePath) => {
  const result = await Tesseract.recognize(filePath, 'eng');
  const fullText = result.data.text || '';
  const structured = extractStructuredFields(fullText);

  return {
    fullText,
    structured,
    words: result.data.words || []
  };
};

const runPdfTextExtraction = async (filePath) => {
  const buffer = fs.readFileSync(filePath);
  const result = await pdfParse(buffer);
  const fullText = result.text || '';

  return {
    fullText,
    structured: extractStructuredFields(fullText),
    words: []
  };
};

module.exports = {
  runOCR,
  runPdfTextExtraction,
  extractStructuredFields
};
