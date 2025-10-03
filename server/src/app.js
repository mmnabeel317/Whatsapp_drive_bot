const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const extractTextController = require('./controllers/extractText.controller');
const summarizeController = require('./controllers/summarize.controller');
const errorHandler = require('./middleware/errorHandler');
const validation = require('./middleware/validation');
const logger = require('./utils/logger');

const multer = require('multer');
const upload = multer();

const app = express();

app.use(cors());
app.use(helmet());

// IMPORTANT: Raw body parser MUST come before JSON parser
app.use('/extract-text', express.raw({ type: 'application/pdf', limit: '50mb' }));
app.use('/extract-text', express.raw({ type: 'application/octet-stream', limit: '50mb' }));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'whatsapp-drive-microservice' });
});

// Extract text endpoint - handles both multipart and raw binary
app.post('/extract-text', upload.single('file'), (req, res, next) => {
  extractTextController.extractText(req, res, next);
});

app.post('/summarize', validation.summarize, (req, res, next) => {
  summarizeController.summarize(req, res, next);
});

app.use(errorHandler);

module.exports = app;
