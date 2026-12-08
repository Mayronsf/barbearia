/* =========================================================
   DADOS DA BARBEARIA R.BLACK — edite aqui.
   Tudo marcado como EXEMPLO precisa ser trocado pelos
   valores reais antes de publicar.
   ========================================================= */

window.RBLACK = {
  marca: {
    nome: "Barbearia R.Black",
    instagram: "barbeariarblack",
    slogan: "A experiência que você merece.",
    whatsapp: "5581999999999", // EXEMPLO: número com DDI + DDD, só dígitos
  },

  unidades: [
    {
      id: "pombos",
      nome: "Pombos",
      cidade: "Pombos · PE",
      endereco: "Endereço a confirmar", // EXEMPLO
      horario: "Horário a confirmar", // EXEMPLO
      foto: "assets/fotos/salao.jpg", // EXEMPLO: confirmar a foto de cada unidade
      mapa: "https://www.google.com/maps/search/?api=1&query=Barbearia+R.Black+Pombos+PE",
    },
    {
      id: "vitoria",
      nome: "Vitória",
      cidade: "Vitória de Santo Antão · PE",
      endereco: "Endereço a confirmar", // EXEMPLO
      horario: "Horário a confirmar", // EXEMPLO
      foto: "assets/fotos/fachada.jpg",
      mapa: "https://www.google.com/maps/search/?api=1&query=Barbearia+R.Black+Vit%C3%B3ria+de+Santo+Ant%C3%A3o",
    },
  ],

  // preço e duração: EXEMPLO
  servicos: [
    { id: "corte", nome: "Corte", desc: "Degradê, social ou tesoura, finalizado com produto.", preco: 45, duracao: 40, foto: "assets/fotos/corte-social.jpg", grupo: "cabelo" },
    { id: "barba", nome: "Barba", desc: "Toalha quente, navalha e hidratação.", preco: 35, duracao: 30, foto: "assets/fotos/barba.jpg", grupo: "cabelo" },
    { id: "combo", nome: "Corte + barba", desc: "O atendimento completo, numa cadeira só.", preco: 70, duracao: 70, foto: "assets/fotos/atendimento.jpg", grupo: "cabelo" },
    { id: "desenho", nome: "Corte com desenho", desc: "Risco e freestyle feitos à mão.", preco: 55, duracao: 50, foto: "assets/fotos/corte-desenho.jpg", grupo: "cabelo" },
    { id: "kids", nome: "Corte infantil", desc: "No carrinho, no tempo da criança.", preco: 40, duracao: 40, foto: "assets/fotos/kids-corte.jpg", grupo: "kids" },
    { id: "protese", nome: "Prótese capilar", desc: "Avaliação, aplicação e manutenção.", preco: 250, duracao: 120, foto: "assets/fotos/protese.jpg", grupo: "tratamentos", aPartir: true },
    { id: "tratamento", nome: "Tratamento capilar", desc: "Óleos e ativos para couro cabeludo e fios.", preco: 60, duracao: 45, foto: "assets/fotos/tratamento.jpg", grupo: "tratamentos" },
    { id: "facial", nome: "Limpeza de pele", desc: "Limpeza e cuidado facial masculino.", preco: 80, duracao: 50, foto: "assets/fotos/tratamento-facial.jpg", grupo: "tratamentos" },
  ],

  // nomes reais da equipe; funções e unidades ainda são EXEMPLO, confirme com a barbearia; "foto" aceita o caminho da foto de cada um (null mostra a inicial).
  profissionais: [
    { id: "p1", nome: "Robson", funcao: "Barbeiro · degradê", foto: null, unidades: ["pombos", "vitoria"] },
    { id: "p2", nome: "Daniel", funcao: "Barbeiro · barba", foto: null, unidades: ["pombos"] },
    { id: "p3", nome: "Flávio", funcao: "Kids · tesoura", foto: null, unidades: ["pombos", "vitoria"] },
    { id: "p4", nome: "Valmir", funcao: "Prótese e tratamentos", foto: null, unidades: ["vitoria"] },
  ],

  // horários de atendimento usados no agendamento (EXEMPLO)
  horarios: ["09:00", "09:40", "10:20", "11:00", "11:40", "13:30", "14:10", "14:50", "15:30", "16:10", "16:50", "17:30", "18:10", "18:50"],

  // sugestões da prévia de estilo (demonstração, sem IA real)
  estilos: [
    { nome: "Social clássico", foto: "assets/fotos/corte-social.jpg", servico: "corte" },
    { nome: "Degradê com risco", foto: "assets/fotos/corte-desenho.jpg", servico: "desenho" },
    { nome: "Barba desenhada", foto: "assets/fotos/barba.jpg", servico: "combo" },
    { nome: "Texturizado", foto: "assets/fotos/cliente.jpg", servico: "corte" },
  ],

  // destaques (stories). cada quadro: foto + texto curto
  destaques: [
    {
      id: "kids", nome: "Kids", capa: "assets/fotos/kids-carro.jpg", servico: "kids",
      quadros: [
        { foto: "assets/fotos/kids-carro.jpg", titulo: "Cadeira de carrinho", texto: "Primeiro corte sem choro começa pela cadeira certa." },
        { foto: "assets/fotos/kids-corte.jpg", titulo: "No tempo da criança", texto: "Equipe treinada para atendimento infantil, com atenção a sons, luzes e toque." },
      ],
    },
    {
      id: "unidades", nome: "Unidades", capa: "assets/fotos/fachada.jpg", servico: null,
      quadros: [
        { foto: "assets/fotos/salao.jpg", titulo: "Duas casas", texto: "Pombos e Vitória de Santo Antão. O mesmo padrão nas duas." },
        { foto: "assets/fotos/salao-hexagono.jpg", titulo: "Feita para ficar", texto: "Teto de hexágonos de luz, cobogó e cadeiras de couro." },
      ],
    },
    {
      id: "rblack", nome: "R.Black", capa: "assets/fotos/parede-logo.jpg", servico: "combo",
      quadros: [
        { foto: "assets/fotos/equipe.jpg", titulo: "A equipe", texto: "Uniforme preto, mão firme e atenção a cada detalhe." },
        { foto: "assets/fotos/parede-logo.jpg", titulo: "R.Black Barbearia", texto: "Cortes, barba, prótese capilar e tratamentos." },
      ],
    },
    {
      id: "produtos", nome: "Produtos", capa: "assets/fotos/produtos-maquinas.jpg", servico: "tratamento",
      quadros: [
        { foto: "assets/fotos/produtos-maquinas.jpg", titulo: "Equipamento de verdade", texto: "Máquinas e acessórios profissionais disponíveis na barbearia." },
        { foto: "assets/fotos/tratamento.jpg", titulo: "Cuidado em casa", texto: "Óleos e tônicos para manter o resultado até a próxima visita." },
      ],
    },
  ],
};
