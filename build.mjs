import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const css=readFileSync('dist/style.css','utf8');
const js=['engine','data','scene','porch','levels','game'].map(name=>readFileSync(`dist/${name}.js`,'utf8').replace(/^import .*?;\s*$/gm,'').replace(/^export /gm,'')).join('\n');
const html=readFileSync('dist/index.html','utf8').replace('<link rel="stylesheet" href="style.css">',()=>`<style>${css}</style>`).replace('<script type="module" src="game.js"></script>',()=>`<script>\n(()=>{\n${js}\n})();\n</script>`);
writeFileSync('dist/Cicak-Stories.html',html);
console.log(`Standalone build: ${Buffer.byteLength(html)} bytes; no external dependencies.`);

const tracks=readdirSync('dist/audio').filter(name=>/^(?:(?:mei|ravi|oliver|lin|aina)-[123567]|mei-4)\.(?:mp3|wav|ogg|m4a)$/.test(name));
writeFileSync('dist/audio/manifest.json',JSON.stringify(tracks));
console.log('Recorded lines:',tracks.length);

import {PEOPLE,STORIES} from './dist/data.js';
const rows=['File\tCharacter\tLanguage\tDialogue'];
for(const person of PEOPLE)STORIES.forEach((st,i)=>rows.push([person.id+'-'+(st.clip)+'.mp3',person.name,person.lang,st.lines[person.id][person.lang.slice(0,2)]].join('\t')));
rows.push('mei-4.mp3\tAunty Mei\tzh-MY\t你看，壁虎都同意咯！');
writeFileSync('voice-lines.tsv','\uFEFF'+rows.join('\n')+'\n');
