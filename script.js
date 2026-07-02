// --- ESTADO DA APLICAÇÃO ---
let carrinho = JSON.parse(localStorage.getItem('devstore:carrinho')) || [];
let favoritos = JSON.parse(localStorage.getItem('devstore:favoritos')) || [];
let modoEscuro = localStorage.getItem('devstore:darkmode') === 'true';

// --- SELEÇÃO DE ELEMENTOS ---
const elCarrinhoLateral = document.getElementById('carrinho-lateral');
const elCarrinhoOverlay = document.getElementById('carrinho-overlay');
const elItensCarrinho = document.getElementById('itens-carrinho');
const elPrecoTotal = document.getElementById('preco-total');
const elContadorCarrinho = document.getElementById('contador-carrinho');
const elContadorFavoritos = document.getElementById('contador-favoritos');
const elBarraPesquisa = document.getElementById('barra-pesquisa');
const elCardsProdutos = document.querySelectorAll('.card-produto');
const btnModoEscuro = document.getElementById('btn-modo-escuro');

// --- CONTROLE DO CARRINHO LATERAL (ABRIR / FECHAR) ---
document.getElementById('btn-abrir-carrinho').addEventListener('click', () => {
    elCarrinhoLateral.classList.add('aberto');
    elCarrinhoOverlay.classList.add('visivel');
});

const fecharCarrinho = () => {
    elCarrinhoLateral.classList.remove('aberto');
    elCarrinhoOverlay.classList.remove('visivel');
};
document.getElementById('btn-fechar-carrinho').addEventListener('click', fecharCarrinho);
elCarrinhoOverlay.addEventListener('click', fecharCarrinho);

// --- ADICIONAR PRODUTO AO CARRINHO ---
document.querySelectorAll('.btn-comprar').forEach((botao) => {
    botao.addEventListener('click', (e) => {
        const card = e.target.closest('.card-produto');
        const id = card.dataset.id;
        const nome = card.dataset.nome;
        const preco = parseFloat(card.dataset.preco);
        const imagem = card.querySelector('.img-produto').src;

        const itemExistente = carrinho.find(item => item.id === id);

        if (itemExistente) {
            itemExistente.quantidade++;
        } else {
            carrinho.push({ id, nome, preco, imagem, quantidade: 1 });
        }

        salvarEAtualizar();
    });
});

// --- CONTROLES DE QUANTIDADE E REMOÇÃO ---
elItensCarrinho.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    if (!id) return;

    const item = carrinho.find(i => i.id === id);

    if (e.target.classList.contains('btn-aumentar')) {
        item.quantidade++;
    } else if (e.target.classList.contains('btn-diminuir')) {
        item.quantidade--;
        if (item.quantidade === 0) {
            carrinho = carrinho.filter(i => i.id !== id);
        }
    } else if (e.target.classList.contains('btn-remover')) {
        carrinho = carrinho.filter(i => i.id !== id);
    }

    salvarEAtualizar();
});

// --- ATUALIZAR INTERFACE E SALVAR DADOS ---
function salvarEAtualizar() {
    localStorage.setItem('devstore:carrinho', JSON.stringify(carrinho));
    localStorage.setItem('devstore:favoritos', JSON.stringify(favoritos));

    // Atualiza os números vermelhos do cabeçalho
    const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);
    elContadorCarrinho.textContent = totalItens;
    elContadorFavoritos.textContent = favoritos.length;

    // Limpa a lista antes de desenhar na tela
    elItensCarrinho.innerHTML = '';
    let precoTotalGeral = 0;

    // Desenha cada item dentro do menu do carrinho
    carrinho.forEach(item => {
        precoTotalGeral += item.preco * item.quantidade;

        elItensCarrinho.innerHTML += `
            <div class="item-no-carrinho">
                <img src="${item.imagem}" width="50" height="50" style="object-fit: contain;">
                <div class="item-info">
                    <h4>${item.nome}</h4>
                    <span>R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}</span>
                    <div class="controles-qtd">
                        <button class="btn-diminuir" data-id="${item.id}">-</button>
                        <span>${item.quantidade}</span>
                        <button class="btn-aumentar" data-id="${item.id}">+</button>
                    </div>
                </div>
                <button class="btn-remover" data-id="${item.id}">Remover</button>
            </div>
        `;
    });

    elPrecoTotal.textContent = `R$ ${precoTotalGeral.toFixed(2).replace('.', ',')}`;
    atualizarVisualFavoritos();
}

// --- BARRA DE PESQUISA FILTRANDO EM TEMPO REAL ---
elBarraPesquisa.addEventListener('input', (e) => {
    const termoBusca = e.target.value.toLowerCase();

    elCardsProdutos.forEach(card => {
        const nomeProduto = card.dataset.nome.toLowerCase();
        if (nomeProduto.includes(termoBusca)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
});

// --- SISTEMA DE FAVORITOS (Usando coracao.png) ---
document.querySelectorAll('.btn-favorito').forEach(botao => {
    botao.addEventListener('click', (e) => {
        const card = e.target.closest('.card-produto');
        const id = card.dataset.id;

        if (favoritos.includes(id)) {
            favoritos = favoritos.filter(favId => favId !== id);
        } else {
            favoritos.push(id);
        }

        salvarEAtualizar();
    });
});

function atualizarVisualFavoritos() {
    elCardsProdutos.forEach(card => {
        const id = card.dataset.id;
        const imagemCoracao = card.querySelector('.icone-coracao-card');
        if (favoritos.includes(id)) {
            card.classList.add('favoritado');
            imagemCoracao.style.opacity = '1';
            imagemCoracao.style.transform = 'scale(1.2)';
        } else {
            card.classList.remove('favoritado');
            imagemCoracao.style.opacity = '0.4';
            imagemCoracao.style.transform = 'scale(1)';
        }
    });
}

// --- CONTROLE DO MODO ESCURO (Usando lua.png) ---
const aplicarModoEscuro = (ativar) => {
    if (ativar) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
};

btnModoEscuro.addEventListener('click', () => {
    modoEscuro = !modoEscuro;
    localStorage.setItem('devstore:darkmode', modoEscuro);
    aplicarModoEscuro(modoEscuro);
});

// --- INICIALIZAÇÃO AUTOMÁTICA ---
aplicarModoEscuro(modoEscuro);
salvarEAtualizar();
