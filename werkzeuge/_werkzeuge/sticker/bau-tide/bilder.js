/* Ihre Sticker · TIDE · Bilder bauen (13.12.2026, Kopie von bau-kinilaw/bilder.js). Aufruf: node bau-tide/bilder.js
   1. haus/vorbild/<element>.webp: jeder Sticker der Bereiche so, wie er im Markenbuch TIDE steht (Fundus-SVG), 684 px, durchsichtig.
   2. look/held-sticker.webp (1200 × 760): Kopffoto der Übersicht wie bei The Cat & Gun und KINILAW: Foto des Hauses (b27, Gäste am Steg,
      website/assets/bild), daneben zwei Bögen mit den Stickern des Markenbuchs aus dem Fundus.
   3. look/grund-b16-weich.webp (1000 × 1333): weicher Grund aus dem Foto b16 der TIDE-Website, wie bei The Cat & Gun und KINILAW, auf Olive getönt. */
const pw = require('/Users/robertreff/Cloud-Haeuser/_pruef-node/node_modules/playwright');
const fs = require('fs'), path = require('path'), os = require('os');
const W = path.resolve(__dirname, '..'), F = path.resolve(W, '../fundus');
const bereiche = JSON.parse(fs.readFileSync(path.join(W, 'bereiche.json'), 'utf8')).bereiche;
const fundus = JSON.parse(fs.readFileSync(path.join(F, 'fundus.json'), 'utf8'));
const svgVon = g => fs.readFileSync(g.element ? path.join(F, fundus.elemente.find(e => e.id === g.element).datei) : path.join(W, g.svg), 'utf8');
const css = `@font-face{font-family:'Marcellus';src:url(file://${F}/schrift/Marcellus.woff2)}
@font-face{font-family:'Jost';src:url(file://${F}/schrift/Jost.woff2)}html,body{margin:0;background:transparent}`;
const FOTO = path.resolve(W, '../../website/assets/bild/b27-1800.webp');
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'skbild-'));
(async () => {
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: 1400, height: 1000 } });
  fs.mkdirSync(path.join(W, 'haus', 'vorbild'), { recursive: true });
  // 1 Vorbilder
  for (const be of bereiche) for (const g of be.sticker) {
    const svg = svgVon(g).replace(/<svg([^>]*?)\swidth="[^"]*"/, '<svg$1').replace(/<svg([^>]*?)\sheight="[^"]*"/, '<svg$1');
    const vb = (/viewBox="([^"]+)"/.exec(svg) || [])[1].split(/[\s,]+/).map(Number), k = 684 / Math.max(vb[2], vb[3]);
    const wpx = Math.round(vb[2] * k), hpx = Math.round(vb[3] * k);
    fs.writeFileSync(path.join(TMP, 'v.html'), `<!doctype html><style>${css}#s{width:${wpx}px;height:${hpx}px}#s svg{width:100%;height:100%;display:block}</style><div id="s">${svg}</div>`);
    await p.goto('file://' + path.join(TMP, 'v.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150);
    const png = path.join(TMP, 'v.png'); await p.locator('#s').screenshot({ path: png, omitBackground: true });
    const ziel = path.join(W, g.bild);
    require('child_process').execFileSync('python3', ['-c', `from PIL import Image;Image.open(${JSON.stringify(png)}).save(${JSON.stringify(ziel)},'WEBP',quality=88,method=6)`]);
    console.log('vorbild', g.bild, wpx, hpx);
  }
  // 2 Kopffoto
  const s = id => svgVon({ element: id });
  const bogen = (inhalt, st) => `<div class="bogen" style="${st}">${inhalt}</div>`;
  const html = `<!doctype html><style>${css}
    body{width:1200px;height:760px;overflow:hidden;position:relative;background:#222 url("file://${FOTO}") -190px 50%/1330px auto no-repeat}
    .bogen{position:absolute;background:#f7eee0;border-radius:3px;box-shadow:0 18px 32px rgba(15,13,4,.42),0 3px 7px rgba(15,13,4,.3);display:grid;align-items:center;justify-items:center;padding:16px}
    .bogen svg{display:block;width:100%;height:auto}</style>
    ${bogen(`<div style="display:grid;grid-template-columns:repeat(3,104px);gap:14px">${s('siegel')}${s('sticker-tide')}${s('sticker-hamburg')}</div>`, 'left:672px;top:330px;width:350px;transform:rotate(-7deg)')}
    ${bogen(`<div style="display:grid;grid-template-columns:repeat(3,96px);gap:16px">${s('sticker-faehre')}${s('sticker-steg')}${s('sticker-zimmer')}</div>`, 'left:700px;top:548px;width:340px;transform:rotate(4deg)')}`;
  fs.writeFileSync(path.join(TMP, 'h.html'), html);
  await p.setViewportSize({ width: 1200, height: 760 });
  await p.goto('file://' + path.join(TMP, 'h.html')); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(TMP, 'h.png') });
  require('child_process').execFileSync('python3', ['-c', `from PIL import Image;Image.open(${JSON.stringify(path.join(TMP, 'h.png'))}).convert('RGB').save(${JSON.stringify(path.join(W, 'look/held-sticker.webp'))},'WEBP',quality=82,method=6)`]);
  console.log('look/held-sticker.webp');
  await b.close();
  // 3 weicher Grund aus b16 (TIDE-Foto auf dem Platz b16)
  require('child_process').execFileSync('python3', ['-c', `
from PIL import Image, ImageFilter, ImageEnhance
import glob
q=sorted(glob.glob(${JSON.stringify(path.resolve(W, '../../website/assets/bild'))}+'/b16-*.webp'),key=lambda f:int(f.rsplit('-',1)[1].split('.')[0]))[-1]
im=Image.open(q).convert('RGB');w,h=im.size;r=1000/1333
if w/h>r: nw=round(h*r);im=im.crop(((w-nw)//2,0,(w-nw)//2+nw,h))
else: nh=round(w/r);im=im.crop((0,(h-nh)//2,w,(h-nh)//2+nh))
im=im.resize((1000,1333),Image.LANCZOS).filter(ImageFilter.GaussianBlur(28))
# TIDE: auf die Olive-Töne der Zentrale getönt (Grund #1F1C0D, Olive #63512F, Stein #D9C7B0), sonst färbt der Tisch auf b16 den Grund braunrot
from PIL import ImageOps
im=Image.blend(im,ImageOps.colorize(im.convert('L'),black='#1f1c0d',mid='#63512f',white='#d9c7b0'),.72)
im.save(${JSON.stringify(path.join(W, 'look/grund-b16-weich.webp'))},'WEBP',quality=70,method=6);print('look/grund-b16-weich.webp',q)`], { stdio: 'inherit' });
  fs.rmSync(TMP, { recursive: true, force: true });
})();
