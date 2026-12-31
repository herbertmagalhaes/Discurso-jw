(() => {
  const $ = id => document.getElementById(id);
  const hoje = () => new Date().toLocaleDateString("sv-SE");

  // Formulário em três blocos
  [["oradorNome","Orador"],["oradorNumero","Discurso"],["oradorEndereco","Local e data"]].forEach(([id,t]) => {
    const h = document.createElement("h3"); h.className = "sec"; h.textContent = t;
    $(id).closest("label").before(h);
  });
  const grade = $("oradorNome").closest(".form-grid");
  grade.insertBefore($("oradorTelefone").closest("label"), $("oradorNumero").closest("label").previousElementSibling);
  grade.insertBefore($("oradorCongregacao").closest("label"), $("oradorTelefone").closest("label"));

  // Próximo discurso em destaque
  const painel = document.createElement("div"); painel.id = "proximo"; $("painelResumo").after(painel);
  const resumo = atualizarResumo;
  atualizarResumo = () => {
    resumo();
    const o = oradores.filter(x => x.data_discurso >= hoje())
      .sort((a,b) => (a.data_discurso + a.horario).localeCompare(b.data_discurso + b.horario))[0];
    const fone = (o?.telefone || "").replace(/\D/g, "");
    painel.innerHTML = !o ? "Nenhum discurso agendado." :
      `<strong>Próximo discurso: ${formatarData(o.data_discurso)} ${escapeHtml((o.horario||"").slice(0,5))}</strong><br>${escapeHtml(o.nome)}<br>${escapeHtml(o.tema)}` +
      (fone ? `<br><a target="_blank" rel="noopener" href="https://wa.me/${fone.length <= 11 ? "55" : ""}${fone}">Abrir WhatsApp</a>` : "");
  };

  // Filtro por mês
  const mes = document.createElement("input"); mes.type = "month"; mes.id = "filtroMes"; mes.setAttribute("aria-label","Filtrar por mês");
  $("buscarOrador").after(mes);
  const desenhar = renderOradores;
  renderOradores = () => {
    const todos = oradores;
    if (mes.value) oradores = todos.filter(o => (o.data_discurso||"").startsWith(mes.value));
    try { desenhar(); } finally { oradores = todos; }
  };
  mes.addEventListener("input", () => renderOradores());

  // Aviso de tema repetido (6 meses) ou data ocupada
  $("formOrador").addEventListener("submit", e => {
    const id = $("oradorId").value, data = $("oradorData").value, tema = $("oradorTema").value.trim().toLowerCase();
    const outros = oradores.filter(o => String(o.id) !== id);
    const avisos = [];
    const mesma = outros.find(o => o.data_discurso === data);
    if (mesma) avisos.push(`A data já tem ${mesma.nome}.`);
    const rep = outros.find(o => (o.tema||"").trim().toLowerCase() === tema && Math.abs(new Date(o.data_discurso) - new Date(data)) < 183*864e5);
    if (rep) avisos.push(`O tema já aparece em ${formatarData(rep.data_discurso)}.`);
    if (avisos.length && !confirm(avisos.join("\n") + "\nSalvar mesmo assim?")) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  $("formOrador").onsubmit = e => { if (!e.defaultPrevented) salvarOrador(e); };

  // Modo escuro
  const b = document.createElement("button"); b.id = "btnEscuro"; b.type = "button"; b.textContent = "🌓 Tema";
  document.body.append(b);
  const aplicar = v => document.documentElement.classList.toggle("escuro", v);
  try { aplicar(localStorage.getItem("escuro") === "1"); } catch {}
  b.onclick = () => { const v = !document.documentElement.classList.contains("escuro"); aplicar(v); try { localStorage.setItem("escuro", v ? "1" : "0"); } catch {} };
})();
