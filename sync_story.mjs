import fs from 'fs';

let st = fs.readFileSync('story.js', 'utf8');
const oldTotalMatch = st.match(/TOTAL\s*=\s*(\d+)/);
const oldTotal = oldTotalMatch ? parseInt(oldTotalMatch[1]) : 900;
const scale = 954 / oldTotal;

st = st.replace(/TOTAL\s*=\s*\d+/, 'TOTAL = 954');
st = st.replace(/\{\s*id:\s*'([^']+)',\s*a:\s*(\d+),\s*b:\s*(\d+)/g, (_, id, a, b) => {
  return `{ id: '${id}', a: ${Math.round(a * scale)}, b: ${Math.round(b * scale)}`;
});
fs.writeFileSync('story.js', st);

let html = fs.readFileSync('index.html', 'utf8');
const subScript = `
<div id="sub" style="position:fixed;bottom:320px;left:0;width:1080px;text-align:center;font-family:Arial Black,sans-serif;font-size:66px;font-weight:900;color:#ffffff;-webkit-text-stroke:14px #000000;paint-order:stroke fill;text-shadow:0 8px 18px rgba(0,0,0,0.85);pointer-events:none;z-index:999;padding:0 55px;box-sizing:border-box;"></div>
<script type="module">
  const SUBS = [
    [0, 32, "Efsaneye göre"], [32, 82, "Antik Roma'da bir çiftçi,"], [82, 130, "tarlasına gökten düşen"], [130, 182, "dev bir ejderhayı korkuluk dikti."],
    [182, 238, "Şiddetli bir fırtınanın ardından"], [238, 290, "toprağın içinden"], [290, 342, "devasa kemikler fırlamıştı."],
    [342, 405, "Çiftçi bu ürkütücü iskeleti"], [405, 468, "tarlanın tam ortasına yerleştirdi."],
    [468, 535, "Kargalar korkudan yaklaşamıyor,"], [535, 600, "komşular ise gerçek bir canavar"], [600, 658, "avladığına inanıyordu."],
    [658, 732, "Ancak yüzyıllar sonra"], [732, 802, "bölgeye gelen arkeologlar"],
    [802, 855, "gerçeği ortaya çıkardı:"], [855, 902, "Ejderha değil,"], [902, 954, "devasa bir mamut iskeletiydi!"]
  ];
  const wait = setInterval(() => {
    if (window.renderFrame && !window._subHooked) {
      window._subHooked = true;
      const orig = window.renderFrame;
      window.renderFrame = (f) => {
        const s = SUBS.find(x => f >= x[0] && f < x[1]);
        document.getElementById('sub').textContent = s ? s[2] : '';
        return orig(f);
      };
      clearInterval(wait);
    }
  }, 50);
</script>
</body>`;
html = html.replace('</body>', subScript);
fs.writeFileSync('index.html', html);
console.log('Orijinal kit motoru 954 kareye ve altyazilara senkronize edildi!');
