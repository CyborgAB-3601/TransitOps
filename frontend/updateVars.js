import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir('src/app', function(filePath) {
  if (filePath.endsWith('.tsx')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let newContent = content
      .replace(/var\(--bg-dark\)/g, 'rgba(0,0,0,0.02)')
      .replace(/var\(--bg-surface-light\)/g, 'rgba(0,0,0,0.04)')
      .replace(/var\(--border-color\)/g, 'rgba(0,0,0,0.05)')
      .replace(/var\(--accent-primary\)/g, 'var(--text-primary)');
    
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent);
      console.log(`Updated ${filePath}`);
    }
  }
});
