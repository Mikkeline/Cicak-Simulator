import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const css=readFileSync('dist/style.css','utf8');
const js=['engine','data','scene','game'].map(name=>readFileSync(`dist/${name}.js`,'utf8').replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
const html=readFileSync('dist/index.html','utf8').replace('<link rel="stylesheet" href="style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="game.js"></script>',()=>`<script>\n(()=>{\n${js}\n})();\n</script>`);
writeFileSync('dist/Cicak-Stories.html',html);
console.log(`Standalone build: ${Buffer.byteLength(html)} bytes; no external dependencies.`);

const tracks=readdirSync('dist/audio').filter(name=>/^(?:(?:mei|ravi|oliver|lin|aina)-[1-3]|mei-4)\.(?:mp3|wav|ogg|m4a)$/.test(name));
writeFileSync('dist/audio/manifest.json',JSON.stringify(tracks));
console.log('Recorded lines:',tracks.length);
