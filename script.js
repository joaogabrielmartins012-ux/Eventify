
// SELECIONANDO OS ELEMENTOS DO HTML

const formEvento = document.querySelector("#formEvento");

const nomeEvento = document.querySelector("#nomeEvento");
const categoriaEvento = document.querySelector("#categoriaEvento");
const dataEvento = document.querySelector("#dataEvento");
const descricaoEvento = document.querySelector("#descricaoEvento");

const listaEventos = document.querySelector("#listaEventos");

const filtroCategoria = document.querySelector("#filtroCategoria");
const filtroSituacao = document.querySelector("#filtroSituacao");

const mensagemFormulario = document.querySelector("#mensagemFormulario");

// INDICADORES

const totalEventos = document.querySelector("#totalEventos");
const eventosRealizados = document.querySelector("#eventosRealizados");
const eventosPendentes = document.querySelector("#eventosPendentes");

const contadorLista = document.querySelector("#contadorLista");

// ARMAZENANDO OS EVENTOS

let eventos = JSON.parse(localStorage.getItem("eventifyEventos")) || [];


// FUNÇÃO PARA SALVAR OS EVENTOS

function salvarEventos() {
    localStorage.setItem("eventifyEventos", JSON.stringify(eventos));
}


// FUNÇÃO PARA FORMATAR A DATA

function formatarData(data) {

    if (!data) return "";

    const partes = data.split("-");

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}


// ATUALIZAR OS INDICADORES

function atualizarIndicadores() {

    const realizados = eventos.filter(
        (evento) => evento.realizado
    ).length;

    totalEventos.textContent = eventos.length;

    eventosRealizados.textContent = realizados;

    eventosPendentes.textContent =
        eventos.length - realizados;
}


// CRIAR CARD DO EVENTO

function criarCard(evento) {

    const card = document.createElement("article");

    card.className = evento.realizado
        ? "event-card completed"
        : "event-card";


    // PARTE SUPERIOR DO CARD

    const topo = document.createElement("div");

    topo.className = "event-top";


    const informacoes = document.createElement("div");


    const titulo = document.createElement("h3");

    titulo.textContent = evento.nome;


    const categoria = document.createElement("span");

    categoria.className = "category-tag";

    categoria.textContent = evento.categoria;


    informacoes.append(titulo, categoria);


    const situacao = document.createElement("span");

    situacao.className = "status-tag";

    situacao.textContent = evento.realizado
        ? "Realizado"
        : "Pendente";


    topo.append(informacoes, situacao);


    // DATA DO EVENTO

    const data = document.createElement("p");

    data.className = "event-date";

    data.textContent = `▦ ${formatarData(evento.data)}`;


    // DESCRIÇÃO

    const descricao = document.createElement("p");

    descricao.className = "event-description";

    descricao.textContent = evento.descricao;


    // BOTÕES DE AÇÃO

    const acoes = document.createElement("div");

    acoes.className = "event-actions";


    // BOTÃO CONCLUIR

    const botaoConcluir = document.createElement("button");

    botaoConcluir.type = "button";

    botaoConcluir.className = "action-button";

    botaoConcluir.textContent = evento.realizado
        ? "Reabrir evento"
        : "✓ Concluir";


    botaoConcluir.addEventListener("click", () => {

        alternarConclusao(evento.id);

    });


    // BOTÃO EXCLUIR

    const botaoExcluir = document.createElement("button");

    botaoExcluir.type = "button";

    botaoExcluir.className = "action-button delete";

    botaoExcluir.textContent = "Excluir";


    botaoExcluir.addEventListener("click", () => {

        excluirEvento(evento.id);

    });


    // ADICIONANDO OS ELEMENTOS AO CARD

    acoes.append(botaoConcluir, botaoExcluir);

    card.append(topo, data, descricao, acoes);

    return card;
}


// MOSTRAR OS EVENTOS NA TELA

