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

    modified = modified.replace(/text-white/g, 'text-[#222831]');
    modified = modified.replace(/bg-white/g, 'bg-black');
    modified = modified.replace(/border-white/g, 'border-black');
    modified = modified.replace(/text-slate-200/g, 'text-[#222831]');

    // Special CSS fixes: The page-header should be dark teal instead of light teal for light mode reading
    modified = modified.replace(/linear-gradient\(135deg, #EEEEEE 0%, #00ADB5 50%, #33BDC4 100%\)/g, 'linear-gradient(135deg, #222831 0%, #00ADB5 50%, #008288 100%)');

    // Also the primary button text should probably stay white since it's on a dark teal backround. Let's force btn text to be white.
    if (filePath.endsWith('index.css')) {
        // Find .btn-primary and make sure it has text-[#EEEEEE] or text-white
        modified = modified.replace(/text-\[#222831\] transition-all/g, 'text-white transition-all'); // revert the buttons back
    }

    if (original !== modified) {
        fs.writeFileSync(filePath, modified, 'utf8');
        console.log('Updated:', filePath);
    }
}

walkDir(directory, processFile);
console.log('Light mode string replacement 2 complete');
