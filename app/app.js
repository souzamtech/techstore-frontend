const API_PRODUTOS = "https://dummyjson.com/products";
const API_SPRING = "http://localhost:8080/produtos"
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

function renderizarProdutos() {
  if (!produtos.length) {
    vitrine.innerHTML = '<p class="col-12 text-center text-secondary py-5 mb-0">Nenhum produto disponível.</p>';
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
  if (!resposta.ok) throw new Error("A API retornou um erro.");
  return resposta.json();
}

async function carregarProdutos() {
  setCarregando(true);
  mensagem.className = "alert d-none";

  try {
    const { products } = await requisitar(`${API_PRODUTOS}?limit=12`);
    produtos = products;
    renderizarProdutos();
  } catch (erro) {
    exibirMensagem("Não foi possível carregar os produtos.", "danger");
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
  dados.price = Number(dados.price);

  try {
    if (produtoEmEdicao) {
      const atualizado = await requisitar(`${API_PRODUTOS}/${produtoEmEdicao.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
      });
      produtos = produtos.map(item => item.id === produtoEmEdicao.id ? { ...item, ...atualizado, ...dados } : item);
      exibirMensagem("Produto atualizado com sucesso.");
    } else {
      const criado = await requisitar(`${API_PRODUTOS}/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
      });
      produtos.unshift({ ...dados, ...criado, thumbnail: dados.thumbnail });
      exibirMensagem("Produto criado com sucesso.");
    }

    cancelarEdicao();
    renderizarProdutos();
  } catch (erro) {
    exibirMensagem("Não foi possível salvar o produto.", "danger");
    console.error(erro);
  }
}

async function excluirProduto(id) {
  if (!window.confirm("Deseja excluir este produto?")) return;

  try {
    await requisitar(`${API_PRODUTOS}/${id}`, { method: "DELETE" });
    produtos = produtos.filter(produto => produto.id !== id);
    renderizarProdutos();
    exibirMensagem("Produto excluído com sucesso.");
  } catch (erro) {
    exibirMensagem("Não foi possível excluir o produto.", "danger");
    console.error(erro);
  }
}

formulario.addEventListener("submit", salvarProduto);
botaoCarregar.addEventListener("click", carregarProdutos);
botaoCancelar.addEventListener("click", cancelarEdicao);
vitrine.addEventListener("click", ({ target }) => {
  const botao = target.closest("button[data-acao]");
  if (!botao) return;

  const id = Number(botao.dataset.id);
  if (botao.dataset.acao === "editar") iniciarEdicao(id);
  if (botao.dataset.acao === "excluir") excluirProduto(id);
});

carregarProdutos();
