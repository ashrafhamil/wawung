const fs = require('fs'), r = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
const page = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#231942"><title>Wawung</title><style>
${r('style.css')}</style></head><body><div id="stage"><canvas id="bg" width="960" height="540"></canvas><canvas id="cv" width="960" height="540"></canvas><div id="ui"></div></div>
<script>${r('lib/peerjs.min.js')}</script>
<script>
${r('sim.js')}
${r('art.js')}
${r('city.js')}
${r('story.js')}
${r('voice.js')}
${r('input.js')}
${r('link.js')}
${r('room.js')}
${r('main.js')}
${r('touch.js')}
${r('sound.js')}
${r('start.js')}
</script></body></html>`;
// index.html is the website; wawung.html is the same page to play offline.
for (const f of ['index.html', 'wawung.html']) fs.writeFileSync(__dirname + '/../' + f, page);
