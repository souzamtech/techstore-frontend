<<<<<<< HEAD
const API_BANCO = "http://localhost:8080/produtos";
const API_EXTERNA = "https://dummyjson.com/products?limit=0";
=======
const API_PRODUTOS = "https://dummyjson.com/products";
const API_SPRING = "http://localhost:8080/produtos"
>>>>>>> 34e880801ae2adb371d63548ee3e823c97524852
const formulario = document.querySelector("#formProduto");
const vitrine = document.querySelector("#vitrine");
const loading = document.querySelector("#loading");
const mensagem = document.querySelector("#mensagem");
const botaoCarregar = document.querySelector("#btnCarregarProdutos");
const botaoCancelar = document.querySelector("#btnCancelar");
const tituloFormulario = document.querySelector("#tituloFormulario");
let produtos = [];
let produtoEmEdicao = null;

function escaparHtml(valor = "") {
  const elemento = document.createElement("span");
  elemento.textContent = valor;
  return elemento.innerHTML;
}

function exibirMensagem(texto, tipo = "success") {
  mensagem.textContent = texto;
  mensagem.className = `alert alert-${tipo}`;
}

function setCarregando(ativo) {
  loading.classList.toggle("d-none", !ativo);
  botaoCarregar.disabled = ativo;
}

function normalizarProdutoBanco(produto) {
  return {
    id: produto.id,
    title: produto.titulo,
    description: produto.descricao,
    price: produto.preco,
    category: produto.categoria,
    thumbnail: produto.imagem
  };
}

function paraProdutoBanco(produto) {
  return {
    titulo: produto.title,
    descricao: produto.description,
    preco: Number(produto.price),
    categoria: produto.category,
    imagem: produto.thumbnail || ""
  };
}

function renderizarProdutos() {
  if (!produtos.length) {
    vitrine.innerHTML = '<p class="col-12 text-center text-secondary py-5 mb-0">Nenhum produto salvo no banco.</p>';
    return;
  }

  vitrine.innerHTML = produtos.map(({ id, title, description, price, category, thumbnail }) => `
    <article class="col">
      <div class="card produto-card h-100 shadow-sm border-0">
        <img class="card-img-top produto-imagem" src="${escaparHtml(thumbnail || "https://dummyjson.com/image/400x300/f8fafc/6c757d?text=Sem+imagem")}" alt="${escaparHtml(title)}">
        <div class="card-body d-flex flex-column">
          <span class="badge text-bg-light align-self-start mb-2">${escaparHtml(category)}</span>
          <h3 class="h5 card-title">${escaparHtml(title)}</h3>
          <p class="card-text text-secondary small">${escaparHtml(description)}</p>
          <strong class="mt-auto mb-3">US$ ${Number(price).toFixed(2)}</strong>
          <div class="d-flex gap-2">
            <button class="btn btn-sm btn-outline-primary flex-fill" data-acao="editar" data-id="${id}" type="button">Editar</button>
            <button class="btn btn-sm btn-outline-danger flex-fill" data-acao="excluir" data-id="${id}" type="button">Excluir</button>
          </div>
        </div>
      </div>
    </article>`).join("");
}

async function requisitar(url, opcoes) {
  const resposta = await fetch(url, opcoes);
  if (!resposta.ok) throw new Error(`A requisição falhou (${resposta.status}).`);
  return resposta.status === 204 ? null : resposta.json();
}

async function carregarProdutosDoBanco() {
  const produtosDoBanco = await requisitar(API_BANCO);
  produtos = produtosDoBanco.map(normalizarProdutoBanco);
  renderizarProdutos();
}

async function importarProdutosDaApi() {
  setCarregando(true);
  mensagem.className = "alert d-none";

  try {
    const { products: produtosExternos } = await requisitar(API_EXTERNA);
    const produtosExistentes = await requisitar(API_BANCO);
    const chavesExistentes = new Set(
      produtosExistentes.map(({ titulo, categoria }) => `${titulo}::${categoria}`)
    );
    const novosProdutos = produtosExternos.filter(produto =>
      !chavesExistentes.has(`${produto.title}::${produto.category}`)
    );

    for (const produto of novosProdutos) {
      await requisitar(API_BANCO, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paraProdutoBanco(produto))
      });
    }

    await carregarProdutosDoBanco();
    exibirMensagem(
      novosProdutos.length
        ? `${novosProdutos.length} produto(s) da API foram salvos no banco.`
        : "Todos os produtos da API já estão salvos no banco."
    );
  } catch (erro) {
    exibirMensagem("Não foi possível importar os produtos para o banco.", "danger");
    console.error(erro);
  } finally {
    setCarregando(false);
  }
}

function cancelarEdicao() {
  produtoEmEdicao = null;
  formulario.reset();
  tituloFormulario.textContent = "Cadastrar produto";
  botaoCancelar.classList.add("d-none");
}

function iniciarEdicao(id) {
  const produto = produtos.find(item => item.id === id);
  if (!produto) return;

  produtoEmEdicao = produto;
  formulario.elements.title.value = produto.title;
  formulario.elements.price.value = produto.price;
  formulario.elements.category.value = produto.category;
  formulario.elements.description.value = produto.description;
  formulario.elements.thumbnail.value = produto.thumbnail || "";
  tituloFormulario.textContent = "Editar produto";
  botaoCancelar.classList.remove("d-none");
  formulario.scrollIntoView({ behavior: "smooth", block: "center" });
}

async function salvarProduto(evento) {
  evento.preventDefault();
  const dados = Object.fromEntries(new FormData(formulario));

  try {
    if (produtoEmEdicao) {
      await requisitar(`${API_BANCO}/${produtoEmEdicao.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paraProdutoBanco(dados))
      });
      exibirMensagem("Produto atualizado no banco com sucesso.");
    } else {
      await requisitar(API_BANCO, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paraProdutoBanco(dados))
      });
      exibirMensagem("Produto salvo no banco com sucesso.");
    }

    cancelarEdicao();
    await carregarProdutosDoBanco();
  } catch (erro) {
    exibirMensagem("Não foi possível salvar o produto no banco.", "danger");
    console.error(erro);
  }
}

async function excluirProduto(id) {
  if (!window.confirm("Deseja excluir este produto do banco?")) return;

  try {
    await requisitar(`${API_BANCO}/${id}`, { method: "DELETE" });
    await carregarProdutosDoBanco();
    exibirMensagem("Produto excluído do banco com sucesso.");
  } catch (erro) {
    exibirMensagem("Não foi possível excluir o produto do banco.", "danger");
    console.error(erro);
  }
}

formulario.addEventListener("submit", salvarProduto);
botaoCarregar.addEventListener("click", importarProdutosDaApi);
botaoCancelar.addEventListener("click", cancelarEdicao);
vitrine.addEventListener("click", ({ target }) => {
  const botao = target.closest("button[data-acao]");
  if (!botao) return;

  const id = Number(botao.dataset.id);
  if (botao.dataset.acao === "editar") iniciarEdicao(id);
  if (botao.dataset.acao === "excluir") excluirProduto(id);
});

carregarProdutosDoBanco().catch(erro => {
  exibirMensagem("Não foi possível carregar os produtos do banco. Verifique se o backend está ligado.", "danger");
  console.error(erro);
});