function renderizarEventos() {

    listaEventos.textContent = "";


    const categoriaSelecionada = filtroCategoria.value;

    const situacaoSelecionada = filtroSituacao.value;


    // APLICAR FILTROS

    const eventosFiltrados = eventos.filter((evento) => {

        const categoriaCorresponde =
            categoriaSelecionada === "Todas" ||
            evento.categoria === categoriaSelecionada;


        let situacaoCorresponde = true;


        if (situacaoSelecionada === "Pendente") {

            situacaoCorresponde = !evento.realizado;

        } else if (situacaoSelecionada === "Realizado") {

            situacaoCorresponde = evento.realizado;

        }


        return categoriaCorresponde && situacaoCorresponde;

    });


    // CONTADOR DE EVENTOS

    contadorLista.textContent =
        `${eventosFiltrados.length} ${
            eventosFiltrados.length === 1
                ? "evento"
                : "eventos"
        }`;


    // VERIFICAR SE EXISTEM EVENTOS

    if (eventosFiltrados.length === 0) {

        const vazio = document.createElement("div");

        vazio.className = "empty-state";


        const titulo = document.createElement("strong");

        titulo.textContent = eventos.length === 0
            ? "Nenhum evento cadastrado"
            : "Nenhum evento encontrado";


        const texto = document.createElement("span");

        texto.textContent = eventos.length === 0
            ? "Use o formulário para adicionar seu primeiro evento."
            : "Tente alterar os filtros selecionados.";


        vazio.append(titulo, texto);

        listaEventos.appendChild(vazio);

    } else {

        eventosFiltrados.forEach((evento) => {

            listaEventos.appendChild(criarCard(evento));

        });

    }


    atualizarIndicadores();

}


// CADASTRAR NOVO EVENTO

function cadastrarEvento(evento) {

    evento.preventDefault();


    // PEGANDO OS VALORES DOS CAMPOS

    const nome = nomeEvento.value.trim();

    const categoria = categoriaEvento.value;

    const data = dataEvento.value;

    const descricao = descricaoEvento.value.trim();


    // VALIDAR CAMPOS

    if (!nome || !categoria || !data || !descricao) {

        mensagemFormulario.textContent =
            "Preencha todos os campos antes de cadastrar.";

        return;

    }


    // VALIDAR DATA

    if (data < new Date().toISOString().split("T")[0]) {

        mensagemFormulario.textContent =
            "Escolha uma data igual ou posterior à data de hoje.";

        return;

    }


    // CRIAR OBJETO DO EVENTO

    const novoEvento = {

        id: Date.now(),

        nome: nome,

        categoria: categoria,

        data: data,

        descricao: descricao,

        realizado: false

    };


    // ADICIONAR EVENTO À LISTA

    eventos.push(novoEvento);


    // SALVAR E ATUALIZAR

    salvarEventos();

    formEvento.reset();

    mensagemFormulario.textContent = "";

    renderizarEventos();

}


// CONCLUIR OU REABRIR EVENTO

function alternarConclusao(id) {

    eventos = eventos.map((evento) => {

        if (evento.id === id) {

            return {
                ...evento,
                realizado: !evento.realizado
            };

        }

        return evento;

    });


    salvarEventos();

    renderizarEventos();

}


// EXCLUIR EVENTO

function excluirEvento(id) {

    eventos = eventos.filter(
        (evento) => evento.id !== id
    );


    salvarEventos();

    renderizarEventos();

}


// CAPTURAR AÇÕES DO USUÁRIO

formEvento.addEventListener(
    "submit",
    cadastrarEvento
);


filtroCategoria.addEventListener(
    "change",
    renderizarEventos
);


filtroSituacao.addEventListener(
    "change",
    renderizarEventos
);


// EVENTOS DE DEMONSTRAÇÃO

// Aparecem somente no primeiro acesso.

if (!localStorage.getItem("eventifyInicializado")) {

    const exemplos = [

        {
            id: Date.now() + 1,

            nome: "Introdução ao Desenvolvimento Web",

            categoria: "Curso",

            data: "2026-12-05",

            descricao:
                "Encontro para aprender os fundamentos de HTML, CSS e JavaScript.",

            realizado: false
        },

        {
            id: Date.now() + 2,

            nome: "Workshop de UX e Interface",

            categoria: "Workshop",

            data: "2026-12-12",

            descricao:
                "Atividade prática sobre criação de interfaces simples e intuitivas.",

            realizado: false
        },

        {
            id: Date.now() + 3,

            nome: "Palestra: Tecnologia e Carreira",

            categoria: "Palestra",

            data: "2026-11-20",

            descricao:
                "Conversa sobre oportunidades e desafios no mercado de tecnologia.",

            realizado: true
        }

    ];


    if (eventos.length === 0) {

        eventos = exemplos;

    }


    localStorage.setItem(
        "eventifyInicializado",
        "true"
    );

    salvarEventos();

}


// INICIAR O SISTEMA

renderizarEventos();
