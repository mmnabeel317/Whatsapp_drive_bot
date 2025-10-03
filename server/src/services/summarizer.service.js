const llmService = require('./llm.service');
const logger = require('../utils/logger');
const fs = require('fs').promises;
const path = require('path');

class SummarizerService {
  constructor() {
    this.summaryPromptPath = path.join(__dirname, '../../../prompts/summary_prompt.txt');
  }

  async loadPromptTemplate() {
    try {
      return await fs.readFile(this.summaryPromptPath, 'utf8');
    } catch {
      return this.getDefaultPrompt();
    }
  }

  getDefaultPrompt() {
    return `You are a professional document summarizer. Summarize the following documents succinctly:\n\n{{DOCUMENTS}}\n\nPlease do so clearly and concisely.`;
  }

  async summarize(documents, options = {}) {
    logger.info(`📄 Summarizing ${documents.length} document(s)`);

    let combinedText = '';
    documents.forEach((doc, i) => {
      combinedText += `\n\n--- Document ${i + 1}: ${doc.name} ---\n${doc.text}`;
    });

    const maxChars = 20000;
    if (combinedText.length > maxChars) {
      combinedText = combinedText.slice(0, maxChars) + '\n\n[Content truncated]';
    }

    const template = await this.loadPromptTemplate();
    const prompt = template.replace('{{DOCUMENTS}}', combinedText);

    const llmResult = await llmService.generateText(prompt, {
      maxTokens: Math.ceil((options.max_summary_chars || 2000) / 4),
      temperature: 0.3,
    });

    logger.info('✅ Summary generated successfully');

    return {
      summary: llmResult.text,
      meta: {
        documents_count: documents.length,
        model: llmResult.model,
        provider: llmResult.provider,
        usage: llmResult.usage,
      },
    };
  }
}

module.exports = new SummarizerService();
