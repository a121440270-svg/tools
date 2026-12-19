const fs = require('fs');

const content = fs.readFileSync('articles/spin-the-wheel/article.html', 'utf8');
const payload = {
  title: '转盘抽奖完全指南：从课堂点名到活动抽奖，一篇讲透在线转盘工具',
  content,
  language: ['zh'],
  type: 'original',
  slug: 'spin-the-wheel-complete-guide',
  keywords: '转盘抽奖,随机点名,在线抽奖工具,转盘生成器,随机选择器,权重抽奖,活动抽奖,免费工具',
  description: '详细讲解 OnliTool 在线转盘抽奖工具的全部功能：名单管理、权重概率、批量粘贴、预设场景、中奖提示、结果历史、全屏撒花与隐私说明，配 12 张实操截图。',
  author_id: 1,
  relImgs: []
};

fs.writeFileSync('articles/spin-the-wheel/payload.json', JSON.stringify(payload), 'utf8');
console.log('payload bytes:', Buffer.byteLength(JSON.stringify(payload)));
