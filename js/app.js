/* =========================================================
   R.Black — landing + agendamento
   ========================================================= */
(function () {
  "use strict";

  const D = window.RBLACK;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = () => window.matchMedia("(max-width: 980px)").matches;

  const ic = (id, cls = "ic") => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reais = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
  const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, "0") : ""}` : `${m} min`);
  const servico = (id) => D.servicos.find((s) => s.id === id);
  const prof = (id) => D.profissionais.find((p) => p.id === id);
  const unidade = (id) => D.unidades.find((u) => u.id === id);
  const avatar = (p) => p.foto ? `<img src="${p.foto}" alt="">` : `<span class="inicial" aria-hidden="true">${esc(p.nome[0])}</span>`;

  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const deIso = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const hoje = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

  /* ---------- armazenamento ---------- */
  const guardar = {
    ler(k, pad) { try { return JSON.parse(localStorage.getItem("rblack." + k)) ?? pad; } catch { return pad; } },
    gravar(k, v) { try { localStorage.setItem("rblack." + k, JSON.stringify(v)); } catch { /* modo privado */ } },
  };

  /* =========================================================
     LANDING
     ========================================================= */
  function montarDestaques() {
    const vistos = guardar.ler("vistos", []);
    $(".destaques").innerHTML = D.destaques.map((d) => `
      <button class="destaque ${vistos.includes(d.id) ? "visto" : ""}" role="listitem" data-destaque="${d.id}" aria-label="Abrir destaque ${esc(d.nome)}">
        <span class="destaque-anel"><img src="${d.capa}" alt=""></span>
        <span class="destaque-nome">${esc(d.nome)}</span>
      </button>`).join("");
  }

  function montarServicos() {
    $("#trilho-servicos").innerHTML = D.servicos.map((s) => `
      <li class="servico-quadro">
        <button data-agendar="${s.id}" aria-label="Agendar ${esc(s.nome)}, ${s.aPartir ? "a partir de " : ""}${reais(s.preco)}">
          <img src="${s.foto}" alt="" loading="lazy">
          <span class="sq-seg"><span></span><span></span><span></span></span>
          <span class="sq-info">
            <span class="sq-nome">${esc(s.nome)}</span>
            <span class="sq-desc">${esc(s.desc)}</span>
            <span class="sq-pe">
              <span class="sq-preco">${s.aPartir ? "a partir de " : ""}${reais(s.preco)}<small>${dur(s.duracao)}</small></span>
              <span class="sq-ir">Agendar ${ic("i-arrow")}</span>
            </span>
          </span>
        </button>
      </li>`).join("");
  }

  function montarUnidades() {
    $("#lista-unidades").innerHTML = D.unidades.map((u, k) => `
      <article class="unidade">
        <img src="${u.foto}" alt="Salão da unidade ${esc(u.nome)}" loading="lazy">
        <span class="sq-seg" aria-hidden="true">${D.unidades.map((_, j) => `<span class="${j <= k ? "on" : ""}"></span>`).join("")}</span>
        <div class="unidade-info">
          <h3 class="unidade-nome">${esc(u.nome)}</h3>
          <div class="unidade-dados">
            <span>${ic("i-pin")} ${esc(u.cidade)}<br>${esc(u.endereco)}</span>
            <span>${ic("i-clock")} ${esc(u.horario)}</span>
          </div>
          <div class="unidade-acoes">
            <button class="botao botao-claro" data-agendar data-unidade="${u.id}">Agendar nesta unidade</button>
            <a class="botao botao-linha" href="${u.mapa}" target="_blank" rel="noopener">${ic("i-map")} Ver no mapa</a>
          </div>
        </div>
      </article>`).join("");
  }

  function montarEquipe() {
    $("#lista-equipe").innerHTML = D.profissionais.map((p) => `
      <li>
        <button class="eq-linha" data-agendar data-prof="${p.id}" aria-label="Agendar com ${esc(p.nome)}">
          <span class="eq-avatar">${avatar(p)}</span>
          <span><span class="eq-nome">${esc(p.nome)}</span><span class="eq-funcao">${esc(p.funcao)}</span></span>
          <span class="botao botao-linha eq-cta">Agendar ${ic("i-arrow")}</span>
        </button>
      </li>`).join("");
  }

  // setas do trilho de serviços
  $$("[data-rolar]").forEach((b) => b.addEventListener("click", () => {
    const t = $("#trilho-servicos");
    t.scrollBy({ left: Number(b.dataset.rolar) * t.clientWidth * 0.8, behavior: reduz ? "auto" : "smooth" });
  }));

  // mini story da seção kids
  function miniStory(el) {
    const imgs = $$("img", el), segs = $$(".mini-segmentos span", el), pausa = $(".mini-pausa", el);
    let i = 0, t0 = performance.now(), p = 0, parado = reduz; const T = 4800;
    const mostrar = (n, t) => { imgs[i].classList.remove("ativo"); i = n % imgs.length; imgs[i].classList.add("ativo"); t0 = t; p = 0; };
    function passo(t) {
      if (parado) t0 = t - p * T; else p = Math.min(1, (t - t0) / T);
      segs.forEach((s, k) => s.style.setProperty("--p", k < i ? 1 : k === i ? (reduz ? 1 : p) : 0));
      if (p >= 1) mostrar(i + 1, t);
      requestAnimationFrame(passo);
    }
    $(".mini-prox", el).addEventListener("click", () => mostrar(i + 1, performance.now()));
    if (reduz) pausa.hidden = true;
    pausa.addEventListener("click", () => {
      parado = !parado;
      pausa.innerHTML = ic(parado ? "i-play" : "i-pause");
      pausa.setAttribute("aria-label", parado ? "Continuar fotos" : "Pausar fotos");
    });
    requestAnimationFrame(passo);
  }

  /* =========================================================
     VISUALIZADOR DE DESTAQUES (assinatura)
     ========================================================= */
  const story = {
    el: $("#story"), d: null, i: 0, t0: 0, p: 0, pausado: false, raf: 0, T: 5200, volta: null,
    abrir(id, origem) {
      this.d = D.destaques.find((x) => x.id === id); if (!this.d) return;
      this.volta = origem || null;
      this.i = 0; this.el.hidden = false; document.body.style.overflow = "hidden";
      $("#story-avatar").src = this.d.capa; $("#story-nome").textContent = this.d.nome;
      $("#story-segmentos").innerHTML = this.d.quadros.map(() => "<span></span>").join("");
      $("#story-cta").textContent = this.d.servico ? `Agendar ${servico(this.d.servico).nome.toLowerCase()}` : "Ver unidades";
      this.mostrar(); this.pausado = false; this.iconePausa();
      $("#story-fechar").focus();
      const vistos = guardar.ler("vistos", []);
      if (!vistos.includes(id)) { vistos.push(id); guardar.gravar("vistos", vistos); }
      $(`[data-destaque="${id}"]`)?.classList.add("visto");
      cancelAnimationFrame(this.raf); this.t0 = performance.now(); this.raf = requestAnimationFrame((t) => this.tique(t));
    },
    mostrar() {
      const q = this.d.quadros[this.i];
      const f = $("#story-foto"); f.src = q.foto; f.alt = q.titulo;
      $("#story-titulo").textContent = q.titulo; $("#story-texto").textContent = q.texto;
      $$("#story-segmentos span").forEach((s, k) => s.style.setProperty("--p", k < this.i ? 1 : 0));
      this.p = 0; this.t0 = performance.now();
    },
    tique(t) {
      if (this.el.hidden) return;
      if (!this.pausado && !reduz) {
        this.p = Math.min(1, (t - this.t0) / this.T);
        $$("#story-segmentos span")[this.i]?.style.setProperty("--p", this.p);
        if (this.p >= 1) { if (this.i < this.d.quadros.length - 1) { this.i++; this.mostrar(); } else { this.fechar(); return; } }
      } else { this.t0 = t - this.p * this.T; }
      this.raf = requestAnimationFrame((x) => this.tique(x));
    },
    prox() { if (this.i < this.d.quadros.length - 1) { this.i++; this.mostrar(); } else this.fechar(); },
    ant() { if (this.i > 0) this.i--; this.mostrar(); },
    alternar() { this.pausado = !this.pausado; this.iconePausa(); },
    iconePausa() {
      const b = $("#story-pausa");
      b.innerHTML = ic(this.pausado ? "i-play" : "i-pause");
      b.setAttribute("aria-label", this.pausado ? "Continuar" : "Pausar");
    },
    fechar() {
      this.el.hidden = true; cancelAnimationFrame(this.raf); document.body.style.overflow = "";
      this.volta?.focus();
    },
  };
  $("#story-prox").addEventListener("click", () => story.prox());
  $("#story-ant").addEventListener("click", () => story.ant());
  $("#story-fechar").addEventListener("click", () => story.fechar());
  $("#story-pausa").addEventListener("click", () => story.alternar());
  $("#story-cta").addEventListener("click", () => {
    const d = story.d; story.fechar();
    if (d.servico) abrirAgendamento({ servico: d.servico });
    else document.getElementById("unidades").scrollIntoView({ behavior: reduz ? "auto" : "smooth" });
  });
  story.el.addEventListener("click", (e) => { if (e.target === story.el) story.fechar(); });
  document.addEventListener("keydown", (e) => {
    if (!story.el.hidden) {
      if (e.key === "Escape") story.fechar();
      if (e.key === "ArrowRight") story.prox();
      if (e.key === "ArrowLeft") story.ant();
      if (e.key === " ") { e.preventDefault(); story.alternar(); }
      if (e.key === "Tab") { // mantém o foco dentro do destaque
        const f = $$("button", story.el).filter((b) => b.offsetParent);
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
        else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    } else if (e.key === "Escape" && document.body.classList.contains("app-aberto")) fecharAppMobile();
  });

  /* =========================================================
     APP DE AGENDAMENTO
     ========================================================= */
  const app = $("#app");
  const E = {
    tela: "inicio", pilha: [],
    unidade: guardar.ler("unidade", "pombos"),
    servico: null, prof: "qualquer", semana: 0, data: null, hora: null,
    aba: "agendar", filtro: "cabelo", busca: "",
    formato: "oval", estilo: 0,
    nome: guardar.ler("nome", ""), fone: guardar.ler("fone", ""), erros: {},
    ultimo: null,
  };
  const ETAPAS = ["Serviço", "Horário", "Seus dados", "Confirmado"];
  const etapa = { inicio: 0, servico: 1, dados: 2, confirmado: 4, scan: 0, estilo: 1, unidades: 0, equipe: 0, horarios: 0 };

  function ir(tela, opts = {}) {
    if (!opts.semPilha && tela !== E.tela) E.pilha.push(E.tela);
    E.tela = tela; render(opts.volta ? "volta" : "entra");
  }
  function voltar() { E.tela = E.pilha.pop() || "inicio"; render("volta"); }

  function segmentos() {
    let n = etapa[E.tela] ?? 0;
    if (E.tela === "servico" && E.hora) n = 2;
    const sobre = ["servico", "scan", "estilo"].includes(E.tela);
    return `<div class="app-segmentos ${sobre ? "sobre-foto" : ""}" role="img" aria-label="Etapa ${Math.min(n + 1, 4)} de 4: ${ETAPAS[Math.min(n, 3)]}">
      ${ETAPAS.map((_, i) => `<span class="${i < n ? "feito" : ""}"></span>`).join("")}</div>`;
  }

  const fechar = () => `<button class="app-voltar-claro app-fechar" data-a="fechar-app" aria-label="Fechar agendamento">${ic("i-x")}</button>`;

  function navApp() {
    const it = (t, i, n) => `<button data-a="tela" data-v="${t}" ${E.tela === t ? 'aria-current="page"' : ""}>${ic(i)}<span>${n}</span></button>`;
    return `<nav class="app-nav" aria-label="Menu do app">
      ${it("inicio", "i-home", "Início")}${it("horarios", "i-cal", "Horários")}
      <button class="app-nav-centro" data-a="tela" data-v="scan" aria-label="Prévia de estilo">${ic("i-scan")}</button>
      ${it("unidades", "i-pin", "Unidades")}${it("equipe", "i-users", "Equipe")}
    </nav>`;
  }

  /* ---------- telas ---------- */
  const T = {};

  T.inicio = () => {
    const u = unidade(E.unidade);
    const ag = proximos()[0];
    const filtrados = D.servicos.filter((s) => {
      if (E.busca) return (s.nome + " " + s.desc).toLowerCase().includes(E.busca.toLowerCase());
      return s.grupo === E.filtro;
    });
    const abas = [["cabelo", "Populares"], ["kids", "Kids"], ["tratamentos", "Prótese e tratamentos"]];
    return `<div class="app-pad">
      <div class="app-ola">
        <span class="app-avatar">${ic("rb", "")}</span>
        <div>
          <strong>Olá${E.nome ? ", " + esc(E.nome.split(" ")[0]) : ""}!</strong>
          <button class="app-unidade" data-a="trocar-unidade" aria-label="Unidade ${esc(u.nome)}, trocar">${ic("i-pin")} R.Black ${esc(u.nome)} ${ic("i-down")}</button>
        </div>
        <button class="app-icone" data-a="tela" data-v="horarios" aria-label="Meus horários" ${proximos().length ? `data-n="${proximos().length}"` : ""}>${ic("i-cal")}</button>
        ${fechar()}
      </div>
      <label class="app-busca">
        <span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Buscar serviços</span>
        <input type="search" placeholder="Buscar serviço" value="${esc(E.busca)}" data-campo="busca" autocomplete="off">
        <span class="app-busca-btn">${ic("i-search")}</span>
      </label>
      <button class="app-banner" data-a="tela" data-v="scan">
        <span class="app-banner-ic">${ic("i-scan")}</span>
        <span><strong>Prévia de estilo</strong><span>Veja cortes que combinam com o formato do seu rosto.</span></span>
        <em>Testar</em>
      </button>
      ${E.busca ? `<div class="app-sec-cabeca app-sec"><h3>Resultados</h3><span class="app-mutado">${filtrados.length}</span></div>` :
        `<div class="app-abas" role="tablist">${abas.map(([v, n]) => `<button role="tab" aria-selected="${E.filtro === v}" data-a="filtro" data-v="${v}">${n}</button>`).join("")}</div>`}
      ${filtrados.length ? `<div class="app-cards">${filtrados.map((s) => `
        <button class="app-card" data-a="servico" data-v="${s.id}">
          <img src="${s.foto}" alt="">
          <div><strong>${esc(s.nome)}</strong><p>${esc(s.desc)}</p></div>
          <div class="app-card-pe"><b>${s.aPartir ? "a partir de " : ""}${reais(s.preco)}</b><span class="app-chip">Agendar</span></div>
        </button>`).join("")}</div>` : `<p class="app-vazio" style="margin-top:14px">Nenhum serviço com “${esc(E.busca)}”. Tente “corte”, “barba” ou “prótese”.</p>`}
      <div class="app-sec">
        <div class="app-sec-cabeca"><h3>Próximo horário</h3>${ag ? `<button class="app-link" data-a="tela" data-v="horarios">Ver todos</button>` : ""}</div>
        ${ag ? cartaoAgendamento(ag) : `<p class="app-vazio">Nenhum horário marcado ainda. Escolha um serviço acima.</p>`}
      </div>
    </div>`;
  };

  function cartaoAgendamento(a) {
    const s = servico(a.servico), d = deIso(a.data);
    return `<div class="app-proximo">
      <img src="${s.foto}" alt="">
      <div><strong>${esc(s.nome)}</strong><span class="app-mutado">${a.prof ? "Com " + esc(prof(a.prof)?.nome || "") : "Qualquer profissional"} · ${esc(unidade(a.unidade).nome)}</span></div>
      <div class="app-proximo-data">${d.getDate()} ${MESES[d.getMonth()].slice(0, 3)}<b>${a.hora}</b></div>
    </div>`;
  }

  T.servico = () => {
    const s = servico(E.servico);
    const abas = [["sobre", "Sobre"], ["agendar", "Agendar"], ["portfolio", "Portfólio"]];
    let corpo = "";
    if (E.aba === "sobre") {
      corpo = `<div class="app-sobre app-sec">
        <p>${esc(s.desc)}</p>
        <div class="app-sobre-item">${ic("i-clock")} Duração <b>${dur(s.duracao)}</b></div>
        <div class="app-sobre-item">${ic("i-scissors")} Valor <b>${s.aPartir ? "a partir de " : ""}${reais(s.preco)}</b></div>
        <div class="app-sobre-item">${ic("i-pin")} Unidade <b>${esc(unidade(E.unidade).nome)}</b></div>
      </div>`;
    } else if (E.aba === "portfolio") {
      const fotos = [s.foto, ...D.servicos.filter((x) => x.grupo === s.grupo && x.id !== s.id).map((x) => x.foto), "assets/fotos/salao-hexagono.jpg"].slice(0, 4);
      corpo = `<div class="app-port app-sec">${fotos.map((f) => `<img src="${f}" alt="">`).join("")}</div>`;
    } else {
      corpo = agenda();
    }
    return `<div class="app-hero">
        <img src="${s.foto}" alt="">
        <div class="app-hero-topo">
          <button class="app-voltar" data-a="voltar" aria-label="Voltar">${ic("i-left")}</button>
          <strong>${esc(s.nome)}</strong>
        </div>
      </div>
      <div class="app-folha">
        <div class="app-abas" role="tablist">${abas.map(([v, n]) => `<button role="tab" aria-selected="${E.aba === v}" data-a="aba" data-v="${v}">${n}</button>`).join("")}</div>
        ${corpo}
      </div>
      ${E.aba === "agendar" ? `<div class="app-rodape"><button class="botao botao-escuro" data-a="continuar" ${E.hora ? "" : "disabled"}>${E.hora ? `Continuar · ${diaCurto(E.data)} às ${E.hora}` : "Escolha um horário"}</button></div>` : ""}`;
  };

  function diaCurto(isoStr) { const d = deIso(isoStr); return `${DIAS[d.getDay()].toLowerCase()}, ${d.getDate()}/${String(d.getMonth() + 1).padStart(2, "0")}`; }

  function diasDaSemana() {
    const base = hoje(); base.setDate(base.getDate() + E.semana * 7);
    return Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(base.getDate() + i); return d; });
  }
  const fechado = (d) => d.getDay() === 0; // domingo
  function ocupado(dataIso, hora, profId) {
    let h = 0; const k = dataIso + hora + profId + E.unidade;
    for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
    const meus = guardar.ler("agendamentos", []).some((a) => a.data === dataIso && a.hora === hora && a.unidade === E.unidade && (profId === "qualquer" || a.prof === profId));
    return meus || h % 4 === 0;
  }
  function passou(dataIso, hora) {
    if (dataIso !== iso(hoje())) return false;
    const [hh, mm] = hora.split(":").map(Number); const n = new Date();
    return hh * 60 + mm <= n.getHours() * 60 + n.getMinutes() + 30;
  }

  function agenda() {
    const dias = diasDaSemana();
    if (!E.data || !dias.some((d) => iso(d) === E.data)) {
      const primeiro = dias.find((d) => !fechado(d) && D.horarios.some((h) => !passou(iso(d), h)));
      E.data = primeiro ? iso(primeiro) : null; E.hora = null;
    }
    const profs = D.profissionais.filter((p) => p.unidades.includes(E.unidade));
    const ref = dias[0];
    const mes = MESES[ref.getMonth()];
    return `
      <div class="app-sec">
        <div class="app-sec-cabeca"><h3>Profissional</h3><span class="app-mutado">${esc(unidade(E.unidade).nome)}</span></div>
        <div class="app-profs" role="group" aria-label="Profissional">
          <button class="app-prof" data-a="prof" data-v="qualquer" aria-pressed="${E.prof === "qualquer"}"><span class="foto">${ic("i-users")}</span>Sem preferência</button>
          ${profs.map((p) => `<button class="app-prof" data-a="prof" data-v="${p.id}" aria-pressed="${E.prof === p.id}"><span class="foto">${avatar(p)}</span>${esc(p.nome)}</button>`).join("")}
        </div>
      </div>
      <div class="app-sec">
        <div class="app-mes">${ic("i-cal")} <span style="text-transform:capitalize">${mes}</span> ${ref.getFullYear()}
          <div class="app-setas">
            <button data-a="semana" data-v="-1" aria-label="Semana anterior" ${E.semana <= 0 ? "disabled" : ""}>${ic("i-left")}</button>
            <button data-a="semana" data-v="1" aria-label="Próxima semana" ${E.semana >= 5 ? "disabled" : ""}>${ic("i-right")}</button>
          </div>
        </div>
        <div class="app-dias" role="group" aria-label="Dia">
          ${dias.map((d) => { const i = iso(d); const off = fechado(d) || D.horarios.every((h) => passou(i, h));
            return `<button class="app-dia" data-a="dia" data-v="${i}" aria-pressed="${E.data === i}" ${off ? "disabled" : ""} aria-label="${DIAS[d.getDay()]} ${d.getDate()}${fechado(d) ? ", fechado" : ""}">${DIAS[d.getDay()].slice(0, 3)}<b>${d.getDate()}</b></button>`; }).join("")}
        </div>
      </div>
      <div class="app-sec">
        <div class="app-sec-cabeca"><h3>${ic("i-clock", "ic")} Horários disponíveis</h3></div>
        ${E.data ? `<div class="app-slots" role="group" aria-label="Horário">
          ${D.horarios.map((h) => { const off = passou(E.data, h) || ocupado(E.data, h, E.prof);
            return `<button class="app-slot" data-a="hora" data-v="${h}" aria-pressed="${E.hora === h}" ${off ? 'disabled aria-label="' + h + ', indisponível"' : ""}>${h}</button>`; }).join("")}
        </div>` : `<p class="app-vazio">Sem horários nesta semana. Veja a próxima.</p>`}
      </div>`;
  }

  T.dados = () => {
    const s = servico(E.servico), u = unidade(E.unidade);
    const er = E.erros;
    return `<div class="app-pad">
      <div class="app-linha"><button class="app-voltar-claro" data-a="voltar" aria-label="Voltar">${ic("i-left")}</button>${fechar()}</div>
      <h2 class="app-titulo">Seus dados</h2>
      <p class="app-mutado">A barbearia confirma pelo WhatsApp.</p>
      <form data-form="dados" novalidate>
        <div class="app-campo">
          <label for="f-nome">Nome</label>
          <input id="f-nome" name="nome" autocomplete="name" value="${esc(E.nome)}" ${er.nome ? 'aria-invalid="true" aria-describedby="e-nome"' : ""} placeholder="Como te chamamos?">
          ${er.nome ? `<span class="app-erro" id="e-nome">${er.nome}</span>` : ""}
        </div>
        <div class="app-campo">
          <label for="f-fone">WhatsApp</label>
          <input id="f-fone" name="fone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(E.fone)}" ${er.fone ? 'aria-invalid="true" aria-describedby="e-fone"' : ""} placeholder="(81) 9 0000-0000">
          ${er.fone ? `<span class="app-erro" id="e-fone">${er.fone}</span>` : ""}
        </div>
        <div class="app-sec">
          <div class="app-sec-cabeca"><h3>Resumo</h3></div>
          <div class="app-resumo">
            <div><span>Serviço</span><b>${esc(s.nome)}</b></div>
            <div><span>Profissional</span><b>${E.prof === "qualquer" ? "Sem preferência" : esc(prof(E.prof).nome)}</b></div>
            <div><span>Quando</span><b>${diaCurto(E.data)} · ${E.hora}</b></div>
            <div><span>Unidade</span><b>${esc(u.nome)}</b></div>
            <div><span>Valor</span><b>${s.aPartir ? "a partir de " : ""}${reais(s.preco)}</b></div>
          </div>
        </div>
        <div class="app-rodape" style="margin:0 -18px -24px"><button class="botao botao-escuro" type="submit">Confirmar agendamento</button></div>
      </form>
    </div>`;
  };

  T.confirmado = () => {
    const a = E.ultimo, s = servico(a.servico), u = unidade(a.unidade), d = deIso(a.data);
    const msg = encodeURIComponent(`Olá! Agendei pelo site: ${s.nome}, ${diaCurto(a.data)} às ${a.hora}, unidade ${u.nome}. Nome: ${a.nome}.`);
    return `<div class="app-pad">
      <div class="app-linha"><span></span>${fechar()}</div>
      <div class="app-ok">
        <span class="app-ok-sel">${ic("i-check")}</span>
        <h2 class="app-titulo">Horário confirmado</h2>
        <p class="app-mutado">Te esperamos na R.Black ${esc(u.nome)}, ${esc(a.nome.split(" ")[0])}.</p>
      </div>
      <div class="app-ticket">
        <div class="app-ticket-dia">${MESES[d.getMonth()]}<b>${d.getDate()}</b>${DIAS[d.getDay()]}</div>
        <div class="app-ticket-hora">${a.hora}<small>${ic("i-clock")} ${dur(s.duracao)}</small></div>
      </div>
      <div class="app-sec">
        <div class="app-sec-cabeca"><h3>Resumo</h3></div>
        ${cartaoAgendamento(a)}
        <div class="app-resumo" style="margin-top:10px"><div><span>Valor</span><b>${s.aPartir ? "a partir de " : ""}${reais(s.preco)}</b></div></div>
      </div>
      <div class="app-sec" style="display:grid;gap:8px">
        <a class="botao botao-escuro" href="https://wa.me/${D.marca.whatsapp}?text=${msg}" target="_blank" rel="noopener">${ic("i-chat")} Avisar no WhatsApp</a>
        <button class="botao" style="border:1px solid var(--t8)" data-a="tela" data-v="inicio">Voltar ao início</button>
      </div>
    </div>`;
  };

  T.scan = () => `<div class="app-scan">
      <div class="app-scan-topo">
        <button class="app-voltar" data-a="voltar" aria-label="Voltar">${ic("i-left")}</button>
        <strong>Prévia de estilo<br><span style="font-weight:400;font-size:.8rem;color:#bbb">Posicione o rosto no quadro</span></strong>
      </div>
      <div class="app-scan-foto">
        <img src="assets/fotos/cliente.jpg" alt="Rosto de cliente sendo analisado">
        <div class="app-scan-mira"><i></i><i></i><i></i><i></i><span class="app-scan-faixa"></span></div>
      </div>
      <div class="app-scan-base">
        <span class="app-scan-anel" aria-hidden="true"></span>
        <strong role="status">Analisando o formato do rosto</strong>
        <span class="app-demo">Demonstração: nenhuma imagem sua é usada ou enviada.</span>
      </div>
    </div>`;

  T.estilo = () => {
    const e = D.estilos[E.estilo];
    const formas = [["oval", "Oval", '<ellipse cx="12" cy="12" rx="6.5" ry="9"/>'], ["quadrado", "Quadrado", '<rect x="5" y="4" width="14" height="16" rx="3"/>'], ["redondo", "Redondo", '<circle cx="12" cy="12" r="8"/>']];
    return `<div class="app-estilo-foto">
        <img src="${e.foto}" alt="${esc(e.nome)}">
        <div class="app-hero-topo"><button class="app-voltar" data-a="tela" data-v="inicio" aria-label="Voltar ao início">${ic("i-left")}</button><strong>Sugestão de estilo</strong></div>
      </div>
      <div class="app-folha">
        <div class="app-sec" style="margin-top:12px">
          <div class="app-sec-cabeca"><h3>Formato do rosto</h3><span class="app-demo">prévia demonstrativa</span></div>
          <div class="app-formatos" role="group" aria-label="Formato do rosto">
            ${formas.map(([v, n, p]) => `<button class="app-formato" data-a="formato" data-v="${v}" aria-pressed="${E.formato === v}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">${p}</svg>${n}</button>`).join("")}
          </div>
        </div>
        <div class="app-sec">
          <div class="app-sec-cabeca"><h3>Recomendados para você</h3></div>
          <div class="app-estilos" role="group" aria-label="Estilos recomendados">
            ${D.estilos.map((x, i) => `<button class="app-estilo" data-a="estilo" data-v="${i}" aria-pressed="${E.estilo === i}"><img src="${x.foto}" alt="">${esc(x.nome)}</button>`).join("")}
          </div>
        </div>
      </div>
      <div class="app-rodape"><button class="botao botao-escuro" data-a="agendar-estilo">Agendar ${esc(e.nome.toLowerCase())}</button></div>`;
  };

  T.unidades = () => `<div class="app-pad">
      <div class="app-linha"><h2 class="app-titulo">Unidades</h2>${fechar()}</div>
      <div class="app-mapa app-sec" role="img" aria-label="Esquema da BR-232 com Pombos a oeste de Vitória de Santo Antão, sem escala">
        <svg viewBox="0 0 320 150">
          <defs><pattern id="g" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="#d6d3cc" stroke-width=".6"/></pattern></defs>
          <rect width="320" height="150" fill="url(#g)"/>
          <path d="M-10 104 C 50 98, 70 86, 96 82 S 170 70, 214 62 S 290 40, 330 30" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
          <path d="M-10 104 C 50 98, 70 86, 96 82 S 170 70, 214 62 S 290 40, 330 30" fill="none" stroke="#b8b6b2" stroke-width="1.2" stroke-dasharray="5 5"/>
          <text x="140" y="94" font-size="9" fill="#6a6a6a" font-family="Archivo, sans-serif" font-weight="600">BR-232</text>
          <text x="262" y="24" font-size="9" fill="#6a6a6a" font-family="Archivo, sans-serif">Recife →</text>
          ${[["pombos", 96, 82, "Pombos"], ["vitoria", 214, 62, "Vitória"]].map(([id, x, y, n]) => `
            <g transform="translate(${x} ${y})">
              ${E.unidade === id ? '<circle r="16" fill="#e0a352" opacity=".25"/>' : ""}
              <path d="M0 0 C -9 -10 -9 -24 0 -24 C 9 -24 9 -10 0 0Z" fill="${E.unidade === id ? "#e0a352" : "#0b0b0b"}" transform="translate(0 -2)"/>
              <circle cy="-17" r="3.2" fill="#fff"/>
              <text y="16" text-anchor="middle" font-size="10.5" font-weight="700" fill="#0b0b0b" font-family="Archivo, sans-serif">${n}</text>
            </g>`).join("")}
        </svg>
      </div>
      <p class="app-demo" style="margin-top:6px">Esquema sem escala.</p>
      ${D.unidades.map((u) => `<div class="app-un">
        <img src="${u.foto}" alt="">
        <div>
          <strong>R.Black ${esc(u.nome)}</strong>
          <span class="app-mutado">${esc(u.horario)}</span>
          <div class="app-un-acoes">
            <button class="app-mini ${E.unidade === u.id ? "escuro" : ""}" data-a="escolher-unidade" data-v="${u.id}" aria-pressed="${E.unidade === u.id}">${E.unidade === u.id ? ic("i-check") + " Selecionada" : "Selecionar"}</button>
            <a class="app-mini" href="${u.mapa}" target="_blank" rel="noopener">${ic("i-map")} Mapa</a>
            <a class="app-mini" href="https://wa.me/${D.marca.whatsapp}" target="_blank" rel="noopener">${ic("i-chat")} WhatsApp</a>
          </div>
        </div>
      </div>`).join("")}
    </div>`;

  T.equipe = () => `<div class="app-pad">
      <div class="app-linha"><h2 class="app-titulo">Equipe</h2>${fechar()}</div>
      <p class="app-mutado">Unidade ${esc(unidade(E.unidade).nome)}</p>
      <div class="app-sec">
        ${D.profissionais.filter((p) => p.unidades.includes(E.unidade)).map((p) => `<div class="app-lista-item">
          <span class="eq-avatar">${avatar(p)}</span>
          <div><strong>${esc(p.nome)}</strong><span class="app-mutado">${esc(p.funcao)}</span></div>
          <button class="app-mini escuro" data-a="agendar-prof" data-v="${p.id}">Agendar</button>
        </div>`).join("")}
      </div>
    </div>`;

  T.horarios = () => {
    const lista = proximos();
    return `<div class="app-pad">
      <div class="app-linha"><h2 class="app-titulo">Meus horários</h2>${fechar()}</div>
      <div class="app-sec" style="display:grid;gap:10px">
        ${lista.length ? lista.map((a) => `<div>${cartaoAgendamento(a)}<div style="display:flex;justify-content:flex-end;margin-top:6px"><button class="app-link" data-a="cancelar" data-v="${a.id}">Cancelar horário</button></div></div>`).join("")
          : `<p class="app-vazio">Você ainda não tem horários marcados.</p><button class="botao botao-escuro" data-a="tela" data-v="inicio">Escolher serviço</button>`}
      </div>
    </div>`;
  };

  function proximos() {
    const agora = iso(hoje());
    return guardar.ler("agendamentos", []).filter((a) => a.data >= agora).sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora));
  }

  /* ---------- render ---------- */
  const comNav = ["inicio", "unidades", "equipe", "horarios"];
  function render(anim) {
    const rolagem = anim ? 0 : ($(".app-tela", app)?.scrollTop || 0);
    app.innerHTML = segmentos() + `<div class="app-tela ${anim && !reduz ? anim : ""}">${T[E.tela]()}</div>` + (comNav.includes(E.tela) ? navApp() : "");
    $(".app-tela", app).scrollTop = rolagem;
    if (E.tela === "scan") {
      clearTimeout(render.t);
      render.t = setTimeout(() => { if (E.tela === "scan") { E.pilha.pop(); E.tela = "estilo"; render("entra"); } }, reduz ? 600 : 3200);
    }
  }

  function avisar(txt) {
    $(".aviso", app)?.remove();
    const el = document.createElement("div"); el.className = "aviso"; el.setAttribute("role", "status"); el.textContent = txt;
    app.appendChild(el); setTimeout(() => el.remove(), 2600);
  }

  /* ---------- ações ---------- */
  app.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]"); if (!b) return;
    const v = b.dataset.v;
    switch (b.dataset.a) {
      case "tela": E.pilha = v === "inicio" ? [] : E.pilha; ir(v); break;
      case "voltar": voltar(); break;
      case "fechar-app": fecharAppMobile(); break;
      case "filtro": E.filtro = v; render(); break;
      case "servico": E.servico = v; E.aba = "agendar"; E.hora = null; ir("servico"); break;
      case "aba": E.aba = v; render(); break;
      case "prof": E.prof = v; if (E.hora && ocupado(E.data, E.hora, v)) E.hora = null; render(); break;
      case "semana": E.semana = Math.max(0, Math.min(5, E.semana + Number(v))); E.data = null; E.hora = null; render(); break;
      case "dia": E.data = v; E.hora = null; render(); break;
      case "hora": E.hora = v; render(); break;
      case "continuar": E.erros = {}; ir("dados"); break;
      case "trocar-unidade": E.unidade = E.unidade === "pombos" ? "vitoria" : "pombos"; guardar.gravar("unidade", E.unidade); render(); avisar(`Unidade ${unidade(E.unidade).nome} selecionada`); break;
      case "escolher-unidade": E.unidade = v; guardar.gravar("unidade", v); E.hora = null; render(); break;
      case "formato": E.formato = v; E.estilo = { oval: 0, quadrado: 2, redondo: 1 }[v]; render(); break;
      case "estilo": E.estilo = Number(v); render(); break;
      case "agendar-estilo": E.servico = D.estilos[E.estilo].servico; E.aba = "agendar"; E.hora = null; ir("servico"); break;
      case "agendar-prof": E.prof = v; E.servico = E.servico || "corte"; E.aba = "agendar"; E.hora = null; ir("servico"); break;
      case "cancelar": guardar.gravar("agendamentos", guardar.ler("agendamentos", []).filter((a) => a.id !== v)); render(); avisar("Horário cancelado"); break;
    }
  });

  app.addEventListener("input", (e) => {
    if (e.target.dataset.campo === "busca") {
      E.busca = e.target.value;
      const pos = e.target.selectionStart; render();
      const i = $('[data-campo="busca"]', app); i.focus(); i.setSelectionRange(pos, pos);
    }
  });

  app.addEventListener("submit", (e) => {
    if (e.target.dataset.form !== "dados") return;
    e.preventDefault();
    const f = new FormData(e.target);
    E.nome = String(f.get("nome") || "").trim(); E.fone = String(f.get("fone") || "").trim();
    E.erros = {};
    if (E.nome.length < 2) E.erros.nome = "Digite seu nome para a gente te chamar.";
    if (E.fone.replace(/\D/g, "").length < 10) E.erros.fone = "Confira o número: DDD + celular, como (81) 9 0000-0000.";
    if (Object.keys(E.erros).length) { render(); $('[aria-invalid="true"]', app)?.focus(); return; }
    guardar.gravar("nome", E.nome); guardar.gravar("fone", E.fone);
    const a = { id: Date.now().toString(36), servico: E.servico, prof: E.prof === "qualquer" ? null : E.prof, unidade: E.unidade, data: E.data, hora: E.hora, nome: E.nome };
    guardar.gravar("agendamentos", [...guardar.ler("agendamentos", []), a]);
    E.ultimo = a; E.pilha = []; E.hora = null;
    ir("confirmado", { semPilha: true });
  });

  /* ---------- abrir a partir da landing ---------- */
  const caixa = $(".abertura-app");
  function abrirAgendamento({ servico: sid, unidade: uid, prof: pid } = {}) {
    if (uid) { E.unidade = uid; guardar.gravar("unidade", uid); }
    if (pid) { E.prof = pid; const p = prof(pid); if (!p.unidades.includes(E.unidade)) E.unidade = p.unidades[0]; }
    E.hora = null; E.aba = "agendar";
    if (sid || pid) { E.servico = sid || E.servico || "corte"; E.pilha = ["inicio"]; E.tela = "servico"; }
    else { E.pilha = []; E.tela = "inicio"; }
    render("entra");
    if (mobile()) {
      caixa.classList.add("aberto"); document.body.classList.add("app-aberto");
      $("button, a, input", app)?.focus();
    } else {
      const m = $("#moldura");
      window.scrollTo({ top: 0, behavior: reduz ? "auto" : "smooth" });
      m.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.015)" }, { transform: "scale(1)" }], { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" });
      setTimeout(() => $("button, a, input", app)?.focus({ preventScroll: true }), 400);
    }
  }
  function fecharAppMobile() { caixa.classList.remove("aberto"); document.body.classList.remove("app-aberto"); }

  document.addEventListener("click", (e) => {
    const ag = e.target.closest("[data-agendar]");
    if (ag) { e.preventDefault(); abrirAgendamento({ servico: ag.dataset.agendar || null, unidade: ag.dataset.unidade, prof: ag.dataset.prof }); return; }
    const dt = e.target.closest("[data-destaque]");
    if (dt) { story.abrir(dt.dataset.destaque, dt); return; }
    const t = e.target.closest(".barra [data-app-tela]");
    if (t) { abrirAgendamento(); E.tela = t.dataset.appTela; E.pilha = ["inicio"]; render("entra"); }
  });

  /* ---------- título em bloco: cada linha ocupa a largura inteira ---------- */
  function encaixar() {
    $$("[data-encaixe]").forEach((h) => {
      const largura = h.clientWidth; if (!largura) return;
      const teto = parseFloat(getComputedStyle(document.documentElement).fontSize) * 7.5; // 7.5rem no máximo
      $$(".linha", h).forEach((l) => {
        l.style.setProperty("--tam", "100px");
        const w = l.scrollWidth;
        l.style.setProperty("--tam", Math.min(teto, (100 * largura) / w).toFixed(2) + "px");
      });
    });
  }
  encaixar();
  document.fonts?.ready.then(encaixar);
  let tEnc; window.addEventListener("resize", () => { clearTimeout(tEnc); tEnc = setTimeout(encaixar, 80); });

  /* ---------- início ---------- */
  montarDestaques(); montarServicos(); montarUnidades(); montarEquipe();
  miniStory($("[data-mini-story]"));
  render();
})();
