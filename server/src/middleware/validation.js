const Joi = require('joi');
const logger = require('../utils/logger');

const extractText = (req, res, next) => {
  // Skip validation for raw binary uploads
  // The controller will handle validation
  next();
};

const summarize = (req, res, next) => {
  const schema = Joi.object({
    documents: Joi.array()
      .items(
        Joi.object({
          name: Joi.string().required(),
          text: Joi.string().required(),
          type: Joi.string().optional(),
        }),
      )
      .min(1)
      .required(),
    max_summary_chars: Joi.number().integer().min(100).max(5000).default(2000),
  });

  const { error, value } = schema.validate(req.body);

  if (error) {
    logger.error(`Validation error: ${error.message}`);
    return res.status(400).json({ error: 'Validation error', message: error.message });
  }

  req.validatedBody = value;
  next();
};

module.exports = {
  extractText,
  summarize,
};
