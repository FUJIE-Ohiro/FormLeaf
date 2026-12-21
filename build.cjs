const fs=require('node:fs');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
fs.writeFileSync('FormLeaf-Demo.html',read('demo.html').replace('/*CSS*/',()=>read('extension/ui.css')).replace('/*JS*/',()=>['extension/schema.js','extension/data.js','extension/page.js','extension/panel.js','demo.js'].map(read).join('\n')));
