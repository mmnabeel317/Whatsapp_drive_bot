const summarizerService = require('../services/summarizer.service');
const logger = require('../utils/logger');

class SummarizeController {
  async summarize(req, res, next) {
    try {
      const { documents, max_summary_chars } = req.body;

      if (!documents || !Array.isArray(documents) || documents.length === 0) {
        return res.status(400).json({ error: 'No documents provided' });
      }

      const result = await summarizerService.summarize(documents, {
        max_summary_chars,
      });

      res.json(result);
    } catch (error) {
      logger.error('SummarizeController error', error);
      next(error);
    }
  }
}

module.exports = new SummarizeController();
