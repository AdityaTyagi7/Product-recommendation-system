import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const directory = path.join(__dirname, 'src');

// Function to walk the directory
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

    // Convert inline text colors
    modified = modified.replace(/text-\[#EEEEEE\]\/70/g, 'text-[#393E46]');
    modified = modified.replace(/text-\[#EEEEEE\]/g, 'text-[#222831]'); // All white/light text becomes dark grey

    // Convert borders
    modified = modified.replace(/border-\[#EEEEEE\]\/10/g, 'border-[#393E46]/20');

    // Convert hardcoded hex values (using a temporary token to avoid double swap)
    modified = modified.replace(/#222831/gi, '__DARK_BG_TOKEN__');
    modified = modified.replace(/#393E46/gi, '__DARK_CARD_TOKEN__');
    modified = modified.replace(/#EEEEEE/gi, '__LIGHT_TEXT_TOKEN__');

    // Now apply the swap
    modified = modified.replace(/__DARK_BG_TOKEN__/g, '#EEEEEE'); // old dark background becomes light background
    modified = modified.replace(/__DARK_CARD_TOKEN__/g, '#FFFFFF'); // old cards become white
    modified = modified.replace(/__LIGHT_TEXT_TOKEN__/g, '#222831'); // old text becomes dark text

    // Now convert RGBA globals used in inline styles (e.g. gradients)
    modified = modified.replace(/rgba\(\s*34\s*,\s*40\s*,\s*49/g, 'rgba(238, 238, 238'); // transparent dark bg -> transp light bg
    modified = modified.replace(/rgba\(\s*57\s*,\s*62\s*,\s*70/g, 'rgba(255, 255, 255'); // transp dark card -> transp white
    modified = modified.replace(/rgba\(\s*238\s*,\s*238\s*,\s*238/g, 'rgba(34, 40, 49'); // transp light text -> transp dark text

    if (original !== modified) {
        fs.writeFileSync(filePath, modified, 'utf8');
        console.log('Updated:', filePath);
    }
}

walkDir(directory, processFile);
console.log('Light mode string replacement complete');
