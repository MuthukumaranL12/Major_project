const path = require('path');
const { processFormUploadAndFill } = require('../services/formService');

const uploadForm = async (req, res, next) => {
  try {
    const result = await processFormUploadAndFill({
      file: req.file,
      userId: req.user.userId
    });

    const printReadyFile = path.basename(result.printReadyPath || result.downloadPath);

    return res.status(200).json({
      message: 'Form processed and filled successfully',
      formId: result.formId,
      mappedFields: result.mappedFields,
      usedData: result.usedData,
      downloadFile: printReadyFile,
      printReadyFile,
      printReadyFormat: 'pdf'
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  uploadForm
};
