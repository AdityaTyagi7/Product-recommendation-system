import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const directory = path.join(__dirname, 'src');

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
    });
}

function processFile(filePath) {
    if (!filePath.match(/\.(css|jsx|js|ts|tsx)$/)) return;

    let original = fs.readFileSync(filePath, 'utf8');
    let modified = original;

    // Properly target the text classes that wrongly stayed light grey
    modified = modified.replace(/text-\[#EEEEEE\]\/70/g, 'text-[#393E46]');
    modified = modified.replace(/text-\[#EEEEEE\]/g, 'text-[#222831]');

    // Fix Navbar backgrounds that use tailwind dark map
    modified = modified.replace(/bg-dark-\d00/g, 'bg-[#EEEEEE]');

    // Fix sidebar inline styles
    modified = modified.replace(/rgba\(34, 40, 49/g, 'rgba(238, 238, 238');

    if (original !== modified) {
        fs.writeFileSync(filePath, modified, 'utf8');
        console.log('Updated:', filePath);
    }
}

walkDir(directory, processFile);
console.log('Light mode string replacement 3 complete');
