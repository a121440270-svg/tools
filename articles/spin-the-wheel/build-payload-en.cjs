const fs = require('fs');

const content = fs.readFileSync('articles/spin-the-wheel/article-en.html', 'utf8');
const payload = {
  id: 253,
  title: 'Spin the Wheel Complete Guide: From Classroom Roll Call to Giveaways',
  content,
  language: ['en'],
  lang_code: 'en',
  type: 'original',
  slug: 'spin-the-wheel-complete-guide',
  keywords: 'spin the wheel,random name picker,online giveaway tool,wheel spinner,random selector,weighted random picker,raffle tool,free tool',
  description: 'A complete guide to OnliTool Spin the Wheel: list management, probability weights, bulk paste, presets, win animations, result history, fullscreen confetti and privacy, with 12 real screenshots.',
  relImgs: []
};

fs.writeFileSync('articles/spin-the-wheel/payload-en.json', JSON.stringify(payload), 'utf8');
console.log('payload bytes:', Buffer.byteLength(JSON.stringify(payload)));
