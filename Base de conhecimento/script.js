/*
Este é o arquivo JavaScript principal para a página da Base de Conhecimento de Animes.
Ele é responsável por:
- Buscar os dados dos animes do arquivo data.json.
- Renderizar os cards na tela.
- Implementar as funcionalidades de busca e filtro.
- Controlar a exibição e o conteúdo do modal de detalhes.
- Gerenciar todos os eventos de clique e interação do usuário.
*/

// --- Seleção de Elementos do DOM ---
// Guardamos os elementos HTML mais usados em variáveis para fácil acesso.
let cardContainer = document.querySelector(".card-container");
const botaoVoltar = document.getElementById('botao-voltar');
const inputBusca = document.getElementById('input-busca');
const menuGeneros = document.getElementById('menu-generos');
const botaoBusca = document.getElementById('botao-busca');
const modal = document.getElementById('modal-detalhes');

// --- Variáveis Globais ---
let animesBase = []; // Array que armazenará todos os animes carregados do data.json.
let termoBuscaAtual = ''; // Guarda o texto digitado na barra de busca.
let generoSelecionadoAtual = ''; // Guarda o gênero selecionado no menu dropdown.

// Mapeamento das classificações indicativas para os links das imagens oficiais.
const classificacaoImagens = {
    "L": "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/DJCTQ_-_L.svg/200px-DJCTQ_-_L.svg.png",
    "10": "https://img.odcdn.com.br/wp-content/uploads/2022/02/NR10-AUTO.jpg",
    "12": "https://img.odcdn.com.br/wp-content/uploads/2022/02/NR12-AUTO.jpg",
    "14": "https://img.odcdn.com.br/wp-content/uploads/2022/02/NR14-AUTO.jpg",
    "16": "https://img.odcdn.com.br/wp-content/uploads/2022/02/NR16-AUTO.jpg",
    "18": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRa8z3P0gtIiXrcbcyifpuxK3Ipspt9i3LKrQ&s"
};

// --- Funções Principais ---

/**
 * Busca os dados dos animes do arquivo 'data.json'.
 * Usa 'async/await' para lidar com a operação assíncrona (a busca do arquivo).
 * Os dados são armazenados na variável global 'animesBase'.
 * A função só busca os dados uma vez para otimizar o desempenho.
 */
async function buscarDados() {
    if (animesBase.length === 0) {
        let resposta = await fetch("data.json");
        animesBase = await resposta.json();
    }
}
/**
 * Filtra a lista de animes com base no termo de busca e no gênero selecionado.
 */
async function aplicarFiltros() {
    await buscarDados();
    let dadosFiltrados = animesBase;

    // 1. Filtra por gênero (se houver um selecionado)
    if (generoSelecionadoAtual) {
        if (generoSelecionadoAtual === 'Clássicos') {
            dadosFiltrados = dadosFiltrados.filter(anime => anime.ano < 2000);
        } else {
            dadosFiltrados = dadosFiltrados.filter(anime => 
                anime.genero.some(g => g.toLowerCase() === generoSelecionadoAtual.toLowerCase())
            );
        }
    }

    // 2. Filtra pelo termo de busca (se houver um)
    if (termoBuscaAtual) {
        dadosFiltrados = dadosFiltrados.filter(dado => 
            dado.Nome.toLowerCase().includes(termoBuscaAtual) || 
            dado.autor.toLowerCase().includes(termoBuscaAtual)
        );
    }

    renderizarCards(dadosFiltrados);

    // Mostra o botão de voltar se algum filtro estiver ativo
    if (termoBuscaAtual || generoSelecionadoAtual) {
        botaoVoltar.classList.remove('escondido');
    } else {
        botaoVoltar.classList.add('escondido');
    }
}

/**
 * Pega o valor do campo de busca e inicia o processo de filtragem.
 */
function iniciarBuscar() {
    termoBuscaAtual = inputBusca.value.toLowerCase();
    aplicarFiltros();
}

