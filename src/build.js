const fs = require('fs'), r = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
// Visit counts, on the website only. The hash is left out because it can hold a room number.
const UMAMI_ID = '37a69346-ffd3-44ba-9130-bb3580431a36';
const stats = UMAMI_ID && `<script defer src="https://umami.ashrafhamil.com/script.js" data-website-id="${UMAMI_ID}" data-domains="ashrafhamil.github.io" data-exclude-hash="true"></script>`;
const page = stats => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#231942"><title>Wawung</title>${stats}<style>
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
fs.writeFileSync(__dirname + '/../index.html', page(stats)); fs.writeFileSync(__dirname + '/../wawung.html', page(''));
