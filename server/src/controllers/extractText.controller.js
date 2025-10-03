const textExtractorService = require('../services/textExtractor.service');
const logger = require('../utils/logger');

class ExtractTextController {
  async extractText(req, res, next) {
    try {
      // Handle multipart file upload
      if (req.file) {
        logger.info('Extracting text from uploaded file');
        const text = await textExtractorService.extractFromBuffer(req.file.buffer);
        return res.json({ text });
      }
      
      // Handle raw binary (from n8n)
      if (req.body && Buffer.isBuffer(req.body)) {
        logger.info('Extracting text from raw binary');
        const text = await textExtractorService.extractFromBuffer(req.body);
        return res.json({ text });
      }
      
      // Handle base64 string
      if (req.body && typeof req.body === 'string') {
        logger.info('Extracting text from base64 string');
        const buffer = Buffer.from(req.body, 'base64');
        const text = await textExtractorService.extractFromBuffer(buffer);
        return res.json({ text });
      }
      
      logger.error('No file data received');
      return res.status(400).json({ error: 'No file data received' });
    } catch (error) {
      logger.error('ExtractTextController error', error);
      next(error);
    }
  }
}

module.exports = new ExtractTextController();