/**
 * Reseta todos os filtros e a busca, mostrando novamente todos os animes.
 * Também esconde o botão "Voltar".
 */
function voltar() {
    // Limpa os estados e os elementos da interface
    inputBusca.value = '';
    menuGeneros.value = '';
    termoBuscaAtual = '';
    generoSelecionadoAtual = '';

    aplicarFiltros(); // Re-renderiza a lista completa
    botaoVoltar.classList.add('escondido'); // Esconde o botão "Voltar"
}

/**
 * Abre o modal e o preenche com as informações detalhadas do anime clicado.
 * @param {object} anime - O objeto do anime que contém todos os seus dados.
 */
async function abrirModal(anime) {
    modal.style.display = 'flex'; // Torna o modal visível.
    // Mostra um texto de "Carregando..." enquanto os dados são preenchidos.
    document.getElementById('modal-nome').innerText = "Carregando...";
    document.getElementById('modal-descricao').innerText = "";
 
    // --- Preenchimento dos Dados do Modal ---
    // Preenche o modal com os dados do nosso data.json (em português) e da API
    document.getElementById('modal-imagem').src = anime.imagem; // Pega imagem do data.json
    document.getElementById('modal-nome').innerText = anime.Nome; // Pega nome do data.json
    document.getElementById('modal-descricao').innerText = anime.descricao; // Pega descrição do data.json
    document.getElementById('modal-ano').innerText = `Ano: ${anime.ano}`; // Pega ano do data.json
    document.getElementById('modal-imdb').innerText = `⭐ IMDb: ${anime.imdb}`; // Pega score do data.json

    // Preenche a imagem de classificação indicativa
    const classificacaoContainer = document.getElementById('modal-classificacao');
    classificacaoContainer.innerHTML = ''; // Limpa o conteúdo anterior
    if (anime.classificacao && classificacaoImagens[anime.classificacao]) {
        classificacaoContainer.innerHTML = `
            <h3>Classificação:</h3>
            <img src="${classificacaoImagens[anime.classificacao]}" alt="Classificação ${anime.classificacao}" class="imagem-classificacao">
        `;
    }

    document.getElementById('modal-autor').innerText = `Autor: ${anime.autor}`; // Pega autor do data.json 
    
    // Cria e insere as tags de gênero.
    const modalGenerosContainer = document.getElementById('modal-generos-container');
    modalGenerosContainer.innerHTML = ''; // Limpa os gêneros anteriores

    if (anime.genero && anime.genero.length > 0) {
        const generosHTML = anime.genero.map(g => `<span class="genero-tag">${g}</span>`).join('');
        modalGenerosContainer.innerHTML = `<div class="lista-generos">${generosHTML}</div>`;
        modalGenerosContainer.style.display = 'block';
    } else {
        modalGenerosContainer.style.display = 'none';
    }

    // Cria e insere os links para as plataformas de streaming.
    const divPlataformas = document.getElementById('modal-links-plataformas');
    divPlataformas.innerHTML = ''; // Limpa os links anteriores

    // Verifica se a lista de plataformas existe e não está vazia.
    if (anime.plataformas && anime.plataformas.length > 0) {
        anime.plataformas.forEach(plataforma => {
            const link = document.createElement('a');
            link.href = plataforma.url;
            link.target = '_blank';
            link.title = plataforma.nome;

            const logo = document.createElement('img');
            logo.src = plataforma.logo;
            logo.alt = `Logo ${plataforma.nome}`;

            link.appendChild(logo);
            divPlataformas.appendChild(link);
        });
        document.getElementById('container-links-plataformas').style.display = 'block'; // Mostra o contêiner
    } else {
        document.getElementById('container-links-plataformas').style.display = 'none'; // Esconde o contêiner se não houver links
    }

    // Limpa os acordeões de personagens e arcos antes de criar novos.
    document.getElementById('modal-temporadas-container').innerHTML = ''; // Limpa o conteúdo anterior
 
    const personagensContainer = document.getElementById('modal-personagens-container');
    personagensContainer.innerHTML = ''; // Limpa o conteúdo anterior

    // Cria o acordeão de Personagens, se houver dados.
    if (anime.personagens && anime.personagens.length > 0) {
        // Cria o botão do acordeão para os personagens
        const botaoAcordeao = document.createElement('button');
        botaoAcordeao.className = 'acordeao-botao';
        botaoAcordeao.innerText = 'Personagens Principais';

        // Cria o painel com a lista de personagens
        const painelAcordeao = document.createElement('div');
        painelAcordeao.className = 'acordeao-painel';

        let conteudoPainel = '';
        const coresNomes = ['#81c784', '#ffd54f', '#ff8a65', '#ba68c8', '#4fc3f7', '#f06292', '#aed581', '#ef9a9a'];
        anime.personagens.forEach((p, index) => {
            const cor = coresNomes[index % coresNomes.length]; // Cicla através das cores
            conteudoPainel += `
                <div class="personagem">
                    <strong style="color: ${cor};">${p.nome}:</strong> ${p.descricao}
                </div>
            `;
        });
        painelAcordeao.innerHTML = conteudoPainel;

        personagensContainer.appendChild(botaoAcordeao);
        personagensContainer.appendChild(painelAcordeao);
    }

    // Cria o acordeão de Arcos/Temporadas, se houver dados.
    const temporadasContainer = document.getElementById('modal-temporadas-container');
    temporadasContainer.innerHTML = ''; // Limpa o conteúdo anterior

    // Usa os arcos do nosso data.json.
    if (anime.arcos && anime.arcos.length > 0) {
        anime.arcos.forEach(arco => {
            // Cria o botão do acordeão
            const botaoAcordeao = document.createElement('button');
            botaoAcordeao.className = 'acordeao-botao';
            botaoAcordeao.innerText = arco.arco;

            // Cria o painel com o conteúdo
            const painelAcordeao = document.createElement('div');
            painelAcordeao.className = 'acordeao-painel';
            
            let conteudoPainel = `<p>${arco.resumo}</p>`;
            painelAcordeao.innerHTML = conteudoPainel;

            temporadasContainer.appendChild(botaoAcordeao);
            temporadasContainer.appendChild(painelAcordeao);
        });
    }
}

