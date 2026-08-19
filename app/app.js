// ============================================================
// CONFIGURAÇÃO DAS APIs
// ============================================================

// API PÚBLICA
const API_EXTERNA = "https://dummyjson.com/products";

// API DO SEU SPRING BOOT
const API_INTERNA = "http://localhost:8080/api/produtos";

// URL da API DummyJSON
const URL_API_EXTERNA = 'https://dummyjson.com/products';

async function buscarEFormatarProdutos() {
    try {
        // 1. Faz a requisição para a API externa
        const resposta = await fetch(URL_API_EXTERNA);
        
        // 2. Converte a resposta para JSON
        const dados = await resposta.json();

        // 3. O DummyJSON retorna os produtos dentro de um array chamado "products"
        const listaProdutosAPI = dados.products;

        // 4. Vamos criar uma nova lista formatando os dados exatamente como seu Java espera
        const produtosParaOJava = listaProdutosAPI.map(produto => {
            return {
                titulo: produto.title,            // Mapeia 'title' para 'titulo'
                descricao: produto.description,   // Mapeia 'description' para 'descricao'
                preco: produto.price,             // Mapeia 'price' para 'preco'
                categoria: produto.category,      // Mapeia 'category' para 'categoria'
                imagem: produto.thumbnail         // Usa a 'thumbnail' como a URL da String 'imagem'
            };
        });

        // Mostra no console para você ver como ficou perfeitamente alinhado com seu backend
        console.log("Produtos formatados:", produtosParaOJava);

        // A partir daqui, você pode usar o array 'produtosParaOJava' para 
        // jogar na tela com HTML ou fazer um novo fetch (POST) enviando 
        // esses dados para o seu localhost:8080/produtos

        return produtosParaOJava;

    } catch (erro) {
        console.error("Erro ao buscar dados na API externa:", erro);
    }
}

// Executa a função
buscarEFormatarProdutos();