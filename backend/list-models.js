const fs = require('fs');

async function test() {
    const apiKey = 'AIzaSyDXWT0KQBRpmiIeN_w2JR4hdeke3l55IRw';
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    try {
        const response = await fetch(url);
        const data = await response.json();
        const models = data.models ? data.models.map(m => m.name) : data;
        fs.writeFileSync('models.json', JSON.stringify(models, null, 2));
    } catch (e) {
        fs.writeFileSync('models.json', e.toString());
    }
}
test();
