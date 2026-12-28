/* Rev6 · Gera a LVI em Word (.docx) — usado pelo formulário da LV (lv.html) e pelo painel (index.html).
   A biblioteca "docx" é carregada só quando alguém pede o Word (e fica guardada para uso sem internet). */
(function () {
  const LOGO = "data:image/png;base64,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";
  const LIB_DOCX = "https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js";
  const carregados = {};
  function carregarScript(src) {
    if (!carregados[src]) carregados[src] = new Promise((ok, falha) => {
      const s = document.createElement("script"); s.src = src; window.comSRI?.(s, src); s.onload = ok;
      s.onerror = () => { delete carregados[src]; falha(new Error("Não foi possível carregar a biblioteca (" + src.split("/npm/")[1] + "). Verifique a internet.")); };
      document.head.appendChild(s);
    });
    return carregados[src];
  }

  // Lê uma imagem (data URL ou link) e devolve os bytes e o tamanho, para pôr no Word
  async function carregarImg(src) {
    if (!src) return null;
    try {
      const blob = await (await fetch(src)).blob();
      const bmp = await createImageBitmap(blob);
      const r = { data: new Uint8Array(await blob.arrayBuffer()), w: bmp.width, h: bmp.height };
      bmp.close?.(); return r;
    } catch { return null; }
  }

  const COR = { C: ["E3F4E6", "1B6E2D"], CI: ["FFF1CC", "8A5A00"], NC: ["C62828", "FFFFFF"], NA: ["ECECEE", "6E6E73"], NI: ["E7ECFB", "3B5BDB"] };
  const ROT = { C: "Conforme", CI: "Correção imediata", NC: "Não conforme", NA: "Não aplicável", NI: "Não inspecionado" };

  async function gerar(d) {
    await carregarScript(LIB_DOCX);
    const D = window.docx;
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, ImageRun,
            BorderStyle, ShadingType, VerticalAlign, Footer, PageNumber, TableLayoutType } = D;
    const LARG = 9906;   // largura útil da página A4 com margens de 1,76 cm (em twips)
    const tabela = (larguras, rows) => new Table({ width: { size: LARG, type: WidthType.DXA }, columnWidths: larguras, layout: TableLayoutType.FIXED, rows });
    const FONTE = "Arial";
    const t = (texto, o = {}) => new TextRun({ text: String(texto ?? ""), font: FONTE, size: o.size || 19, bold: o.bold, italics: o.italics, color: o.color || "1D1D1F" });
    const p = (runs, o = {}) => new Paragraph({ children: Array.isArray(runs) ? runs : [runs], spacing: { before: o.before || 0, after: o.after ?? 60 }, alignment: o.align, keepNext: o.keepNext });
    const SEM = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const FINA = { style: BorderStyle.SINGLE, size: 4, color: "DDDDE0" };
    const bordas = (b) => ({ top: b, bottom: b, left: b, right: b });
    const cel = (filhos, o = {}) => new TableCell({
      children: Array.isArray(filhos) ? filhos : [filhos], width: o.w ? { size: o.w, type: WidthType.DXA } : undefined,
      shading: o.fill ? { type: ShadingType.CLEAR, color: "auto", fill: o.fill } : undefined, columnSpan: o.span,
      verticalAlign: o.va || VerticalAlign.TOP, borders: o.borders || bordas(FINA),
      margins: { top: 60, bottom: 60, left: 90, right: 90 } });
    const img = (im, maxW, maxH) => {
      const s = Math.min(maxW / im.w, maxH / im.h, 1);
      return new ImageRun({ data: im.data, transformation: { width: Math.round(im.w * s), height: Math.round(im.h * s) } });
    };

    const corpo = [];
    // Cabeçalho: logo + título
    const logo = await carregarImg(d.logo || LOGO);
    corpo.push(tabela([760, LARG - 760], [new TableRow({ children: [
      cel(logo ? p(new ImageRun({ data: logo.data, transformation: { width: 40, height: 37 } })) : p(t("JGP", { bold: true })), { w: 760, borders: bordas(SEM), va: VerticalAlign.CENTER }),
      cel([p(t(d.titulo || "Lista de Verificação · SST", { size: 30, bold: true }), { after: 0 }),
           p(t(d.subtitulo || `Supervisão de SST · SP-123 · Modelo ${d.modelo || ""}`, { size: 17, color: "6E6E73" }), { after: 0 })], { w: LARG - 760, borders: bordas(SEM), va: VerticalAlign.CENTER })
    ] })]));
    // Rev. 9: selo da revisão do documento ao lado do código
    corpo.push(tabela([LARG - 1100, 1100], [new TableRow({ children: [
      cel(p([t("CÓDIGO   ", { size: 14, color: "6E6E73" }), t(d.codigo, { size: 21, bold: true })], { after: 0 }), { w: LARG - 1100, fill: "F4F4F6", borders: bordas(SEM) }),
      cel(p(t(`REV. ${d.rev || 0}`, { size: 18, bold: true, color: "FFFFFF" }), { align: AlignmentType.CENTER, after: 0 }), { w: 1100, fill: "1D1D1F", borders: bordas(SEM), va: VerticalAlign.CENTER })
    ] })]));
    corpo.push(p(t(""), { after: 40 }));

    // Campos do cabeçalho em 4 colunas
    const linhasCab = [];
    for (let i = 0; i < d.campos.length; i += 4) {
      const grupo = d.campos.slice(i, i + 4); while (grupo.length < 4) grupo.push(["", ""]);
      linhasCab.push(new TableRow({ children: grupo.map(([k, v]) => cel([
        p(t(k.toUpperCase(), { size: 13, color: "8C8C91" }), { after: 0 }), p(t(v || "—", { size: 18, bold: true }), { after: 0 })
      ], { w: LARG / 4, borders: { top: SEM, left: SEM, right: SEM, bottom: FINA } })) }));
    }
    corpo.push(tabela([LARG / 4, LARG / 4, LARG / 4, LARG / 4], linhasCab));

    if (d.apontamentos) {
      // Rev. 9 · Registro avulso: resultado logo após o cabeçalho e, depois, os apontamentos
      const ca = d.contAvulso || {};
      corpo.push(p(t("Resultado da inspeção", { size: 22, bold: true }), { before: 240, after: 80, keepNext: true }));
      const cx = [[d.apontamentos.length, "Apontamentos"], [ca["Crítica"] || 0, "Crítica"], [ca["Alta"] || 0, "Alta"], [ca["Média"] || 0, "Média"], [ca["Baixa"] || 0, "Baixa"]];
      corpo.push(tabela(Array(5).fill(LARG / 5), [new TableRow({ children: cx.map(([v, r], i) => cel([
        p(t(v, { size: 28, bold: true, color: i === 0 ? "FFFFFF" : "1D1D1F" }), { align: AlignmentType.CENTER, after: 0 }),
        p(t(r, { size: 13, color: i === 0 ? "C8C8C8" : "6E6E73" }), { align: AlignmentType.CENTER, after: 0 })
      ], { w: LARG / 5, fill: i === 0 ? "1D1D1F" : undefined, va: VerticalAlign.CENTER })) })]));
      corpo.push(p(t("Inspeção sem pauta fixa: não há cálculo de % de conformidade. Apontamentos classificados por criticidade.", { size: 14, color: "8C8C91" }), { before: 60, after: 120 }));
      corpo.push(p([t("Apontamentos", { size: 22, bold: true }), t(`   (${d.apontamentos.length})`, { size: 16, color: "8C8C91" })], { before: 200, after: 80, keepNext: true }));
      if (!d.apontamentos.length) corpo.push(p(t("Nenhum apontamento registrado nesta inspeção.", { size: 17, color: "6E6E73" })));
      const lin = [];
      d.apontamentos.forEach((a, i) => {
        const obs = !!a.sugestao;
        const det = [p([t(`${obs ? "OBS" : "Registro de ação"} · Apontamento ${String(i + 1).padStart(2, "0")}`, { size: 18, bold: true, color: obs ? "C62828" : "3B5BDB" }), t(`   ${a.tema || ""}`, { size: 15, color: "6E6E73" })], { after: 40 })];
        const bloco = (rot, txt) => { if (txt) { det.push(p(t(rot, { size: 13, bold: true, color: "8C8C91" }), { after: 0 })); det.push(p(t(txt, { size: 17 }), { after: 60 })); } };
        bloco("DESCRIÇÃO", a.descricao); bloco("SUGESTÃO DE CORREÇÃO", a.sugestao);
        if (obs) det.push(p([t("Criticidade: ", { size: 16, color: "6E6E73" }), t(a.gravidade || "—", { size: 16, bold: true }), t("     Prazo: ", { size: 16, color: "6E6E73" }), t(a.prazo || "—", { size: 16, bold: true })], { after: 40 }));
        else det.push(p(t("Registro de ação em campo · sem pendência", { size: 16, color: "3B5BDB" }), { after: 40 }));
        if (a.fotos?.length) det.push(p(a.fotos.slice(0, 3).flatMap((f, k) => k ? [t("  "), img(f, 196, 147)] : [img(f, 196, 147)]), { after: 40 }));
        lin.push(new TableRow({ cantSplit: true, children: [cel(det, { w: LARG, fill: obs ? "FDF3F3" : "F1F4FF" })] }));
      });
      if (lin.length) corpo.push(tabela([LARG], lin));
    } else {
    // Rev. 9 (v3c): temas aplicados e os que ficaram fora
    if (d.temasFora) corpo.push(tabela([LARG], [new TableRow({ children: [cel(p([t("Temas aplicados: ", { size: 16, bold: true }), t(d.temasFora.aplicados + " · ", { size: 16 }), t("Não aplicados nesta inspeção: ", { size: 16, bold: true }), t(d.temasFora.fora, { size: 16 })], { after: 0 }), { w: LARG })] })]));
    // Resultado da inspeção
    corpo.push(p([t("Resultado da inspeção", { size: 22, bold: true }), t(`   ${d.total} itens`, { size: 16, color: "8C8C91" })], { before: 240, after: 80, keepNext: true }));
    const caixas = [[d.cont.C, "C · Conforme"], [d.cont.CI, "CI · Correção imediata"], [d.cont.NC, "OBS · Não conforme"], [d.cont.NA, "NA · Não aplicável"], ...(d.cont.NI ? [[d.cont.NI, "NI · Não inspecionado"]] : []), [d.conf, "Conformidade"]];
    corpo.push(tabela(Array(caixas.length).fill(Math.floor(LARG / caixas.length)), [new TableRow({ children: caixas.map(([v, r], i) => cel([
      p(t(v, { size: 28, bold: true, color: i === caixas.length - 1 ? "FFFFFF" : "1D1D1F" }), { align: AlignmentType.CENTER, after: 0 }),
      p(t(r, { size: 13, color: i === caixas.length - 1 ? "C8C8C8" : "6E6E73" }), { align: AlignmentType.CENTER, after: 0 })
    ], { w: Math.floor(LARG / caixas.length), fill: i === caixas.length - 1 ? "1D1D1F" : undefined, va: VerticalAlign.CENTER })) })]));
    corpo.push(p(t("Conformidade = (C + 0,5 × CI) ÷ (C + CI + OBS) × 100. CI vale meio ponto; itens NA não entram no cálculo.", { size: 14, color: "8C8C91" }), { before: 60, after: 120 }));

    // Rev7 · Reinspeção: verificação das OBS em aberto
    const SIT = { regularizada: ["Regularizada", "1B6E2D", "E3F4E6"], persiste: ["Persiste", "C62828", "FDE2E1"], parcial: ["Parcial", "8A5A00", "FFF1CC"] };
    const itensComPergunta = new Set(d.grupos.flatMap((g) => g.itens.map((i) => i.item)));
    const verifPorItem = (k) => (d.verificacoes || []).filter((v) => v.item && v.item === k);
    const linhaVerif = (v) => {
      const [rot, cor, fundo] = SIT[v.situacao] || ["—", "1D1D1F", "FFFFFF"];
      const det = [p([t("🔎 Verificação da OBS " + v.codigo + "   ", { size: 16, bold: true }), t(rot, { size: 16, bold: true, color: cor })], { after: 30 }),
        p(t(`Antes: ${v.status || ""}${v.prazo ? " · prazo " + v.prazo : ""} — ${v.descricao || ""}`, { size: 15, color: "6E6E73" }), { after: 30 })];
      if (v.texto) det.push(p(t(v.texto, { size: 16 }), { after: 40 }));
      if (v.fotos?.length) det.push(p(v.fotos.flatMap((f, i) => i ? [t(" "), img(f, 160, 120)] : [img(f, 160, 120)]), { after: 20 }));
      return new TableRow({ cantSplit: true, children: [cel(det, { w: LARG, span: 3, fill: fundo })] });
    };
    const vSem = (d.verificacoes || []).filter((v) => !v.item || !itensComPergunta.has(v.item));
    if (vSem.length) {
      corpo.push(p([t("Verificação das OBS de registros avulsos", { size: 22, bold: true }), t(d.base ? `   reinspeção da ${d.base}` : "", { size: 16, color: "8C8C91" })], { before: 200, after: 80, keepNext: true }));
      const lv_ = [new TableRow({ children: ["OBS", "Antes", "Agora"].map((h, i) => cel(p(t(h, { size: 14, bold: true, color: "6E6E73" }), { after: 0 }), { w: [4300, 2800, LARG - 7100][i], fill: "F4F4F6" })) })];
      for (const v of vSem) {
        const [rot, cor, fundo] = SIT[v.situacao] || ["—", "1D1D1F", "FFFFFF"];
        const agora = [p(t(rot, { size: 17, bold: true, color: cor }), { after: 20 })];
        if (v.texto) agora.push(p(t(v.texto, { size: 16 }), { after: 40 }));
        if (v.fotos?.length) agora.push(p(v.fotos.flatMap((f, i) => i ? [t(" "), img(f, 140, 105)] : [img(f, 140, 105)]), { after: 20 }));
        lv_.push(new TableRow({ cantSplit: true, children: [
          cel([p(t(v.codigo, { size: 16, bold: true }), { after: 20 }), p(t(v.descricao || "", { size: 15, color: "55555A" }), { after: 0 })], { w: 4300 }),
          cel([p(t(v.status || "", { size: 16 }), { after: 20 }), p(t(v.prazo ? `prazo ${v.prazo}` : "", { size: 15, color: "6E6E73" }), { after: 0 })], { w: 2800 }),
          cel(agora, { w: LARG - 7100, fill: fundo })
        ] }));
      }
      corpo.push(tabela([4300, 2800, LARG - 7100], lv_));
    }

    // Perguntas por tema
    let nObs = 0;
    for (const g of d.grupos) {
      const cg = { C: 0, CI: 0, NC: 0, NA: 0, NI: 0 }; g.itens.forEach((i) => { if (cg[i.resposta] != null) cg[i.resposta]++; });
      // Rev. 9: tema todo NA sai recolhido, numa faixa cinza com NA (igual ao PDF)
      if (g.itens.length && cg.NA + cg.NI === g.itens.length && !g.itens.some((i) => i.mantida != null || verifPorItem(i.item).length)) {
        const n = g.itens.length;
        corpo.push(tabela([LARG - 1100, 1100], [new TableRow({ children: [
          cel(p([t(`${g.n}. ${g.nome}`, { size: 19, bold: true, color: "6E6E73" }), t(`     ${!cg.NI ? `${n} pergunta${n > 1 ? "s" : ""} não aplicáve${n > 1 ? "is" : "l"}` : !cg.NA ? `${n} pergunta${n > 1 ? "s" : ""} não inspecionada${n > 1 ? "s" : ""}` : `${cg.NA} NA · ${cg.NI} NI`} · itens recolhidos`, { size: 14, color: "8C8C91" })], { after: 0 }), { w: LARG - 1100, fill: "F4F4F6", va: VerticalAlign.CENTER }),
          cel(p(t(!cg.NI ? "NA" : !cg.NA ? "NI" : "NA/NI", { size: 16, bold: true, color: "FFFFFF" }), { align: AlignmentType.CENTER, after: 0 }), { w: 1100, fill: cg.NI ? "3B5BDB" : "6E6E73", va: VerticalAlign.CENTER })] })]));
        corpo.push(p(t("", { size: 6 }), { after: 0 }));
        continue;
      }
      corpo.push(p([t(`${g.n}. ${g.nome}`, { size: 20, bold: true }), t(`     C ${cg.C} · CI ${cg.CI} · OBS ${cg.NC} · NA ${cg.NA}${cg.NI ? " · NI " + cg.NI : ""}`, { size: 14, color: "8C8C91" })], { before: 200, after: 60, keepNext: true }));
      const linhas = [];
      for (const it of g.itens) {
        const [fundo, letra] = COR[it.resposta] || ["FFFFFF", "1D1D1F"];
        linhas.push(new TableRow({ cantSplit: true, children: [
          cel(p(t(it.item, { size: 16, color: "6E6E73" }), { after: 0 }), { w: 760 }),
          cel(p(t(it.pergunta, { size: 17 }), { after: 0 }), { w: LARG - 760 - 1100 }),
          cel(p(t(it.resposta === "NC" ? "OBS" : (it.resposta || "—"), { size: 16, bold: true, color: letra }), { align: AlignmentType.CENTER, after: 0 }), { w: 1100, fill: fundo, va: VerticalAlign.CENTER })
        ] }));
        if (it.resposta === "NC" && it.mantida != null) {
          linhas.push(new TableRow({ cantSplit: true, children: [cel([
            p(t(`OBS mantida ${it.mantida} · Item ${it.item}`, { size: 18, bold: true, color: "C62828" }), { after: 40 }),
            p(t("Verificada em campo nesta reinspeção: a OBS continua em aberto (verificação logo abaixo).", { size: 16, color: "6E6E73" }), { after: 0 })
          ], { w: LARG, span: 3, fill: "FDF3F3" })] }));
        } else if (it.resposta === "C" && it.conforme_desc) {
          const det = [p(t(`Item conforme · Item ${it.item}`, { size: 18, bold: true, color: "1B6E2D" }), { after: 40 }),
            p(t("O QUE ESTAVA CONFORME", { size: 13, bold: true, color: "8C8C91" }), { after: 0 }), p(t(it.conforme_desc, { size: 17 }), { after: 60 })];
          if (it.fotos?.length) det.push(p(it.fotos.slice(0, 3).flatMap((f, i) => i ? [t("  "), img(f, 196, 147)] : [img(f, 196, 147)]), { after: 40 }));
          linhas.push(new TableRow({ cantSplit: true, children: [cel(det, { w: LARG, span: 3, fill: "F2FAF4" })] }));
        } else if (it.resposta === "NC" || it.resposta === "CI") {
          const det = [];
          det.push(p(t(it.resposta === "NC" ? `OBS ${String(++nObs).padStart(2, "0")} · Item ${it.item}` : `Correção imediata · Item ${it.item}`, { size: 18, bold: true, color: it.resposta === "NC" ? "C62828" : "8A5A00" }), { after: 40 }));
          const bloco = (rot, txt) => { if (txt) { det.push(p(t(rot, { size: 13, bold: true, color: "8C8C91" }), { after: 0 })); det.push(p(t(txt, { size: 17 }), { after: 60 })); } };
          bloco(it.resposta === "NC" ? "DESCRIÇÃO" : "DESCRIÇÃO DO DESVIO", it.descricao);
          bloco(it.resposta === "NC" ? "SUGESTÃO DE CORREÇÃO" : "AÇÕES CORRETIVAS ADOTADAS", it.resposta === "NC" ? it.sugestao : it.acoes);
          if (it.resposta === "NC" && (it.gravidade || it.prazo)) det.push(p([t("Gravidade: ", { size: 16, color: "6E6E73" }), t(it.gravidade || "—", { size: 16, bold: true }), t("     Prazo: ", { size: 16, color: "6E6E73" }), t(it.prazo || "—", { size: 16, bold: true })], { after: 60 }));
          const _c = (it.fotos_correcao || []).filter(Boolean).slice(0, 2), _d = (it.fotos || []).filter(Boolean).slice(0, Math.min(2, 3 - _c.length));
          const fotos = [..._d.map((f) => [f, "Desvio"]), ..._c.map((f) => [f, "Correção"])];
          if (fotos.length) det.push(p(fotos.flatMap(([f], i) => i ? [t("  "), img(f, 196, 147)] : [img(f, 196, 147)]), { after: 40 }));
          linhas.push(new TableRow({ cantSplit: true, children: [cel(det, { w: LARG, span: 3, fill: it.resposta === "NC" ? "FDF3F3" : "FFFBEF" })] }));
        }
        for (const v of verifPorItem(it.item)) linhas.push(linhaVerif(v));
      }
      corpo.push(tabela([760, LARG - 760 - 1100, 1100], linhas));
    }
    }

    if (d.obs) {
      corpo.push(p(t("Observações gerais", { size: 20, bold: true }), { before: 240, after: 60, keepNext: true }));
      String(d.obs).split(/\n/).forEach((l) => corpo.push(p(t(l, { size: 18 }))));
    }

    const doc = new Document({
      creator: "Supervisão de SST · JGP", title: d.codigo,
      styles: { default: { document: { run: { font: FONTE, size: 19 } } } },
      sections: [{
        properties: { page: { margin: { top: 1000, bottom: 1000, left: 1000, right: 1000 } } },
        footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [
          t(`${d.codigo} · Rev. ${d.rev || 0} · gerado em ${d.geradoEm || new Date().toLocaleString("pt-BR")} · página `, { size: 14, color: "8C8C91" }),
          new TextRun({ children: [PageNumber.CURRENT], font: FONTE, size: 14, color: "8C8C91" })
        ] })] }) },
        children: corpo
      }]
    });
    return Packer.toBlob(doc);
  }

  // Monta os dados do Word a partir da LVI gravada no banco (usado no painel).
  // baixarFoto(path) deve devolver uma URL (blob: ou assinada) da foto no Storage.
  async function dadosDoBanco(lv, baixarFoto) {
    const br = (iso) => { if (!iso) return ""; const [y, m, dd] = String(iso).slice(0, 10).split("-"); return `${dd}/${m}/${y}`; };
    const UTEIS = lv.prazo_regra === "uteis";   // Rev. 9 (v3c): prazo em dias úteis
    const naoUtil = (dt) => { const w = dt.getUTCDay(); if (w === 0 || w === 6) return true; const md = String(dt.getUTCMonth() + 1).padStart(2, "0") + "-" + String(dt.getUTCDate()).padStart(2, "0");
      if (["01-01","04-21","05-01","09-07","10-12","11-02","11-15","11-20","12-25"].includes(md)) return true;
      const a = dt.getUTCFullYear(), b = Math.floor(a/100), c = a%100, d = Math.floor(b/4), e = b%4, f = Math.floor((b+8)/25), g = Math.floor((b-f+1)/3), A = a%19, h = (19*A+b-d-g+15)%30, i = Math.floor(c/4), k = c%4, l = (32+2*e+2*i-h-k)%7, m = Math.floor((A+11*h+22*l)/451);
      const p = Date.UTC(a, Math.floor((h+l-7*m+114)/31) - 1, ((h+l-7*m+114)%31) + 1); return [-48, -47, -2, 60].includes(Math.round((dt.getTime() - p) / 864e5)); };
    const soma = (iso, dias) => { const x = new Date(iso + "T00:00:00Z"); dias = Number(dias); if (!UTEIS) { x.setUTCDate(x.getUTCDate() + dias); return x.toISOString().slice(0, 10); }
      let n = 0; while (n < dias) { x.setUTCDate(x.getUTCDate() + 1); if (!naoUtil(x)) n++; } return x.toISOString().slice(0, 10); };
    const rotD = (n) => `${n} dia${Number(n) === 1 ? "" : "s"}${UTEIS ? (Number(n) === 1 ? " útil" : " úteis") : ""}`;
    const imgs = async (lista) => { const o = []; for (const path of lista || []) { try { const im = await carregarImg(await baixarFoto(path)); if (im) o.push(im); } catch {} } return o; };
    const emis = lv.emissao || (lv.concluida_em ? new Date(lv.concluida_em).toLocaleDateString("sv-SE") : lv.data);
    const baseP = lv.emissao ? lv.emissao : lv.data;   // Rev. 9: prazo a partir da emissão (registros antigos: data da inspeção)
    const revTxt = lv.revisao ? `Rev. ${lv.revisao} · corrigida em ${br(lv.revisada_em)}` : "Rev. 0 · emissão inicial";
    const camposBase = [["Projeto", lv.projeto], ["Executora", lv.executora], ["Frente / Atividade", lv.atividade], ["Local", lv.local], ["Km", (lv.km || "—") + (lv.sentido ? " · sentido " + lv.sentido : "")],
               ["Data da inspeção", br(lv.data)], ["Hora", (lv.hora || "").slice(0, 5) || "—"], ["Inspetor", lv.inspetor], ["Encarregado", lv.encarregado || "—"],
               ["Coordenada", lv.lat != null ? `${Number(lv.lat).toFixed(6)}, ${Number(lv.lon).toFixed(6)}` : "—"], ["Emissão inicial", br(emis)], ["Revisão do documento", revTxt]];
    if (lv.tipo === "IA") {
      const cont = { "Crítica": 0, "Alta": 0, "Média": 0, "Baixa": 0 };
      const aps = [];
      for (const r of (lv.respostas || []).slice().sort((x, y) => (x.numero || 0) - (y.numero || 0))) {
        if (r.sugestao && cont[r.gravidade] != null) cont[r.gravidade]++;
        aps.push({ tema: r.tema, descricao: r.descricao, sugestao: r.sugestao, gravidade: r.gravidade,
          prazo: r.sugestao && r.prazo_dias != null ? (Number(r.prazo_dias) === 0 ? `mesmo dia · ${br(baseP)}` : `${rotD(r.prazo_dias)} · até ${br(r.prazo_limite || soma(baseP, r.prazo_dias))}`) : "",
          fotos: await imgs(r.fotos) });
      }
      return { codigo: lv.codigo, rev: lv.revisao || 0, titulo: "Registro avulso · SST", subtitulo: "Supervisão de SST · SP-123 · Inspeção sem pauta fixa",
        campos: camposBase, apontamentos: aps, contAvulso: cont, obs: lv.obs, verificacoes: [], grupos: [] };
    }
    const mapa = new Map();
    for (const r of lv.respostas || []) {
      const n = r.grupo_num || Number(String(r.item).split(".")[0]);
      if (!mapa.has(n)) mapa.set(n, { n, nome: r.grupo, itens: [] });
      mapa.get(n).itens.push({ item: r.item, pergunta: r.pergunta, resposta: r.resposta, descricao: r.descricao, sugestao: r.sugestao, acoes: r.acoes, gravidade: r.gravidade,
        prazo: r.resposta === "NC" && r.prazo_dias != null ? `${br(soma(baseP, r.prazo_dias))} (${rotD(r.prazo_dias)})` : "",
        fotos: (r.resposta === "NC" || r.resposta === "CI" || (r.resposta === "C" && r.descricao)) ? await imgs(r.fotos) : [], fotos_correcao: r.resposta === "CI" ? await imgs(r.fotos_correcao) : [],
        conforme_desc: r.resposta === "C" && /^outros/i.test(String(r.pergunta || "").trim()) ? r.descricao : null,
        mantida: r.obs_mantida ? [].concat(r.obs_mantida).join(", ") : null });
    }
    const pct = lv.conformidade == null ? "—" : String(Number(lv.conformidade).toFixed(1)).replace(".", ",") + "%";
    return { codigo: lv.codigo, modelo: lv.modelo, rev: lv.revisao || 0,
      campos: camposBase,
      cont: { C: lv.qtd_c || 0, CI: lv.qtd_ci || 0, NC: lv.qtd_nc || 0, NA: lv.qtd_na || 0 }, conf: pct,
      total: (lv.respostas || []).length, grupos: [...mapa.values()].sort((a, b) => a.n - b.n), obs: lv.obs,
      base: lv.base_lv_id ? "LVI anterior do local" : null,
      verificacoes: await Promise.all((lv.verificacoes || []).map(async (v) => ({ item: v.item, codigo: v.codigo, descricao: v.descricao, status: v.status,
        prazo: br(v.prazo_anterior), situacao: v.situacao, texto: v.texto, fotos: await imgs(v.anexos) }))) };
  }

  window.LVWord = { gerar, carregarImg, carregarScript, dadosDoBanco, LIB_DOCX };
})();
