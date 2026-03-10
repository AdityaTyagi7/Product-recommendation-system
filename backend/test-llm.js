const { getLLMRecommendations } = require('./services/geminiService');
const fs = require('fs');

async function test() {
    const purchased = [
        { id: 1, title: 'Gaming Mouse', category: 'Electronics', price: 50 },
        { id: 2, title: 'Mousepad', category: 'Accessories', price: 15 }
    ];

    const candidates = [
        { id: 3, title: 'Mechanical Keyboard', category: 'Electronics', price: 100, description: 'RGB keyboard' },
        { id: 4, title: 'Gaming Headset', category: 'Electronics', price: 80, description: 'Surround sound' }
    ];

    try {
        const result = await getLLMRecommendations(purchased, candidates);
        fs.writeFileSync('error.log', 'Success:\n' + JSON.stringify(result, null, 2));
    } catch (err) {
        fs.writeFileSync('error.log', 'Error string:\n' + err.toString() + '\n\nStack:\n' + err.stack);
    }
}

test();
