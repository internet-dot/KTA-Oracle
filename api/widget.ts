import type { VercelRequest, VercelResponse } from "@vercel/node";
export default function handler(_req: VercelRequest, res: VercelResponse) {
  res.setHeader("Access-Control-Allow-Origin","*");
  res.setHeader("Content-Type","application/javascript");
  res.setHeader("Cache-Control","public, s-maxage=300");
  res.send(`
/* KTA-Oracle Widget v1.0 — kta-oracle.vercel.app/widget.js
 * Usage: <script src="https://kta-oracle.vercel.app/widget.js"></script>
 *        <div class="kta-oracle-widget" data-currency="USD"></div>
 */
(function(){
  var BASE="https://kta-oracle.vercel.app";
  function createWidget(el){
    var cur=(el.getAttribute("data-currency")||"USD").toUpperCase();
    var theme=el.getAttribute("data-theme")||"light";
    var bg=theme==="dark"?"#1a1a2e":"#f8fafc";
    var txt=theme==="dark"?"#e2e8f0":"#1e293b";
    var acc=theme==="dark"?"#6366f1":"#4f46e5";
    el.innerHTML='<div style="font-family:system-ui,sans-serif;border:1px solid '+acc+';border-radius:12px;padding:16px;background:'+bg+';color:'+txt+';min-width:200px;max-width:280px;box-shadow:0 4px 6px rgba(0,0,0,.07)"><div style="font-size:11px;font-weight:600;color:'+acc+';text-transform:uppercase;letter-spacing:.05em;margin-bottom:8px">KTA-Oracle</div><div id="kta-rate-'+cur+'" style="font-size:22px;font-weight:700;margin-bottom:4px">Loading...</div><div id="kta-quality-'+cur+'" style="font-size:12px;opacity:.7;margin-bottom:8px"></div><div style="font-size:10px;opacity:.5">Powered by <a href="https://kta-oracle.vercel.app" target="_blank" style="color:'+acc+'">KTA-Oracle</a> · Keeta 11.2M TPS</div></div>';
    fetch(BASE+"/rate?currency="+cur)
      .then(function(r){return r.json();})
      .then(function(d){
        var re=document.getElementById("kta-rate-"+cur);
        var qu=document.getElementById("kta-quality-"+cur);
        if(re)re.textContent="1 KTA = "+parseFloat(d.rate.split("=")[1]).toFixed(4)+" "+cur;
        if(qu)qu.textContent=d.quality+" · "+d.recommendation;
      }).catch(function(){var re=document.getElementById("kta-rate-"+cur);if(re)re.textContent="Rate unavailable";});
  }
  function init(){
    document.querySelectorAll(".kta-oracle-widget,[data-kta-oracle]").forEach(function(el){createWidget(el);});
  }
  if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",init);}else{init();}
  window.KTAOracle={refresh:init,BASE:BASE};
})();
`);
}
