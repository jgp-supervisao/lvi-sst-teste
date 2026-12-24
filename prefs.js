/* Rev. 10 · versões fixas das bibliotecas externas, com verificação de integridade (SRI) */
/* Rev. 10 · o app não pode ser aberto dentro de outro site (proteção contra clickjacking) */
if (window.top !== window.self) { try { window.top.location = window.self.location.href; } catch { document.documentElement.style.display = "none"; } }
window.SRI = {
"https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js": "sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p",
"https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js": "sha384-4xaIisuLEy2lo2HkB2C4rEf7v8jbTb2kuogX6TkuEt9feTWKBSFSOzsqNNbV+sKh",
"https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js": "sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG",
"https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js": "sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH",
"https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css": "sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H"
};
window.comSRI = (el, url) => { const h = window.SRI[url]; if (h) { el.integrity = h; el.crossOrigin = "anonymous"; } return el; };
/* Rev. 9 · Configurações do usuário: aparência (claro / escuro / automático) e tamanho do texto.
   Ficam guardadas por usuário neste aparelho e valem em todas as telas do app. */
(function () {
  const ESCALA = { n: 1, g: 1.12, m: 1.25 };
  function chave() {
    try { const p = JSON.parse(localStorage.getItem("lvsst_perfil") || "null"); return "lvsst_prefs_" + (p?.id || "anon"); } catch { return "lvsst_prefs_anon"; }
  }
  function ler() { try { return Object.assign({ tema: "claro", fonte: "n" }, JSON.parse(localStorage.getItem(chave()) || "{}")); } catch { return { tema: "claro", fonte: "n" }; } }
  function gravar(p) { try { localStorage.setItem(chave(), JSON.stringify(p)); } catch {} }
  const mq = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
  function aplicar(p) {
    p = p || ler();
    const escuro = p.tema === "escuro" || (p.tema === "auto" && mq && mq.matches);
    document.documentElement.dataset.tema = escuro ? "escuro" : "claro";
    document.documentElement.style.zoom = ESCALA[p.fonte] || 1;
  }
  // modo escuro: inversão de cores do app, com fotos, mapas e o logo mantidos nas cores reais
  const css = document.createElement("style");
  css.textContent = `
html[data-tema=escuro]{filter:invert(.9) hue-rotate(180deg);background:#fff}
html[data-tema=escuro] img,html[data-tema=escuro] video,html[data-tema=escuro] canvas,html[data-tema=escuro] .leaflet-container,
html[data-tema=escuro] [style*="background-image"]{filter:invert(1) hue-rotate(180deg)}
html[data-tema=escuro] body>header{filter:invert(1) hue-rotate(180deg)}
html[data-tema=escuro] body>header img{filter:none}
.prefov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:200;display:flex;align-items:flex-end;justify-content:center}
.prefsh{background:#fff;color:#1d1d1f;width:100%;max-width:460px;border-radius:20px 20px 0 0;padding:18px 18px 26px;font-family:inherit;box-shadow:0 -6px 24px rgba(0,0,0,.2)}
@media (min-width:761px){.prefov{align-items:center}.prefsh{border-radius:20px}}
.prefsh h3{margin:0 0 14px;font-size:18px}.prefsh .lb{font-size:12px;color:#6b6b70;margin:8px 0 6px}
.prefsh .seg{display:flex;border:1px solid #d2d2d7;border-radius:10px;overflow:hidden}
.prefsh .seg button{flex:1;font:inherit;font-size:14px;padding:10px 4px;border:0;border-right:1px solid #d2d2d7;background:#fff;color:#1d1d1f;cursor:pointer}
.prefsh .seg button:last-child{border-right:0}.prefsh .seg button.on{background:#1d1d1f;color:#fff;font-weight:700}
.prefsh .nota{font-size:12px;color:#6b6b70;margin:6px 0 12px}
.prefsh .acts{display:flex;gap:8px;margin-top:14px}.prefsh .acts button{flex:1;font:inherit;font-size:15px;padding:11px;border-radius:10px;cursor:pointer}
.prefsh .ok{background:#1d1d1f;color:#fff;border:0}.prefsh .cancel{background:#fff;color:#1d1d1f;border:1px solid #d2d2d7}`;
  document.head.appendChild(css);
  aplicar();
  if (mq && mq.addEventListener) mq.addEventListener("change", () => aplicar());
  addEventListener("storage", (e) => { if (e.key && e.key.startsWith("lvsst_prefs_")) aplicar(); });

  function abrir(op) {
    op = op || {};
    const ini = ler(), p = { ...ini };
    const ov = document.createElement("div"); ov.className = "prefov";
    ov.innerHTML = `<div class="prefsh" role="dialog" aria-label="Configurações">
      <h3>⚙ Configurações</h3>
      <div class="lb">Aparência</div>
      <div class="seg" data-k="tema"><button type="button" data-v="claro">☀ Claro</button><button type="button" data-v="escuro">🌙 Escuro</button><button type="button" data-v="auto">Automático</button></div>
      <div class="nota">Automático segue o modo claro/escuro do aparelho.</div>
      <div class="lb">Tamanho do texto</div>
      <div class="seg" data-k="fonte"><button type="button" data-v="n">A Normal</button><button type="button" data-v="g" style="font-size:16px">A Grande</button><button type="button" data-v="m" style="font-size:18px">A Maior</button></div>
      <div class="nota">Vale para todas as telas do app, para o seu usuário neste aparelho.</div>
      ${op.cadastros ? `<div class="lb">Cadastros</div><div class="acts" style="margin-top:0"><button type="button" class="cancel cad">📋 Locais, responsáveis e atividades</button></div>` : ""}
      <div class="acts"><button type="button" class="cancel">Cancelar</button><button type="button" class="ok">Salvar</button></div></div>`;
    const marcar = () => ov.querySelectorAll(".seg").forEach((s) => s.querySelectorAll("button").forEach((b) => b.classList.toggle("on", p[s.dataset.k] === b.dataset.v)));
    ov.addEventListener("click", (e) => {
      const b = e.target.closest(".seg button");
      if (b) { p[b.parentElement.dataset.k] = b.dataset.v; marcar(); aplicar(p); return; }   // prévia ao vivo
      if (e.target.classList.contains("cad")) { aplicar(ini); ov.remove(); op.cadastros(); return; }
      if (e.target.classList.contains("ok")) { gravar(p); ov.remove(); return; }
      if (e.target.classList.contains("cancel") || e.target === ov) { aplicar(ini); ov.remove(); }
    });
    marcar(); document.body.appendChild(ov);
  }
  window.Prefs = { abrir, aplicar, ler };
})();
