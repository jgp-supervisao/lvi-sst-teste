/* Rev. 8 · Rascunhos vinculados ao login (LV e registro avulso).
   O aparelho continua gravando tudo na hora (funciona sem internet). Com internet, este módulo espelha os
   rascunhos do usuário na tabela "rascunhos" do Supabase e as fotos no bucket privado "rascunhos",
   para que apareçam em qualquer aparelho em que ele entrar.
   Regras:
   - rascunho = LV / registro avulso ainda não finalizado, com algo preenchido, do próprio usuário;
   - versão mais recente vence (campo "alterado");
   - se um rascunho conhecido some do aparelho (finalizado, excluído ou vencido), sai também do servidor,
     desde que o servidor não tenha uma versão mais nova feita em outro aparelho;
   - validade: RASC_DIAS dias depois da última alteração. */
(function () {
  const RASC_DIAS = 5;
  const BUCKET = "rascunhos";
  const TIPOS = {
    LV: { atual: "lvsst_estado_v1", lista: "lvsst_rascunhos_v1" },
    IA: { atual: "lvaberta_estado_v1", lista: "lvaberta_rascunhos_v1" }
  };
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  let CFG = null;          // { sb, uid, teste }
  const rodando = {};      // tipo -> Promise (evita duas sincronizações ao mesmo tempo)
  const timers = {};
  const avisar = (d) => { try { dispatchEvent(new CustomEvent("nuvem", { detail: d })); } catch {} };

  /* ---------- fotos no aparelho (IndexedDB "lvsst_fotos") ---------- */
  let dbP = null;
  function db() {
    if (!dbP) dbP = new Promise((res) => {
      try {
        const r = indexedDB.open("lvsst_fotos", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("f");
        r.onsuccess = () => res(r.result); r.onerror = () => res(null);
      } catch { res(null); }
    });
    return dbP;
  }
  async function fotoGet(id) {
    const d = await db(); if (!d) return null;
    return new Promise((res) => { try { const q = d.transaction("f").objectStore("f").get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); } catch { res(null); } });
  }
  async function fotoPut(id, url) {
    const d = await db(); if (!d) return;
    return new Promise((res) => { try { const t = d.transaction("f", "readwrite"); t.objectStore("f").put(url, id); t.oncomplete = res; t.onerror = res; } catch { res(); } });
  }
  function paraBlob(u) {
    const [cab, b64] = u.split(","); const mime = (cab.match(/:(.*?);/) || [])[1] || "image/jpeg";
    const bin = atob(b64); const a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: mime });
  }
  function paraDataUrl(b) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); }); }

  /* ---------- o que é rascunho ---------- */
  function vazio(tipo, st) {
    if (!st || !st.h) return true;
    if (tipo === "LV" && st.base) return false;   // reinspeção
    const cab = (st.h.obs || "").trim() || st.h.atividade || st.h.ponto || (st.h.km && st.h.kmOrigem !== "gps") || st.h.resp || st.h.sentido;   // Rev. 10
    if (tipo === "IA") return !cab && !(st.a || []).some((a) => (a.desc || "").trim() || (a.sug || "").trim() || a.tema || (a.fotos || []).length || a.grav);
    return !cab && !Object.values(st.r || {}).some((r) => (r.v && r.v !== "NA") || (r.desc || "").trim() || (r.sug || "").trim() || (r.fotos || []).length || (r.fotos2 || []).length);
  }
  function fotosDe(tipo, st) {
    if (tipo === "IA") return (st.a || []).flatMap((a) => a.fotos || []);
    return (st.verif || []).flatMap((v) => v.fotos || []).concat(Object.values(st.r || {}).flatMap((r) => [...(r.fotos || []), ...(r.fotos2 || [])]));
  }
  const velho = (st) => st && st.alterado && Date.parse(st.alterado) < Date.now() - RASC_DIAS * 864e5;
  const meu = (st) => !st.dono || st.dono === CFG.uid;
  function chaves(tipo) { const s = CFG.teste ? "_teste" : ""; return { atual: TIPOS[tipo].atual + s, lista: TIPOS[tipo].lista + s, conhecidos: "lvsst_nuvem_" + tipo + s + "_" + CFG.uid }; }
  // rascunhos deste usuário neste aparelho: id -> estado
  function locais(tipo) {
    const k = chaves(tipo), m = new Map();
    for (const st of ls.get(k.lista) || []) if (st && !st.final && meu(st) && !vazio(tipo, st)) m.set(st.id, st);
    const at = ls.get(k.atual);
    if (at && !at.final && meu(at) && !vazio(tipo, at)) m.set(at.id, at);
    return m;
  }

  /* ---------- servidor ---------- */
  const pasta = (id) => `${CFG.uid}/${id}`;
  async function apagarRemoto(id, ate) {
    let q = CFG.sb.from("rascunhos").delete().eq("id", id);
    if (ate) q = q.lte("alterado", ate);          // não apaga versão mais nova feita em outro aparelho
    const { data, error } = await q.select("id");
    if (error) throw error;
    if (data && data.length) {
      const l = await CFG.sb.storage.from(BUCKET).list(pasta(id), { limit: 1000 });
      const nomes = (l.data || []).map((f) => `${pasta(id)}/${f.name}`);
      if (nomes.length) await CFG.sb.storage.from(BUCKET).remove(nomes);
    }
  }
  async function enviar(tipo, st, conhecido) {
    const ja = new Set(conhecido?.fotos || []), enviadas = [];
    const todas = fotosDe(tipo, st), novas = todas.filter((f) => !ja.has(f)).length; let k = 0;
    avisar({ tipo, id: st.id, fase: "enviando", texto: novas ? `foto 1 de ${novas}` : "" });
    for (const f of todas) {
      if (ja.has(f)) { enviadas.push(f); continue; }
      const u = await fotoGet(f); if (!u) continue;
      avisar({ tipo, id: st.id, fase: "enviando", texto: `foto ${++k} de ${novas}` });
      const pdfA = u.startsWith("data:application/pdf");
      const { error } = await CFG.sb.storage.from(BUCKET).upload(`${pasta(st.id)}/${f}.${pdfA ? "pdf" : "jpg"}`, paraBlob(u), { upsert: true, contentType: pdfA ? "application/pdf" : "image/jpeg" });
      if (error) throw error;
      enviadas.push(f);
    }
    const { error } = await CFG.sb.from("rascunhos").upsert({
      id: st.id, usuario_id: CFG.uid, tipo, teste: !!CFG.teste, estado: st, alterado: st.alterado || new Date().toISOString(),
      dispositivo: (navigator.userAgent || "").slice(0, 120), atualizado_em: new Date().toISOString()
    });
    if (error) throw error;
    return { alt: st.alterado || "", fotos: enviadas };
  }
  async function baixar(tipo, id) {
    const { data, error } = await CFG.sb.from("rascunhos").select("estado,alterado").eq("id", id).maybeSingle();
    if (error) throw error;
    if (!data) return null;
    const st = data.estado; st.alterado = st.alterado || data.alterado;
    const fotos = [];
    for (const f of fotosDe(tipo, st)) {
      if (!(await fotoGet(f))) {
        let d = await CFG.sb.storage.from(BUCKET).download(`${pasta(id)}/${f}.jpg`);
        if (d.error) d = await CFG.sb.storage.from(BUCKET).download(`${pasta(id)}/${f}.pdf`);
        if (d.error) continue;
        await fotoPut(f, await paraDataUrl(d.data));
      }
      fotos.push(f);
    }
    return { st, fotos };
  }

  // tira a cópia local de um rascunho; o que está aberto na tela (atual) só sai pela tela inicial
  function removerLocal(tipo, id, podeAtual) {
    const k = chaves(tipo);
    const lista = ls.get(k.lista) || [];
    if (lista.some((x) => x.id === id)) { ls.set(k.lista, lista.filter((x) => x.id !== id)); return true; }
    const at = ls.get(k.atual);
    if (at && at.id === id && !at.final && podeAtual) { localStorage.removeItem(k.atual); return true; }
    return false;
  }

  /* ---------- sincronização ----------
     puxar=true (tela inicial): traz para o aparelho os rascunhos que estão só no servidor ou que lá estão mais novos.
     puxar=false (dentro da LV / do avulso): só envia e apaga, sem mexer no que está aberto na tela. */
  async function sincronizar(tipo, puxar) {
    if (!CFG || !CFG.sb || !CFG.uid || !navigator.onLine) return { ok: false };
    if (rodando[tipo]) return rodando[tipo];
    rodando[tipo] = (async () => {
      const k = chaves(tipo);
      const conh = ls.get(k.conhecidos) || {};   // id -> { alt, fotos }  (o que este aparelho já sabe que está no servidor)
      const loc = locais(tipo);
      const { data: rem, error } = await CFG.sb.from("rascunhos").select("id,alterado").eq("tipo", tipo).eq("teste", !!CFG.teste);
      if (error) throw error;
      const remoto = new Map((rem || []).map((r) => [r.id, new Date(r.alterado).toISOString()]));
      const n = { enviados: 0, baixados: 0, apagados: 0 };
      // 1) sumiu do aparelho (finalizado, excluído ou vencido): sai do servidor
      for (const id of Object.keys(conh)) {
        if (loc.has(id)) continue;
        if (remoto.has(id)) {
          const remNovo = remoto.get(id) > (conh[id].alt || "");
          if (puxar && remNovo) continue;          // outro aparelho mexeu depois: será baixado abaixo
          if (!remNovo) { await apagarRemoto(id, conh[id].alt || null); remoto.delete(id); n.apagados++; }
        }
        delete conh[id];
      }
      // 2) vencidos no servidor
      for (const [id, alt] of [...remoto]) if (Date.parse(alt) < Date.now() - RASC_DIAS * 864e5 && !loc.has(id)) { await apagarRemoto(id, alt); remoto.delete(id); n.apagados++; }
      // 3) aparelho mais novo ou só no aparelho: envia
      for (const [id, st] of loc) {
        if (velho(st)) continue;
        const ra = remoto.get(id);
        const la = st.alterado ? new Date(st.alterado).toISOString() : "";
        // Rev. 9: estava no servidor e sumiu de lá (finalizado, enviado ou excluído em outro aparelho) e não foi
        // alterado aqui depois disso: a cópia deste aparelho também sai, para não ser finalizada de novo.
        if (!ra && conh[id] && la <= (conh[id].alt || "")) {
          if (removerLocal(tipo, id, puxar)) { delete conh[id]; n.removidos = (n.removidos || 0) + 1; }
          continue;
        }
        if (!ra || la > ra) { conh[id] = await enviar(tipo, st, conh[id]); n.enviados++; }
        else if (!conh[id]) conh[id] = { alt: ra, fotos: fotosDe(tipo, st) };
      }
      // 4) servidor mais novo ou só no servidor: baixa para a lista de rascunhos do aparelho
      if (puxar) {
        let lista = ls.get(k.lista) || [];
        let atual = ls.get(k.atual);
        for (const [id, ra] of remoto) {
          const st = loc.get(id);
          const la = st && st.alterado ? new Date(st.alterado).toISOString() : "";
          if (st && la >= ra) continue;
          if (atual && atual.id === id && atual.final) continue;   // finalizado aqui, aguardando envio
          const b = await baixar(tipo, id); if (!b) continue;
          b.st._nuvem = true;
          if (atual && atual.id === id) { atual = b.st; ls.set(k.atual, atual); }
          else { lista = lista.filter((x) => x.id !== id); lista.push(b.st); ls.set(k.lista, lista); }
          conh[id] = { alt: ra, fotos: b.fotos }; n.baixados++;
        }
      }
      ls.set(k.conhecidos, conh);
      avisar({ tipo, fase: "ok" });
      return { ok: true, ...n };
    })().catch((e) => { console.warn("rascunhos na nuvem:", e); avisar({ tipo, fase: "erro" }); return { ok: false, erro: e }; })
      .finally(() => { rodando[tipo] = null; });
    return rodando[tipo];
  }
  // dentro da LV / do avulso: envia alguns segundos depois da última alteração
  function agendar(tipo, ms) {
    clearTimeout(timers[tipo]);
    timers[tipo] = setTimeout(() => sincronizar(tipo, false), ms == null ? 4000 : ms);
  }
  // apaga um rascunho do servidor na hora (excluído pelo usuário)
  async function excluir(tipo, id) {
    if (!CFG || !CFG.sb || !navigator.onLine) return;
    const k = chaves(tipo); const conh = ls.get(k.conhecidos) || {};
    try { await apagarRemoto(id, null); delete conh[id]; ls.set(k.conhecidos, conh); } catch (e) { console.warn(e); }
  }
  function iniciar(cfg) {
    CFG = cfg;
    if (!CFG || !CFG.sb || !CFG.uid) return;
    addEventListener("online", () => { agendar("LV", 1000); agendar("IA", 1500); });
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") { sincronizar("LV", false); sincronizar("IA", false); } });
  }
  function situacao(tipo, st) {
    if (!CFG || !CFG.uid || !st) return null;
    const c = (ls.get(chaves(tipo).conhecidos) || {})[st.id];
    const la = st.alterado ? new Date(st.alterado).toISOString() : "";
    return c && la <= (c.alt || "") ? { ok: true, em: c.alt } : { ok: false };
  }
  /* ---------- Rev. 10 · registro de erros (item 20 da revisão de segurança) ----------
     O usuário vê uma mensagem simples; o detalhe técnico vai para a tabela app_erros
     (só o admin lê) e entra no resumo semanal por e-mail. No máximo 15 registros por página aberta. */
  const fila = [], vistos = new Set(); let enviados = 0;
  const pagina = () => (location.pathname.split("/").pop() || "index.html") + (location.hash || "").split("?")[0];
  const versao = () => (document.querySelector(".rev")?.textContent || "").trim() + (CFG?.teste ? " · teste" : "");
  function registrarErro(msg, detalhe) {
    const m = String(msg || "").slice(0, 1000); if (!m) return;
    const k = pagina() + "|" + m; if (vistos.has(k) || enviados >= 15) return; vistos.add(k); enviados++;
    fila.push({ pagina: pagina(), mensagem: m, detalhe: String(detalhe || "").slice(0, 4000) || null, versao: versao() });
    descarregar();
  }
  async function descarregar() {
    if (!CFG?.sb || !CFG.uid || !navigator.onLine) return;
    while (fila.length) { const r = fila.shift(); try { await CFG.sb.from("app_erros").insert({ ...r, usuario_id: CFG.uid }); } catch { /* sem rede: perde o registro, não trava o app */ } }
  }
  addEventListener("error", (ev) => { if (ev.message) registrarErro(ev.message, `${ev.filename || ""}:${ev.lineno || ""}:${ev.colno || ""}\n${ev.error?.stack || ""}`); });
  addEventListener("unhandledrejection", (ev) => { const r = ev.reason; registrarErro(r?.message || r, r?.stack || ""); });
  addEventListener("online", descarregar);
  // texto simples para o usuário + registro do detalhe técnico
  function amigavel(er) {
    const raw = String(er?.message || er?.error_description || er || "").trim();
    let t;
    if (/failed to fetch|networkerror|load failed|network request failed|err_internet|offline/i.test(raw)) t = "Sem conexão com a internet. Tente de novo quando o sinal voltar.";
    else if (/jwt|expired|not authenticated|invalid refresh|session/i.test(raw)) t = "Sua sessão expirou. Saia e entre de novo.";
    else if (/permission denied|row-level security|violates row|42501|not allowed|forbidden/i.test(raw)) t = "Você não tem permissão para esta ação.";
    else if (/duplicate|unique/i.test(raw)) t = "Este item já existe.";
    else if (/check constraint|violates check|_val_/i.test(raw)) t = "Algum campo passou do tamanho permitido ou tem um valor inválido. Revise e tente de novo.";
    else if (/timeout|timed out|504|gateway/i.test(raw)) t = "O servidor demorou para responder. Tente de novo.";
    else if (/quota|exceeded the quota|storage full/i.test(raw)) t = "O armazenamento do aparelho está cheio. Libere espaço e tente de novo.";
    else if (/[áàâãéêíóôõúç]/i.test(raw) && raw.length < 300 && !/[{}<>]|\bat\s/.test(raw)) return raw.replace(/^[A-Z_]+:\s*/, "");   // mensagens do próprio app, já em português
    else t = "Algo deu errado. O detalhe foi registrado para correção.";
    if (!/^Sem conexão|^Este item já existe/.test(t)) registrarErro(raw || t, [er?.code, er?.details, er?.hint, er?.stack].filter(Boolean).join("\n"));
    return t;
  }
  /* Rev. 10 · login com bloqueio após 3 senhas erradas; só libera depois de redefinir a senha ("Esqueci minha senha") */
  const MSG_BLOQ = "Acesso bloqueado após 3 tentativas erradas. Toque em “Esqueci minha senha” para criar uma nova senha.";
  async function entrarComSenha(sb, email, senha) {
    email = String(email || "").trim();
    try { const { data: b } = await sb.rpc("login_situacao", { p_email: email }); if (b === true) return { error: true, msg: MSG_BLOQ }; } catch { /* sem a checagem, segue para o login normal */ }
    const { data, error } = await sb.auth.signInWithPassword({ email, password: senha });
    if (!error) { try { await sb.rpc("login_ok"); } catch {} return { data }; }
    if (/bloquead/i.test(error.message || "")) return { error, msg: MSG_BLOQ };
    if (/invalid login|invalid credentials/i.test(error.message || "")) {
      let r = null; try { ({ data: r } = await sb.rpc("login_falha", { p_email: email })); } catch {}
      if (r === 0) return { error, msg: MSG_BLOQ };
      return { error, msg: "E-mail ou senha incorretos." + (r ? ` Resta${r > 1 ? "m" : ""} ${r} tentativa${r > 1 ? "s" : ""} antes do bloqueio.` : "") };
    }
    return { error, msg: "Não foi possível entrar: " + amigavel(error) };
  }
  window.amigavel = amigavel;
  const iniciarBase = iniciar;
  iniciar = function (cfg) { iniciarBase(cfg); descarregar(); };

  window.Nuvem = { RASC_DIAS, iniciar, sincronizar, agendar, excluir, locais, situacao, vazio, amigavel, registrarErro, entrarComSenha };
})();
