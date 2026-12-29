import { readFileSync, writeFileSync } from 'node:fs';
writeFileSync('worker/index.js',readFileSync('worker/server-template.js','utf8').replace('__PAGE_JSON__',JSON.stringify(readFileSync('worker/page.html','utf8'))).replace('__IMAGE_JSON__',JSON.stringify(readFileSync('worker/hero.jpg').toString('base64'))))
