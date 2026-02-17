const { processUploadedDocument } = require('../services/documentService');

const uploadDocument = async (req, res, next) => {
  try {
    const result = await processUploadedDocument({
      file: req.file,
      userId: req.user.userId
    });

    return res.status(200).json({
      message: 'Document processed successfully',
      extracted: result.extractedData,
      fullText: result.fullText
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  uploadDocument
};
