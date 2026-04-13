import fs from 'fs';
import path from 'path';

const removeComments = (content, ext) => {
  if (['.js', '.vue', '.css'].includes(ext)) {
    // Remove multi-line comments /* ... */
    content = content.replace(/\/\*[\s\S]*?\*\//g, '');
    
    // Remove single-line comments // ...
    // Heuristic: only remove if it's not preceded by a colon (to avoid URLs like http://)
    // and handle the case where // is at the start of the line.
    content = content.split('\n').map(line => {
      // If line is just a comment or starts with a comment
      if (line.trim().startsWith('//')) return '';
      
      // Inline comments: look for // that is not part of a URL or string
      // This is a naive regex but often works for codebase cleaning.
      // We look for space + // or just // if not preceded by :
      const commentIndex = line.indexOf('//');
      if (commentIndex !== -1) {
        const pre = line.substring(0, commentIndex);
        // If it's not :// (URL) and not inside a string (simple check)
        if (!pre.trim().endsWith(':') && (pre.match(/"/g) || []).length % 2 === 0 && (pre.match(/'/g) || []).length % 2 === 0) {
          return pre.trimEnd();
        }
      }
      return line;
    }).join('\n');
  }

  if (ext === '.vue' || ext === '.html') {
    // Remove HTML comments <!-- ... -->
    content = content.replace(/<!--[\s\S]*?-->/g, '');
  }

  // Remove excessive blank lines (more than 2)
  content = content.replace(/\n\s*\n\s*\n/g, '\n\n');

  return content;
};

const processDirectory = (dir) => {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (file !== 'node_modules' && file !== 'dist' && file !== '.git') {
        processDirectory(fullPath);
      }
    } else {
      const ext = path.extname(fullPath);
      if (['.js', '.vue', '.css', '.html'].includes(ext)) {
        console.log(`Processing ${fullPath}...`);
        const content = fs.readFileSync(fullPath, 'utf8');
        const cleaned = removeComments(content, ext);
        fs.writeFileSync(fullPath, cleaned, 'utf8');
      }
    }
  });
};

const rootFiles = ['index.html', 'vite.config.js', 'eslint.config.js'];
rootFiles.forEach(file => {
  const fullPath = path.resolve(file);
  if (fs.existsSync(fullPath)) {
    console.log(`Processing root file ${fullPath}...`);
    const ext = path.extname(fullPath);
    const content = fs.readFileSync(fullPath, 'utf8');
    const cleaned = removeComments(content, ext);
    fs.writeFileSync(fullPath, cleaned, 'utf8');
  }
});

processDirectory(path.resolve('src'));
console.log('Done!');
