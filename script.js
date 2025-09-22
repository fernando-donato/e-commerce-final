const listaProdutos = document.getElementById('listaProdutos');
const itensCarrinho = document.getElementById('itensCarrinho');
const totalEl = document.getElementById('total');
const buscar = document.getElementById('buscar');
const categoriaFiltro = document.getElementById('categoriaFiltro');
const ordenar = document.getElementById('ordenar');
const status = document.getElementById('status');
const precoMin = document.getElementById('precoMin');
const precoMax = document.getElementById('precoMax');

let produtos = [];
let carrinho = {};

// Carregar produtos da API
async function carregarProdutos() {
  const res = await fetch('https://fakestoreapi.com/products');
  let data = await res.json();
  produtos = data.slice(0, 10); // máximo 10
  preencherCategorias(produtos);
  exibirProdutos(produtos);
}

function preencherCategorias(lista) {
  const categorias = [...new Set(lista.map((p) => p.category))];
  categorias.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    categoriaFiltro.appendChild(opt);
  });
}

function exibirProdutos(lista) {
  listaProdutos.innerHTML = '';
  lista.forEach((prod) => {
    const div = document.createElement('div');
    div.className = 'produto';
    div.innerHTML = `
      <img src="${prod.image}" alt="${prod.title}">
      <h3>${prod.title}</h3>
      <p>Categoria: ${prod.category}</p>
      <p>Preço: R$ ${prod.price.toFixed(2)}</p>
      <button onclick="adicionarAoCarrinho(${prod.id})">Adicionar</button>
    `;
    listaProdutos.appendChild(div);
  });
}

function atualizarCarrinho() {
  itensCarrinho.innerHTML = '';
  let total = 0;
  for (let id in carrinho) {
    const item = carrinho[id];
    total += item.quantidade * item.preco;
    const div = document.createElement('div');
    div.className = 'carrinho-item';
    div.innerHTML = `
      <span>${item.nome}</span>
      <div class="quantidade">
        <button onclick="alterarQuantidade(${id}, -1)">-</button>
        <span>${item.quantidade}</span>
        <button onclick="alterarQuantidade(${id}, 1)">+</button>
      </div>
      <span>R$ ${(item.quantidade * item.preco).toFixed(2)}</span>
    `;
    itensCarrinho.appendChild(div);
  }
  totalEl.textContent = 'Total: R$ ' + total.toFixed(2);
}

function adicionarAoCarrinho(id) {
  const produto = produtos.find((p) => p.id === id);
  if (!carrinho[id]) {
    carrinho[id] = {
      nome: produto.title,
      preco: produto.price,
      quantidade: 1,
    };
  } else {
    carrinho[id].quantidade++;
  }
  atualizarCarrinho();
}

function alterarQuantidade(id, delta) {
  carrinho[id].quantidade += delta;
  if (carrinho[id].quantidade <= 0) {
    delete carrinho[id];
  }
  atualizarCarrinho();
}

// Filtros
function aplicarFiltros() {
  let filtrados = [...produtos];

  if (buscar.value) {
    filtrados = filtrados.filter((p) =>
      p.title.toLowerCase().includes(buscar.value.toLowerCase()),
    );
  }

  if (categoriaFiltro.value) {
    filtrados = filtrados.filter((p) => p.category === categoriaFiltro.value);
  }

  if (precoMin.value) {
    filtrados = filtrados.filter((p) => p.price >= parseFloat(precoMin.value));
  }

  if (precoMax.value) {
    filtrados = filtrados.filter((p) => p.price <= parseFloat(precoMax.value));
  }

  if (ordenar.value === 'precoAsc') {
    filtrados.sort((a, b) => a.price - b.price);
  } else if (ordenar.value === 'precoDesc') {
    filtrados.sort((a, b) => b.price - a.price);
  }

  exibirProdutos(filtrados);
}

buscar.addEventListener('input', aplicarFiltros);
categoriaFiltro.addEventListener('change', aplicarFiltros);
ordenar.addEventListener('change', aplicarFiltros);
status.addEventListener('change', aplicarFiltros);
precoMin.addEventListener('input', aplicarFiltros);
precoMax.addEventListener('input', aplicarFiltros);

carregarProdutos();