/**
 * Fecha o modal de detalhes.
 */
function fecharModal() {
    modal.style.display = 'none'; // Esconde o modal
}

/**
 * Renderiza (desenha) os cards dos animes na tela.
 * @param {Array} dadosParaRenderizar - Um array de objetos de animes a serem exibidos.
 */
function renderizarCards(dadosParaRenderizar) {
    cardContainer.innerHTML = ""; // Limpa os cards existentes antes de renderizar novos

    const fragment = document.createDocumentFragment(); // Cria um fragmento para otimização
    if (dadosParaRenderizar.length === 0) {
        cardContainer.innerHTML = `<p class="nenhum-resultado">Nenhum anime encontrado.</p>`;
        return; // Encerra a função aqui
    }

    // Itera sobre cada anime e cria seu respectivo card.
    dadosParaRenderizar.forEach((anime) => {
        let article = document.createElement("article");
        article.classList.add("card");

        // Se a imagem existir, cria o card normal. Senão, cria o card estilizado.
        if (anime.imagem) {
            article.innerHTML = `
                <img src="${anime.imagem}" alt="Capa do anime ${anime.Nome}">
                <h2>${anime.Nome}</h2>
            `;
        } else {
            // Define uma paleta de cores para os cards sem imagem
            const coresPlaceholder = ['#2c3e50', '#c0392b', '#8e44ad', '#27ae60', '#d35400', '#16a085'];
            // Escolhe uma cor aleatória da paleta
            const corAleatoria = coresPlaceholder[Math.floor(Math.random() * coresPlaceholder.length)];
            article.style.backgroundColor = corAleatoria; // Aplica a cor de fundo
            article.classList.add("card-placeholder"); // Adiciona a nova classe
            article.innerHTML = `<h2>${anime.Nome}</h2>`;
        }

        // Adiciona o evento de clique para abrir o modal com os dados deste anime
        article.addEventListener('click', () => {
            abrirModal(anime); // Passa o objeto completo do anime
        });

        fragment.appendChild(article); // Adiciona o card ao fragmento
    });

    cardContainer.appendChild(fragment); // Adiciona todos os cards ao DOM de uma só vez
}

