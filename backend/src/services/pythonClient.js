const axios = require('axios');

const PYTHON_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

async function analyzeTaskText(text) {
  try {
    const { data } = await axios.post(
      `${PYTHON_URL}/analyze`,
      { text },
      { timeout: 3000 }
    );

    if (!data || typeof data.priority !== 'string' || typeof data.category !== 'string') {
      throw new Error('Некорректный ответ от Python-сервиса');
    }

    return { priority: data.priority, category: data.category };
  } catch (err) {
    console.error('pythonClient.analyzeTaskText error:', err.message);
    return { priority: 'medium', category: 'general' };
  }
}

module.exports = { analyzeTaskText };
