const axios = require('axios');
const config = require('../config');
const logger = require('../utils/logger');
const { retryWithBackoff } = require('../utils/retry');

class LLMService {
  constructor() {
    this.apiKey = config.llm.openrouterKey;
    this.model = config.llm.model;
    if (!this.apiKey) {
      logger.error('❌ OPENROUTER_API_KEY not configured');
      throw new Error('OPENROUTER_API_KEY is required');
    }
    logger.info(`🤖 LLM Service initialized: OpenRouter (${this.model})`);
  }

  async generateText(prompt, options = {}) {
    const operation = async () => {
      logger.info('📤 Sending request to OpenRouter');
      const response = await axios.post(
        'https://openrouter.ai/api/v1/chat/completions',
        {
          model: this.model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: options.maxTokens || config.llm.maxTokens,
          temperature: options.temperature || config.llm.temperature,
        },
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            'HTTP-Referer': 'http://localhost:3000',
            'X-Title': 'WhatsApp Drive Microservice',
            'Content-Type': 'application/json',
          },
          timeout: options.timeout || config.llm.timeout,
        }
      );
      const text = response.data.choices[0].message.content.trim();
      logger.info(`✅ OpenRouter response received (${response.data.usage?.total_tokens ?? 0} tokens)`);
      return {
        text,
        model: this.model,
        provider: 'openrouter',
        usage: response.data.usage,
      };
    };
    return await retryWithBackoff(operation, { maxRetries: 3, initialDelay: 1000, maxDelay: 10000 });
  }
}

module.exports = new LLMService();