/**
 * Popula o menu dropdown com todos os gêneros únicos encontrados no data.json.
 */
async function popularGeneros() {
    // Garante que os dados dos animes já foram carregados.
    await buscarDados();
    const menuGeneros = document.getElementById('menu-generos');
    // Se o menu de gêneros não existir no HTML, interrompe a função para evitar erros.
    if (!menuGeneros) {
        console.warn("Elemento com id 'menu-generos' não encontrado. O menu de gêneros não será populado.");
        return;
    }
    const todosGeneros = new Set(); // Usamos um Set para evitar gêneros duplicados automaticamente.

    // Adiciona todos os gêneros de todos os animes ao Set.
    animesBase.forEach(anime => {
        anime.genero.forEach(g => todosGeneros.add(g));
    });

    // Converte o Set para um array, ordena em ordem alfabética e adiciona a opção "Clássicos".
    const generosOrdenados = [...todosGeneros].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    generosOrdenados.unshift('Clássicos');

    // Adiciona a opção "Todos os Gêneros" como padrão.
    const optionTodos = document.createElement('option');
    optionTodos.value = '';
    optionTodos.textContent = 'Todos os Gêneros';
    menuGeneros.insertBefore(optionTodos, menuGeneros.firstChild.nextSibling);

    generosOrdenados.forEach(genero => {
        const option = document.createElement('option');
        option.value = genero;
        option.textContent = genero;
        menuGeneros.appendChild(option);
    });
}

// --- Inicialização e Eventos ---

/**
 * Função de inicialização que é chamada quando a página carrega.
 */
async function carregarDadosIniciais() {
    await buscarDados();
    aplicarFiltros();
    popularGeneros(); // Popula o menu de gêneros na carga inicial
}
carregarDadosIniciais(); // Chama a função de inicialização.

// Adiciona os "escutadores de eventos" para os botões e inputs.
botaoBusca.addEventListener('click', iniciarBuscar);
botaoVoltar.addEventListener('click', voltar);

// Permite que o usuário busque pressionando a tecla "Enter" no campo de busca.
if (inputBusca) {
    inputBusca.addEventListener("keydown", (event) => {
        // Verifica se a tecla pressionada foi a "Enter".
        if (event.key === "Enter") {
            iniciarBuscar(); // Chama a mesma função do botão de busca
        }
    });
}

// Adiciona eventos para fechar o modal
document.querySelector('.modal-close').addEventListener('click', fecharModal); // Fecha ao clicar no 'X'.
window.addEventListener('click', (event) => {
    if (event.target == modal) { // Fecha se o clique for na área escura fora do modal.
        fecharModal();
    }
});

// Lógica para o funcionamento do acordeão (menu expansível).
document.addEventListener('click', function (e) {
    if (e.target && e.target.classList.contains('acordeao-botao')) {
        // Fecha todos os outros painéis abertos
        document.querySelectorAll('.acordeao-botao.active').forEach(btn => {
            if (btn !== e.target) {
                btn.classList.remove('active');
                btn.nextElementSibling.style.maxHeight = null;
            }
        });
        e.target.classList.toggle('active');
        const painel = e.target.nextElementSibling;
        painel.style.maxHeight = painel.style.maxHeight ? null : painel.scrollHeight + "px";
    }
});

// Adiciona o evento para o filtro de gênero.
if (menuGeneros) {
    menuGeneros.addEventListener('change', (event) => {
        generoSelecionadoAtual = event.target.value;
        aplicarFiltros();
    });
}