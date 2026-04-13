const fs = require('fs');
const path = require('path');

const srcDir = 'c:/PDG/frontend/src';

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);
  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      arrayOfFiles.push(path.join(dirPath, "/", file));
    }
  });

  return arrayOfFiles;
}

function stripComments(content, ext) {
  if (ext === '.js' || ext === '.css') {
    // Remove block comments
    content = content.replace(/\/\*[\s\S]*?\*\//g, '');
    
    if (ext === '.js') {
      // Remove line comments, but try to avoid URLs (http://)
      // This is a basic regex, might not be 100% perfect for complex strings
      // but fits the general "clean up" requirement.
      content = content.replace(/([^:])\/\/.*$/gm, '$1');
      // Case for // at the very beginning of a line
      content = content.replace(/^\/\/.*$/gm, '');
    }
  } else if (ext === '.vue') {
    // 1. Clean Script comments
    content = content.replace(/(<script[\s\S]*?>)([\s\S]*?)(<\/script>)/gi, (match, p1, p2, p3) => {
      let scriptContent = p2.replace(/\/\*[\s\S]*?\*\//g, '');
      scriptContent = scriptContent.replace(/([^:])\/\/.*$/gm, '$1');
      scriptContent = scriptContent.replace(/^\/\/.*$/gm, '');
      return p1 + scriptContent + p3;
    });

    // 2. Clean Style comments
    content = content.replace(/(<style[\s\S]*?>)([\s\S]*?)(<\/style>)/gi, (match, p1, p2, p3) => {
      let styleContent = p2.replace(/\/\*[\s\S]*?\*\//g, '');
      return p1 + styleContent + p3;
    });

    // 3. Clean Template comments
    content = content.replace(/(<template[\s\S]*?>)([\s\S]*?)(<\/template>)/gi, (match, p1, p2, p3) => {
      let templateContent = p2.replace(/(?=<!--)([\s\S]*?)-->/g, '');
      return p1 + templateContent + p3;
    });
  }
  return content;
}

const files = getAllFiles(srcDir);
console.log(`Processing ${files.length} files...`);

files.forEach(file => {
  const ext = path.extname(file);
  if (['.js', '.css', '.vue'].includes(ext)) {
    try {
      let content = fs.readFileSync(file, 'utf8');
      const cleaned = stripComments(content, ext);
      if (content !== cleaned) {
        fs.writeFileSync(file, cleaned, 'utf8');
        console.log(`Cleaned: ${file}`);
      }
    } catch (err) {
      console.error(`Error processing ${file}: ${err.message}`);
    }
  }
});

console.log('Cleanup complete!');
