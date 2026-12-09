// One 15 s video of every prop: half a spin in a Blender-style viewport (5 s), then one full spin in the PS1 render (10 s), same speed throughout.
const { chromium } = require('playwright');
const fs = require('fs'); const { execSync } = require('child_process');
const OUT = process.env.OUT || '/home/user/devlog';
(async () => {
  const b = await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const p = await b.newPage({ viewport: {width:540,height:540}, deviceScaleFactor: 2 });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto(process.env.URL || 'http://localhost:8765/'); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.body.classList.add('devlog')); await p.waitForTimeout(1200);
  await p.screenshot({ path: OUT + '/bg_raw.png' });
  execSync(`python3 -c "from PIL import Image,ImageFilter,ImageEnhance;im=Image.open('${OUT}/bg_raw.png').convert('RGB').resize((540,540));im=im.filter(ImageFilter.GaussianBlur(9));im=ImageEnhance.Brightness(im).enhance(.82);im.save('${OUT}/bg.jpg',quality=92)"`);
  const url = 'data:image/jpeg;base64,' + fs.readFileSync(OUT + '/bg.jpg').toString('base64');
  await p.evaluate(u => window.__rt.show.setup(u), url);
  await p.addStyleTag({content:`#cap{position:fixed;left:22px;bottom:20px;color:#fff;font-family:"Jersey 15",monospace;text-shadow:0 2px 0 #000;pointer-events:none;z-index:99}#cap small{display:block;font-size:15px;letter-spacing:.08em;color:#f2b630}#cap b{display:block;font-weight:400;font-size:40px;line-height:1}#tag{position:fixed;right:18px;top:16px;width:170px;z-index:99;filter:drop-shadow(0 3px 0 #0009)}`});
  await p.evaluate(n=>{document.querySelectorAll('#pcscreen').forEach(e=>e.remove());const c=document.createElement('div');c.id='cap';c.innerHTML=`<small>DEVLOG #${n}</small><b>Prop roundup</b>`;document.body.append(c);const t=document.createElement('img');t.id='tag';t.src='logo.webp';document.body.append(t);}, process.env.NUM || '06');
  await p.waitForTimeout(800);
  const NV = 150, NR = 300, dir = OUT + '/frames/roundup'; fs.rmSync(dir, {recursive:true, force:true}); fs.mkdirSync(dir, {recursive:true});
  for (let f = 0; f < NV + NR; f++) {
    const vp = f < NV, t = vp ? f / NV * .5 : .5 + (f - NV) / NR;
    await p.evaluate(([t,m])=>window.__rt.show.all(t,m), [t, vp ? 'viewport' : '']);
    await p.screenshot({ path: `${dir}/${String(f).padStart(3,'0')}.png` });
  }
  execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${dir}/%03d.png -c:v libx264 -pix_fmt yuv420p -crf 18 -movflags +faststart ${OUT}/roundup-15s.mp4`);
  console.log('done');
  await b.close();
})();
