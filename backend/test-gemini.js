const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
    try {
        console.log('Testing gemini-3-flash-preview...');
        const llmModel = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
        const llmResult = await llmModel.generateContent('Say hello');
        console.log('Gemini 3 Result:', llmResult.response.text());
    } catch (err) {
        console.error('Gemini 3 Error:', err.message);
    }

    try {
        console.log('\nTesting gemini-3-flash-preview...');
        const llmModel2 = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
        const llmResult2 = await llmModel2.generateContent('Say hello');
        console.log('Gemini 1.5 Result:', llmResult2.response.text());
    } catch (err) {
        console.error('Gemini 1.5 Error:', err.message);
    }
}

test();
