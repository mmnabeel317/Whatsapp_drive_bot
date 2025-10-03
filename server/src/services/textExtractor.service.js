const axios = require('axios');
const pdfParse = require('pdf-parse');
const logger = require('../utils/logger');

class TextExtractorService {
  async extractFromBuffer(buffer) {
    try {
      const pdfData = await pdfParse(buffer);
      return pdfData.text;
    } catch (error) {
      logger.error('PDF parsing failed:', error);
      throw new Error('PDF parsing failed');
    }
  }
}

module.exports = new TextExtractorService();
