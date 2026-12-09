// Usage: serve the game (python3 -m http.server 8765), then: node tools/devlog-export.js [key,key]
// Env: URL (game URL), OUT (output folder). Needs Playwright, ffmpeg and Pillow.
const { chromium } = require('playwright');
const fs = require('fs'); const OUT = process.env.OUT || require('path').resolve('devlog-out'); fs.mkdirSync(OUT, {recursive:true}); const { execSync } = require('child_process');
(async () => {
  const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({ viewport: {width:540,height:540}, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(process.env.URL || 'http://localhost:8765/'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.body.classList.add('devlog')); await p.waitForTimeout(1200);
  await p.screenshot({ path: OUT + '/bg_raw.png' });
  execSync(`python3 -c "from PIL import Image,ImageFilter,ImageEnhance;im=Image.open('${OUT}/bg_raw.png').convert('RGB').resize((540,540));im=im.filter(ImageFilter.GaussianBlur(9));im=ImageEnhance.Brightness(im).enhance(.82);im.save('${OUT}/bg.jpg',quality=92)"`);
  const url = 'data:image/jpeg;base64,' + fs.readFileSync(OUT + '/bg.jpg').toString('base64');
  const keys = await p.evaluate(u => window.__rt.show.setup(u), url);
  await p.addStyleTag({content:`#cap{position:fixed;left:22px;bottom:20px;color:#fff;font-family:"Jersey 15",monospace;text-shadow:0 2px 0 #000;pointer-events:none;z-index:99}#cap small{display:block;font-size:15px;letter-spacing:.08em;color:#f2b630}#cap b{display:block;font-weight:400;font-size:40px;line-height:1}#cap span{font:500 12px Inter,sans-serif;opacity:.9}#tag{position:fixed;right:18px;top:16px;width:170px;z-index:99;filter:drop-shadow(0 3px 0 #0009)}`});
  await p.evaluate(()=>{document.querySelectorAll('#pcscreen').forEach(e=>e.remove());const c=document.createElement('div');c.id='cap';document.body.append(c);const t=document.createElement('img');t.id='tag';t.src='logo.webp';document.body.append(t);});
  const only = process.argv[2] ? process.argv[2].split(',') : keys;
  await p.waitForTimeout(800);
  const NV = 180, NR = 270; // 15 s at 30 fps: one viewport spin (6 s), then 1.5 render spins (9 s) at the same speed
  for (const [ki,k] of only.entries()) {
    const dir = `${OUT}/frames/${k}`; fs.mkdirSync(dir, {recursive:true});
    for (let f=0; f<NV+NR; f++) {
      const vp = f < NV, t = f/NV, a = vp ? f/NV : (f-NV)/NR;
      const info = await p.evaluate(([k,t,m,a])=>window.__rt.show.frame(k,t,m,a), [k, t, vp?'viewport':'', a]);
      if (f===0) await p.evaluate(([i,n])=>{document.querySelector('#cap').innerHTML=`<small>DEVLOG #${String(n).padStart(2,'0')}</small><b>${i.name}</b>`;}, [info, keys.indexOf(k)+1]);
      await p.screenshot({ path: `${dir}/${String(f).padStart(3,'0')}.png` });
    }
    execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart ${OUT}/${String(keys.indexOf(k)+1).padStart(2,'0')}-${k}.mp4`);
    console.log('done', k);
  }
  await b.close();
})();
