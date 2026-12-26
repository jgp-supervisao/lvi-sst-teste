/* Rev. 9 · Escolha do km no mapa (LVI e registro avulso).
   Usa window.Eixo (eixo.js) e os globais da página: S (estado), salvar(), MODEL.pontos, formatarKm().
   Mapa com o eixo da SP-123, marcos de km e locais cadastrados (quadrado roxo).
   Toque no mapa → km calculado; botões −/+ ajustam km (1 em 1) e metros (50 em 50); campo Sentido. */
(function () {
  const $ = (s) => document.querySelector(s);
  let MAPA = null, EIXO = null, MARC = null, LOCS = null, ABERTO = false;
  const CSS = `
#kmPick{margin-top:6px}
#kmPick .kmmap{position:relative;z-index:0;height:260px;border:1px solid var(--line,#d7d7dc);border-radius:12px;overflow:hidden;background:#eef0e8;margin:6px 0 8px}
#kmPick .kmst{display:flex;align-items:center;gap:6px;flex-wrap:nowrap}
#kmPick .stp{display:inline-flex;align-items:stretch;border:1px solid var(--line,#d7d7dc);border-radius:10px;overflow:hidden;background:#fff}
#kmPick .stp button{border:0;background:#f1f1f4;width:38px;font:700 20px/1 inherit;cursor:pointer;color:#1d1d1f}
#kmPick .stp button:active{background:#e1e1e6}
#kmPick .stp output{min-width:50px;text-align:center;font:700 20px/44px ui-monospace,Menlo,monospace;padding:0 6px}
#kmPick .mais{font:700 20px/1 inherit;color:#555}
#kmPick .kmchip{display:inline-block;margin-top:8px;padding:6px 10px;border-radius:8px;font-weight:700;font-size:13px}
#kmPick .kmchip.ok{background:#e3f4e8;color:#1b7f3b}
#kmPick .kmchip.av{background:#fff4d6;color:#8a5a00}
#kmPick .kmchip.nd{background:#f1f1f4;color:#666}
#kmPick .kmtog{margin-top:4px}
`;
  function estilo() { if ($("#kmPickCss")) return; const s = document.createElement("style"); s.id = "kmPickCss"; s.textContent = CSS; document.head.appendChild(s); }
  const atual = () => Eixo.parse(S.h.km);
  function chip(txt, cls) { const c = $("#kmChip"); if (!c) return; c.className = "kmchip " + cls; c.textContent = txt; }
  function definir(km, m, origem) {
    km = Math.max(0, Math.min(999, km)); m = Math.max(0, Math.min(999, m));
    S.h.km = Eixo.fmt(km, m); S.h.kmOrigem = origem || "manual";
    const el = $("#h_km"); if (el) el.value = S.h.km;
    salvar(); atualizar();
  }
  function atualizar() {
    window.atualizarCoord && atualizarCoord();   // Rev. 10: coordenada do registro acompanha o km
    const p = atual();
    $("#kmKm").value = p ? String(p.km).padStart(3, "0") : "—";
    $("#kmM").value = p ? String(p.m).padStart(3, "0") : "—";
    if (!p) chip("Sem km: toque no mapa ou use os botões", "nd");
    else if (p.km < Eixo.KMIN || p.km >= Eixo.KMAX) chip(`km ${S.h.km} · fora do trecho mapeado (km ${Eixo.KMIN} a ${Eixo.KMAX})`, "av");
    else {
      const orig = { gps: " · sugerido pelo GPS", local: " · preenchido pelo local", mapa: " · marcado no mapa" }[S.h.kmOrigem] || "";
      chip(`km ${S.h.km} · ${Eixo.lote(p.km)} · trecho km ${p.km}${orig}`, "ok");
    }
    if (MAPA) {
      MARC.clearLayers();
      if (p && p.km >= Eixo.KMIN && p.km < Eixo.KMAX) {
        EIXO.destacar(p.km);
        const pt = Eixo.ponto(p.km, p.m);
        L.circleMarker(pt, { radius: 9, color: "#c62828", weight: 4, fillColor: "#fff", fillOpacity: 1, interactive: false }).addTo(MARC);
        if (!MAPA.getBounds().pad(-0.1).contains(pt)) MAPA.panTo(pt);
      } else EIXO.destacar(null);
      if (S.h.gpsPre) L.circleMarker([S.h.gpsPre.lat, S.h.gpsPre.lon], { radius: 6, color: "#fff", weight: 2, fillColor: "#3b5bdb", fillOpacity: 1, interactive: false }).bindTooltip("Sua posição").addTo(MARC);
    }
  }
  async function abrirMapa() {
    const box = $("#kmMapa");
    try { await Eixo.leaflet(); } catch { box.innerHTML = `<div style="padding:16px;color:#666">Mapa indisponível sem internet. Use os botões abaixo para ajustar o km.</div>`; return; }
    if (!MAPA) {
      MAPA = L.map(box, { zoomControl: true, attributionControl: true });
      L.control.layers(Eixo.fundos(MAPA), null, { position: "topright" }).addTo(MAPA);
      EIXO = Eixo.desenhar(MAPA, { peso: 4 });
      LOCS = Eixo.locais(MAPA, MODEL.pontos);
      Eixo.ondeEstou(MAPA, { acao: { texto: "Usar este km", fn: (i) => definir(i.km, Math.round(i.m / 10) * 10, "gps") } });
      MARC = L.layerGroup().addTo(MAPA);
      MAPA.on("click", (e) => {
        const r = Eixo.projetar(e.latlng.lat, e.latlng.lng);
        if (!r || r.dist > 400) { chip(`Ponto a ${r ? (r.dist / 1000).toFixed(1).replace(".", ",") + " km" : "?"} do eixo. Toque mais perto da rodovia.`, "av"); return; }
        definir(r.km, Math.round(r.m / 10) * 10, "mapa");
      });
      const p = atual();
      if (p && p.km >= Eixo.KMIN && p.km < Eixo.KMAX) MAPA.setView(Eixo.ponto(p.km, p.m), 15);
      else if (S.h.gpsPre) MAPA.setView([S.h.gpsPre.lat, S.h.gpsPre.lon], 15);
      else MAPA.fitBounds(EIXO.bounds(), { padding: [10, 10] });
    }
    setTimeout(() => MAPA.invalidateSize(), 50);
    atualizar();
  }
  function montar() {
    if (!window.Eixo || $("#kmPick")) return;
    estilo();
    const lab = $("#h_km").closest("label"), row = lab.parentElement;
    const d = document.createElement("div"); d.id = "kmPick";
    d.innerHTML = `
      <div class="row2"><label class="f">Sentido<select id="h_sentido">
        <option value="">Selecione</option><option value="Norte">Norte (km crescente)</option><option value="Sul">Sul (km decrescente)</option><option value="Ambos">Ambos os sentidos</option></select></label></div>
      <button type="button" class="btn sec sm kmtog" id="kmTog">🗺 Escolher o km no mapa</button>
      <div id="kmWrap" hidden>
        <div class="kmmap" id="kmMapa"></div>
        <div class="kmst">
          <span class="stp"><button type="button" data-kd="-1" aria-label="km menos">−</button><output id="kmKm">—</output><button type="button" data-kd="1" aria-label="km mais">+</button></span>
          <span class="mais">+</span>
          <span class="stp"><button type="button" data-md="-50" aria-label="50 metros a menos">−</button><output id="kmM">—</output><button type="button" data-md="50" aria-label="50 metros a mais">+</button></span>
        </div>
        <div id="kmChip" class="kmchip nd"></div>
      </div>`;
    row.after(d);
    // Rev. 10: "Qual encarregado / responsável?" fica ao lado do Sentido, logo abaixo do campo "Encarregado / Responsável"
    { const ro = document.getElementById("w_resp_outro"), r2 = d.querySelector(".row2");
      if (ro && r2) { ro.classList.remove("row2"); r2.appendChild(ro); } }
    const se = $("#h_sentido"); se.value = S.h.sentido || "";
    se.addEventListener("change", () => { S.h.sentido = se.value; salvar(); });
    $("#kmTog").addEventListener("click", () => {
      ABERTO = !ABERTO; $("#kmWrap").hidden = !ABERTO;
      $("#kmTog").textContent = ABERTO ? "Fechar o mapa" : "🗺 Escolher o km no mapa";
      if (ABERTO) abrirMapa();
    });
    d.addEventListener("click", (e) => {
      const k = e.target.closest("[data-kd]"), m = e.target.closest("[data-md]");
      if (!k && !m) return;
      const p = atual() || { km: S.h.gpsPre ? (Eixo.projetar(S.h.gpsPre.lat, S.h.gpsPre.lon) || {}).km || 25 : 25, m: 0 };
      if (k) definir(p.km + Number(k.dataset.kd), p.m, "manual");
      else {
        const dm = Number(m.dataset.md); let km = p.km, mm = dm > 0 ? Math.floor(p.m / 50) * 50 + 50 : Math.ceil(p.m / 50) * 50 - 50;
        if (mm >= 1000) { km++; mm -= 1000; } if (mm < 0) { if (km > 0) { km--; mm += 1000; } else mm = 0; }
        definir(km, mm, "manual");
      }
    });
    $("#h_km").addEventListener("input", () => { S.h.kmOrigem = "manual"; atualizar(); });
    atualizar();
  }
  // GPS capturado: sugere o km se o campo estiver vazio e o ponto estiver perto do eixo
  function sugerirPeloGps() {
    if (!window.Eixo || !S.h.gpsPre) return;
    const r = Eixo.projetar(S.h.gpsPre.lat, S.h.gpsPre.lon);
    if (!r || r.dist > 300) { if ($("#kmPick")) atualizar(); return; }
    if (!S.h.km) definir(r.km, Math.round(r.m / 10) * 10, "gps"); else atualizar();
  }
  // local escolhido: se o local tem km cadastrado, preenche o km (e o sentido, se vazio)
  function aoEscolherLocal(nome) {
    const p = (MODEL.pontos || []).find((x) => x.nome === nome); if (!p) return;
    let kmTxt = p.km;
    if (!kmTxt && p.lat != null && window.Eixo) { const r = Eixo.projetar(p.lat, p.lon); if (r && r.dist <= 300) kmTxt = r.texto; }
    const q = Eixo.parse(kmTxt);
    if (q) definir(q.km, q.m, "local");
    if (p.sentido && !S.h.sentido) { S.h.sentido = p.sentido; const se = $("#h_sentido"); if (se) se.value = p.sentido; salvar(); }
  }
  function recarregarLocais() { if (MAPA && LOCS) Eixo.locais(MAPA, MODEL.pontos, LOCS); }
  window.KmPicker = { montar, atualizar: () => $("#kmPick") && atualizar(), sugerirPeloGps, aoEscolherLocal, recarregarLocais };
})();
