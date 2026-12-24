/* Rev. 9 · Configurações › Cadastros (inspetor e administrador).
   Três abas: Locais, Responsáveis e Atividades (tabela listas_formulario).
   Inspetor inclui, edita e desativa; só o administrador apaga.
   Locais: tipo, lote, km (calculado pelo eixo ao marcar no mapa), sentido e coordenada. */
(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const TIPOS = { ponto: "Locais", responsavel: "Responsáveis", atividade: "Atividades" };
  const ICON = { ponto: "📍", responsavel: "👷", atividade: "🛠" };
  const TIPO_LOCAL = ["Ponto de controle", "Área de apoio", "Canteiro", "Frente de obra", "Jazida / bota-fora", "Outro"];
  const LOTE = { L1: "Lote 1", L2: "Lote 2" };
  let OV = null, ABA = "ponto", ROWS = [], OPT = {}, EMAILS = new Map();
  const EXECUTORAS = ["Compec Galasso"];
  const emailOk = (e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
  const CSS = `
.cadov{position:fixed;inset:0;background:#f2f2f5;z-index:210;display:flex;flex-direction:column;color:#1d1d1f}
.cadov header.cadh{background:#1d1d1f;color:#fff;display:flex;align-items:center;gap:10px;padding:12px 14px}
.cadov header.cadh h3{margin:0;font-size:18px;flex:1}.cadov header.cadh button{background:none;border:1px solid #666;color:#fff;border-radius:16px;padding:6px 12px;font:inherit;cursor:pointer}
.cadbody{flex:1;overflow:auto;padding:12px;max-width:720px;width:100%;margin:0 auto;box-sizing:border-box}
.cadtabs{display:flex;border:1px solid #d2d2d7;border-radius:12px;overflow:hidden;background:#fff}
.cadtabs button{flex:1;border:0;border-right:1px solid #d2d2d7;background:#fff;padding:11px 4px;font:inherit;font-size:15px;cursor:pointer;color:#1d1d1f}
.cadtabs button:last-child{border-right:0}.cadtabs button.on{background:#1d1d1f;color:#fff;font-weight:700}
.cadcard{background:#fff;border-radius:14px;padding:14px;margin-top:12px}
.cadtop{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.cadtop h4{margin:0;font-size:18px}
.cadbtn{background:#1d1d1f;color:#fff;border:0;border-radius:10px;padding:10px 14px;font:inherit;font-size:15px;cursor:pointer}
.cadbtn.sec{background:#fff;color:#1d1d1f;border:1px solid #d2d2d7}.cadbtn.del{background:#fff;color:#c62828;border:1px solid #e3b4b4}
.cadit{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:11px 0;border-top:1px solid #ececf0;cursor:pointer}
.cadit:first-of-type{border-top:0}.cadit b{flex:1;font-size:15px}.cadit.off b{color:#999;text-decoration:line-through}
.cadit small{color:#6b6b70}.kmpill{border:1.5px solid #7b2cbf;color:#7b2cbf;border-radius:6px;padding:2px 7px;font-weight:700;font-size:13px;white-space:nowrap}
.cadnota{font-size:13px;color:#6b6b70;line-height:1.45}.cadnota i{display:inline-block;width:10px;height:10px;background:#7b2cbf;vertical-align:middle}
.cadf label{display:block;font-size:13px;color:#6b6b70;margin:10px 0 4px}
.cadf input,.cadf select{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px;border:1px solid #d2d2d7;border-radius:10px;background:#fff;color:#1d1d1f}
.cadf .r2{display:flex;gap:8px}.cadf .r2>div{flex:1}
.cadmap{position:relative;z-index:0;height:300px;border-radius:12px;border:1px solid #d2d2d7;overflow:hidden;background:#eef0e8}
.cadkm{font-weight:700;color:#7b2cbf;font-size:16px;padding:11px;border:1px solid #d2d2d7;border-radius:10px;background:#faf7fd}
.cadacts{display:flex;gap:8px;margin-top:14px}.cadacts button{flex:1}.cadmsg{font-size:13px;color:#c62828;margin-top:8px;min-height:1em}
.cadfiltro{margin:8px 0 2px}.cadfiltro input{width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:9px 11px;border:1px solid #d2d2d7;border-radius:10px}`;
  function estilo() { if (document.getElementById("cadCss")) return; const s = document.createElement("style"); s.id = "cadCss"; s.textContent = CSS; document.head.appendChild(s); }

  async function carregar() {
    const { data, error } = await OPT.sb.from("listas_formulario").select("*").order("nome");
    if (error) throw error; ROWS = data || [];
    EMAILS = new Map();
    try { const { data: em } = await OPT.sb.from("listas_email").select("lista_id,email"); for (const x of em || []) EMAILS.set(x.lista_id, x.email); } catch {}
  }
  function kmDe(x) {
    if (x.km) return x.km;
    if (x.lat != null && window.Eixo) { const r = Eixo.projetar(x.lat, x.lon); if (r && r.dist <= 300) return r.texto; }
    return "";
  }
  function pill(x) {
    if (x.tipo !== "ponto") return "";
    const k = kmDe(x);
    if (k) return `<span class="kmpill">km ${esc(k)}</span>`;
    if (x.lat != null && window.Eixo) { const r = Eixo.projetar(x.lat, x.lon); return `<span class="kmpill">fora do eixo · ${(r.dist / 1000).toFixed(1).replace(".", ",")} km</span>`; }
    return `<small>sem ponto fixo</small>`;
  }
  function lista() {
    const b = OV.querySelector(".cadbody"), f = (OV.querySelector("#cadQ")?.value || "").toLowerCase();
    const l = ROWS.filter((x) => x.tipo === ABA && (!f || x.nome.toLowerCase().includes(f))).sort((a, c) => (c.ativo - a.ativo) || a.nome.localeCompare(c.nome, "pt-BR"));
    const tot = ROWS.filter((x) => x.tipo === ABA && x.ativo).length;
    const novo = { ponto: "+ Novo local", responsavel: "+ Novo responsável", atividade: "+ Nova atividade" }[ABA];
    b.innerHTML = `<div class="cadtabs">${Object.keys(TIPOS).map((t) => `<button type="button" data-aba="${t}" class="${t === ABA ? "on" : ""}">${ICON[t]} ${TIPOS[t]}</button>`).join("")}</div>
      <div class="cadcard"><div class="cadtop"><h4>${TIPOS[ABA]} (${tot})</h4><button type="button" class="cadbtn" data-novo>${novo}</button></div>
      <div class="cadfiltro"><input id="cadQ" placeholder="Buscar…" value="${esc(f)}"></div>
      ${l.map((x) => `<div class="cadit${x.ativo ? "" : " off"}" data-ed="${x.id}"><b>${esc(x.nome)}</b>${x.tipo === "ponto" ? `<small>${esc(x.tipo_local || "")}${x.projeto ? (x.tipo_local ? " · " : "") + (LOTE[x.projeto] || esc(x.projeto)) : ""}${x.sentido ? " · " + esc(x.sentido) : ""}</small>` : ""}${x.tipo === "responsavel" ? `<small style="flex-basis:100%;order:3">${[x.funcao, x.executora].filter(Boolean).map(esc).join(" · ")}${x.funcao || x.executora ? " · " : ""}✉ ${EMAILS.get(x.id) ? esc(EMAILS.get(x.id)) : "sem e-mail"}</small>` : ""}${pill(x)}${x.ativo ? "" : "<small>desativado</small>"}</div>`).join("") || `<p class="cadnota">Nenhum item cadastrado.</p>`}
      </div>
      <div class="cadcard cadnota">${ABA === "ponto" ? `Locais com ponto no mapa aparecem como <i></i> <b style="color:#7b2cbf">quadrado roxo</b> no mapa da LVI e, ao serem escolhidos, já preenchem o km.<br><br>` : ""}As opções cadastradas aparecem no cabeçalho da LVI e do registro avulso na próxima vez que a tela for aberta com internet. Desativar tira a opção da lista sem mexer nas inspeções já feitas. Inspetor cadastra e edita; só o administrador apaga.</div>`;
    const q = OV.querySelector("#cadQ"); q.oninput = () => { const p = q.selectionStart; lista(); const n = OV.querySelector("#cadQ"); n.focus(); n.setSelectionRange(p, p); };
  }

  let MAPA = null;
  function form(x) {
    const novo = !x; x = x || { tipo: ABA, nome: "", ativo: true };
    const ehLocal = ABA === "ponto";
    const titulo = (novo ? { ponto: "Novo local", responsavel: "Novo responsável", atividade: "Nova atividade" } : { ponto: "Editar local", responsavel: "Editar responsável", atividade: "Editar atividade" })[ABA];
    const b = OV.querySelector(".cadbody"); OV.querySelector(".cadh h3").textContent = titulo;
    const st = { lat: x.lat, lon: x.lon, km: x.km || "" };
    b.innerHTML = `<div class="cadcard cadf">
      <label>Nome</label><input id="cfNome" value="${esc(x.nome)}" autocomplete="off">
      ${ehLocal ? `
      <div class="r2"><div><label>Tipo</label><select id="cfTipo"><option value="">—</option>${TIPO_LOCAL.map((t) => `<option${t === x.tipo_local ? " selected" : ""}>${t}</option>`).join("")}</select></div>
      <div><label>Sentido</label><select id="cfSent"><option value="">—</option>${["Norte", "Sul", "Ambos"].map((t) => `<option${t === x.sentido ? " selected" : ""}>${t}</option>`).join("")}</select></div></div>
      <label>Posição <small>(toque no mapa para marcar; o km é calculado pelo eixo)</small></label><div class="cadmap" id="cfMapa"></div>
      <label>Km calculado</label><div class="cadkm" id="cfKm">—</div>
      <div class="r2"><div><label>ou digite a coordenada</label><input id="cfCoord" inputmode="decimal" placeholder="-22,8673, -45,5968" value="${x.lat != null ? (x.lat.toFixed(6) + ", " + x.lon.toFixed(6)) : ""}"></div>
      <div style="flex:0 0 auto;align-self:flex-end"><button type="button" class="cadbtn sec" id="cfGps">📍 Minha posição</button></div></div>
      <div class="r2"><div><label>ou digite o km (se não houver ponto fixo)</label><input id="cfKmTxt" inputmode="numeric" placeholder="000+000" value="${esc(x.lat == null ? x.km || "" : "")}"></div>
      <div><label>Lote</label><select id="cfLote"><option value="">Automático pelo km</option><option value="L1"${x.projeto === "L1" ? " selected" : ""}>Lote 1</option><option value="L2"${x.projeto === "L2" ? " selected" : ""}>Lote 2</option></select></div></div>` : ""}
      ${ABA === "responsavel" ? `
      <div class="r2"><div><label>Função</label><input id="cfFuncao" value="${esc(x.funcao || "")}" placeholder="ex.: Encarregado, Técnico de Segurança"></div>
      <div><label>Executora</label><input id="cfExec" list="cfExecL" value="${esc(x.executora || "")}"><datalist id="cfExecL">${[...new Set([...EXECUTORAS, ...ROWS.map((r) => r.executora).filter(Boolean)])].map((e) => `<option value="${esc(e)}">`).join("")}</datalist></div></div>
      <label>E-mail</label><input id="cfEmail" type="email" inputmode="email" autocomplete="off" value="${esc(EMAILS.get(x.id) || "")}" placeholder="nome@empresa.com.br">
      <div class="cadnota" style="margin-top:4px">Opcional. Visível só para inspetor e administrador. Na Rev. 10, usado para enviar cópia dos registros em que ele for o encarregado.</div>` : ""}
      <div class="cadmsg" id="cfMsg"></div>
      <div class="cadacts"><button type="button" class="cadbtn sec" data-voltar>Cancelar</button><button type="button" class="cadbtn" id="cfSalvar">Salvar</button></div>
      ${novo ? "" : `<div class="cadacts"><button type="button" class="cadbtn sec" id="cfAtivo">${x.ativo ? "Desativar" : "Reativar"}</button>${OPT.admin ? `<button type="button" class="cadbtn del" id="cfDel">🗑 Apagar</button>` : ""}</div>`}
    </div>`;
    const msg = (t) => (OV.querySelector("#cfMsg").textContent = t || "");
    const mostrarKm = () => {
      const el = OV.querySelector("#cfKm");
      if (st.lat == null) { const p = window.Eixo && Eixo.parse(st.km); el.textContent = p ? `km ${st.km} · ${Eixo.lote(p.km)}` : "—"; return; }
      const r = Eixo.projetar(st.lat, st.lon);
      if (r && r.dist <= 300) { st.km = r.texto; el.textContent = `km ${r.texto} · ${r.lote}`; }
      else { st.km = ""; el.textContent = `fora do eixo · ${(r.dist / 1000).toFixed(1).replace(".", ",")} km da rodovia`; }
      if (MAPA) { MAPA._pt.clearLayers(); L.marker([st.lat, st.lon], { interactive: false, icon: L.divIcon({ className: "locrot", html: `<i></i><span>${esc(OV.querySelector("#cfNome").value || "novo local")}</span>`, iconSize: null, iconAnchor: [6, 6] }) }).addTo(MAPA._pt); }
    };
    if (ehLocal) {
      MAPA = null;
      Eixo.leaflet().then(() => {
        MAPA = L.map(OV.querySelector("#cfMapa"));
        L.control.layers(Eixo.fundos(MAPA), null, { position: "topright" }).addTo(MAPA);
        const ex = Eixo.desenhar(MAPA, { peso: 4 });
        Eixo.locais(MAPA, ROWS.filter((r) => r.tipo === "ponto" && r.ativo && r.id !== x.id));
        MAPA._pt = L.layerGroup().addTo(MAPA);
        if (st.lat != null) MAPA.setView([st.lat, st.lon], 16); else MAPA.fitBounds(ex.bounds(), { padding: [10, 10] });
        MAPA.on("click", (e) => { st.lat = e.latlng.lat; st.lon = e.latlng.lng; OV.querySelector("#cfCoord").value = st.lat.toFixed(6) + ", " + st.lon.toFixed(6); OV.querySelector("#cfKmTxt").value = ""; mostrarKm(); });
        mostrarKm();
      }).catch(() => { OV.querySelector("#cfMapa").innerHTML = `<div style="padding:16px;color:#666">Mapa indisponível sem internet. Digite a coordenada ou o km.</div>`; });
      OV.querySelector("#cfCoord").addEventListener("change", (e) => {
        const v = e.target.value.trim(); if (!v) { st.lat = st.lon = null; mostrarKm(); return; }
        const m = v.replace(/;/g, " ").match(/(-?\d+(?:[.,]\d+)?)\s*[, ]\s*(-?\d+(?:[.,]\d+)?)/);
        const la = m && Number(m[1].replace(",", ".")), lo = m && Number(m[2].replace(",", "."));
        if (!m || !isFinite(la) || !isFinite(lo) || Math.abs(la) > 90 || Math.abs(lo) > 180) { msg("Coordenada inválida. Ex.: -22.8673, -45.5968"); return; }
        msg(""); st.lat = la; st.lon = lo; if (MAPA) MAPA.setView([la, lo], 16); mostrarKm();
      });
      OV.querySelector("#cfKmTxt").addEventListener("input", (e) => {
        const d = e.target.value.replace(/\D/g, "").slice(0, 6); e.target.value = d.length > 3 ? d.slice(0, d.length - 3).padStart(3, "0") + "+" + d.slice(-3) : d;
        if (Eixo.parse(e.target.value)) { st.lat = st.lon = null; st.km = e.target.value; OV.querySelector("#cfCoord").value = ""; if (MAPA) MAPA._pt.clearLayers(); mostrarKm(); }
      });
      OV.querySelector("#cfGps").addEventListener("click", () => {
        if (!navigator.geolocation) { msg("Este aparelho não informa a localização."); return; }
        msg("Obtendo a localização…");
        navigator.geolocation.getCurrentPosition((p) => { msg(""); st.lat = p.coords.latitude; st.lon = p.coords.longitude; OV.querySelector("#cfCoord").value = st.lat.toFixed(6) + ", " + st.lon.toFixed(6); if (MAPA) MAPA.setView([st.lat, st.lon], 16); mostrarKm(); },
          () => msg("Não foi possível obter a localização."), { enableHighAccuracy: true, timeout: 15000 });
      });
    }
    OV.querySelector("#cfSalvar").addEventListener("click", async () => {
      const nome = OV.querySelector("#cfNome").value.trim().replace(/\s+/g, " ");
      if (!nome) { msg("Informe o nome."); return; }
      const reg = { nome };
      if (!novo) reg.id = x.id; else reg.tipo = ABA;
      if (ehLocal) {
        reg.tipo_local = OV.querySelector("#cfTipo").value || null;
        reg.sentido = OV.querySelector("#cfSent").value || null;
        reg.lat = st.lat ?? null; reg.lon = st.lon ?? null; reg.km = st.km || null;
        const p = st.km && Eixo.parse(st.km);
        reg.projeto = OV.querySelector("#cfLote").value || (p ? (p.km < 26 ? "L1" : "L2") : null);
      }
      let email = null;
      if (ABA === "responsavel") {
        reg.funcao = OV.querySelector("#cfFuncao").value.trim() || null;
        reg.executora = OV.querySelector("#cfExec").value.trim() || null;
        email = OV.querySelector("#cfEmail").value.trim().toLowerCase();
        if (email && !emailOk(email)) { msg("E-mail inválido. Ex.: nome@empresa.com.br"); return; }
      }
      const bt = OV.querySelector("#cfSalvar"); bt.disabled = true; msg("");
      const { error } = novo ? await OPT.sb.from("listas_formulario").insert(reg) : await OPT.sb.from("listas_formulario").update(reg).eq("id", x.id);
      bt.disabled = false;
      if (error) { msg(/duplicate|unique/i.test(error.message) ? "Já existe um item com este nome (se estiver desativado, abra-o e use Reativar)." : "Não foi possível salvar: " + amigavel(error)); return; }
      if (ABA === "responsavel") {
        let id = x.id;
        if (novo) { const { data: q } = await OPT.sb.from("listas_formulario").select("id,tipo,nome").eq("tipo", "responsavel").eq("nome", nome); id = (q || [])[0]?.id; }
        if (id != null) {
          const r2 = email ? await OPT.sb.from("listas_email").upsert({ lista_id: id, email, atualizado_em: new Date().toISOString() }) : EMAILS.has(id) ? await OPT.sb.from("listas_email").delete().eq("lista_id", id) : { error: null };
          if (r2.error) { msg("O cadastro foi salvo, mas o e-mail não: " + r2.amigavel(error)); bt.disabled = false; return; }
        }
      }
      await voltar();
    });
    const at = OV.querySelector("#cfAtivo");
    if (at) at.addEventListener("click", async () => { const { error } = await OPT.sb.from("listas_formulario").update({ ativo: !x.ativo }).eq("id", x.id); if (error) msg(amigavel(error)); else voltar(); });
    const dl = OV.querySelector("#cfDel");
    if (dl) dl.addEventListener("click", async () => { if (!confirm(`Apagar “${x.nome}” do cadastro? As inspeções já feitas não mudam.`)) return; const { error } = await OPT.sb.from("listas_formulario").delete().eq("id", x.id); if (error) msg(amigavel(error)); else voltar(); });
  }
  async function voltar() {
    OV.querySelector(".cadh h3").textContent = "Cadastros"; MAPA = null;
    try { await carregar(); } catch (e) { OV.querySelector(".cadbody").innerHTML = `<div class="cadcard">Não foi possível carregar os cadastros: ${esc(amigavel(e))}</div>`; return; }
    lista(); OPT.aoMudar && OPT.aoMudar(ROWS);
  }
  async function abrir(opt) {
    OPT = opt; estilo(); ABA = "ponto";
    OV = document.createElement("div"); OV.className = "cadov";
    OV.innerHTML = `<header class="cadh"><h3>Cadastros</h3><button type="button" data-fechar>Fechar</button></header><div class="cadbody"><div class="cadcard">Carregando…</div></div>`;
    document.body.appendChild(OV);
    OV.addEventListener("click", (e) => {
      if (e.target.closest("[data-fechar]")) { OV.remove(); OV = null; return; }
      const a = e.target.closest("[data-aba]"); if (a) { ABA = a.dataset.aba; lista(); return; }
      if (e.target.closest("[data-novo]")) { form(null); return; }
      if (e.target.closest("[data-voltar]")) { voltar(); return; }
      const ed = e.target.closest("[data-ed]"); if (ed) form(ROWS.find((r) => String(r.id) === ed.dataset.ed));
    });
    await voltar();
  }
  window.Cadastros = { abrir };
})();
