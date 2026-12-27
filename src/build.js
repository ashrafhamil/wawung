const fs = require('fs'), r = f => fs.readFileSync(__dirname + '/' + f, 'utf8');
// Visit counts, on the website only. The hash is left out because it can hold a room number.
const UMAMI_ID = '37a69346-ffd3-44ba-9130-bb3580431a36';
const stats = UMAMI_ID && `<script defer src="https://umami.ashrafhamil.com/script.js" data-website-id="${UMAMI_ID}" data-domains="ashrafhamil.github.io" data-exclude-hash="true"></script>`;
const URL_ = 'https://ashrafhamil.github.io/wawung/', TITLE = 'Wawung: game masak untuk main dengan pasangan & kawan', ABOUT = 'Jaga warung sama-sama, dari Kuala Kangsar sampai satu dunia. 1 hingga 4 orang, 200 level. Free, terus main kat phone atau laptop.';
const esc = t => t.replace(/&/g, '&amp;'), tag = (k, n, v) => `<meta ${k}="${n}" content="${esc(v)}">`;
// What chat apps and social sites show when the link is shared. They need full addresses.
const card = [['name', 'description', ABOUT], ['property', 'og:type', 'website'], ['property', 'og:site_name', 'Wawung'], ['property', 'og:locale', 'ms_MY'], ['property', 'og:url', URL_], ['property', 'og:title', TITLE], ['property', 'og:description', ABOUT], ['property', 'og:image', URL_ + 'icons/share.jpg'], ['property', 'og:image:type', 'image/jpeg'], ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'], ['property', 'og:image:alt', TITLE], ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', TITLE], ['name', 'twitter:description', ABOUT], ['name', 'twitter:image', URL_ + 'icons/share.jpg']].map(x => tag(...x)).join('') + `<link rel="canonical" href="${URL_}">`;
const site = `${card}${stats}<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/192.png"><link rel="apple-touch-icon" href="icons/apple-180.png"><meta name="apple-mobile-web-app-title" content="Wawung"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">`;
const page = head => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="theme-color" content="#231942"><title>${head ? esc(TITLE) : 'Wawung'}</title>${head}<style>
${r('style.css')}</style></head><body><div id="stage"><canvas id="bg" width="960" height="540"></canvas><canvas id="cv" width="960" height="540"></canvas><div id="ui"></div></div>
<script>${r('lib/peerjs.min.js')}</script>
<script>
${r('medals.js')}
${r('sim.js')}
${r('art.js')}
${r('city.js')}
${r('story.js')}
${r('voice.js')}
${r('input.js')}
${r('link.js')}
${r('room.js')}
${r('main.js')}
${r('poster.js')}
${r('cloud.js')}
${r('touch.js')}
${r('install.js')}
${r('sound.js')}
${r('start.js')}
</script></body></html>`;
// index.html is the website; wawung.html is the same page to play offline.
fs.writeFileSync(__dirname + '/../index.html', page(site)); fs.writeFileSync(__dirname + '/../wawung.html', page(''));
