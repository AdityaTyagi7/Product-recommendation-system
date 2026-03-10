const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();
const fs = require('fs');

const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

async function test() {
    let out = '';
    try {
        console.log('Testing gemini-3-flash-preview...');
        const llmModel2 = genAI.getGenerativeModel({ model: 'gemini-3-flash-preview' });
        const llmResult2 = await llmModel2.generateContent('Say hello');
        out += 'Gemini 1.5 Result: ' + llmResult2.response.text() + '\n';
    } catch (err) {
        out += 'Gemini 1.5 Error: ' + err.message + '\n';
    }

    try {
        console.log('Testing gemini-pro...');
        const llmModel3 = genAI.getGenerativeModel({ model: 'gemini-pro' });
        const llmResult3 = await llmModel3.generateContent('Say hello');
        out += 'Gemini Pro Result: ' + llmResult3.response.text() + '\n';
    } catch (err) {
        out += 'Gemini Pro Error: ' + err.message + '\n';
    }

    fs.writeFileSync('test-out.log', out);
}

test();
