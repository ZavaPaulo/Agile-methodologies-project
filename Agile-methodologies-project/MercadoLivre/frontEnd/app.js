// Integração HTTP do Marketplace Acadêmico.
// Os dados oficiais e as regras de estoque são mantidos no backend Java.
const API_BASE = "/api";

function escaparHtml(valor) {
  return String(valor == null ? "" : valor).replace(/[&<>"']/g, function (c) {
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}

function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {style:"currency",currency:"BRL"});
}

async function requisicaoApi(caminho, opcoes) {
  opcoes = opcoes || {};
  const configuracao = Object.assign({
    method: "GET",
    credentials: "same-origin",
    headers: {}
  }, opcoes);
  if (configuracao.body) {
    configuracao.headers = Object.assign({"Content-Type":"application/json"}, configuracao.headers);
  }
  const resposta = await fetch(API_BASE + caminho, configuracao);
  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(function () { return {}; });
  if (!resposta.ok) {
    throw new Error(dados.erro || ("Falha na solicitação HTTP " + resposta.status + "."));
  }
  return dados;
}

function listarProdutos(consulta, categoria) {
  const parametros = new URLSearchParams();
  if (consulta) parametros.set("q", consulta);
  if (categoria) parametros.set("categoria", categoria);
  const query = parametros.toString();
  return requisicaoApi("/produtos" + (query ? "?" + query : ""));
}

function buscarPorId(id) {
  return requisicaoApi("/produtos/" + encodeURIComponent(id));
}

function carregarCarrinho() {
  return requisicaoApi("/carrinho");
}

function adicionarAoCarrinho(idProduto, quantidade) {
  return requisicaoApi("/carrinho/itens", {
    method:"POST",
    body:JSON.stringify({idProduto:idProduto, quantidade:quantidade})
  });
}

function atualizarQuantidadeCarrinho(idProduto, quantidade) {
  return requisicaoApi("/carrinho/itens/" + encodeURIComponent(idProduto), {
    method:"PATCH",
    body:JSON.stringify({quantidade:quantidade})
  });
}

function removerDoCarrinho(idProduto) {
  return requisicaoApi("/carrinho/itens/" + encodeURIComponent(idProduto), {method:"DELETE"});
}

function limparCarrinho() {
  return requisicaoApi("/carrinho", {method:"DELETE"});
}

function finalizarCompra(dados) {
  return requisicaoApi("/compras/finalizar", {
    method:"POST",
    body:JSON.stringify(dados)
  });
}

function criarProduto(dados) {
  return requisicaoApi("/produtos", {method:"POST", body:JSON.stringify(dados)});
}

function atualizarProduto(idProduto, dados) {
  return requisicaoApi("/produtos/" + encodeURIComponent(idProduto), {
    method:"PUT",
    body:JSON.stringify(dados)
  });
}

function excluirProduto(idProduto) {
  return requisicaoApi("/produtos/" + encodeURIComponent(idProduto), {method:"DELETE"});
}

function listarPedidos() {
  return requisicaoApi("/pedidos");
}

// ============================================================
//  IMAGENS DOS PRODUTOS  —  É AQUI QUE VOCÊ TROCA AS URLs
// ============================================================
// A imagem de cada produto é escolhida nesta ordem:
//   1) IMAGENS_PRODUTO   -> imagem específica de UM produto (pelo idProduto)
//   2) IMAGENS_CATEGORIA -> imagem padrão da categoria
//   3) IMAGEM_PADRAO     -> usada quando nada acima combina
// Pode usar link da internet (https://...) ou arquivo local
// (ex.: "imagens/mouse.jpg", com a pasta "imagens" dentro de frontEnd).

// 3) Imagem de reserva (também aparece se alguma URL falhar ao carregar)
const IMAGEM_PADRAO = "https://placehold.co/600x600/EEEEEE/555555?text=Produto";

// 2) Uma imagem por categoria (a chave é o nome EXATO da categoria)
const IMAGENS_CATEGORIA = {
  "Periféricos": "https://placehold.co/600x600/EEEEEE/555555?text=Perifericos",
  "Áudio":       "https://placehold.co/600x600/EEEEEE/555555?text=Audio",
  "Monitores":   "https://placehold.co/600x600/EEEEEE/555555?text=Monitores",
  "Móveis":      "https://placehold.co/600x600/EEEEEE/555555?text=Moveis"
};

// 1) Uma imagem por produto (a chave é o idProduto; tem prioridade sobre a categoria)
const IMAGENS_PRODUTO = {
  1: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSm3gacY-xDQRTuAb_7GFsxvHKftZvRCjj3M-0lR0-uUQ&s=10",
  2: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCJgLBjK2GuYP0r_e46Aiyq-oYJBciLI1dNAraz8VCWw&s=10",
  3: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTywFp3_l7bzaY0-44_U1vS0BR2DrdQUEfTdyEatpIv6w&s",
  4: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSKoBaLgCCgcWC9dUw82lz38uOJFTyWW1gtoH2cU4ezDw&s=10",
  5: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtRgF9fh7bI02Oul7F3t0mwFeWhukrCz2VIW3mqFVWgA&s=10"
};

function urlImagem(produto) {
  return IMAGENS_PRODUTO[produto.idProduto] ||
         IMAGENS_CATEGORIA[produto.categoria] ||
         IMAGEM_PADRAO;
} 

// Mantém o nome icone() para não precisar mexer nos HTMLs que já a chamam.
function icone(produto) {
  return '<img src="' + escaparHtml(urlImagem(produto)) + '"' +
    ' alt="' + escaparHtml(produto.nomeProduto) + '" loading="lazy"' +
    ' onerror="this.onerror=null;this.src=\'' + IMAGEM_PADRAO + '\'">';
}

function montarCabecalho(consulta) {
  const topo = document.getElementById("topo");
  if (!topo) return;
  topo.innerHTML =
    '<a class="marca" href="index.html">Marketplace acadêmico' +
      '<small>Somente uma réplica independente</small></a>' +
    '<form class="busca" action="index.html">' +
      '<input name="q" type="search" placeholder="Buscar produtos" aria-label="Buscar produtos">' +
      '<button type="submit" aria-label="Buscar">⌕</button>' +
    '</form>' +
    '<a class="gerenciar-link" href="admin.html">⚙ Gerenciar anúncios</a>' +
    '<a class="carrinho-link" href="carrinho.html">🛒 Carrinho <span class="badge" id="badge"></span></a>' +
    '<div class="aviso-replica">Projeto acadêmico · sem vínculo com o Mercado Livre</div>';
  const campo = topo.querySelector(".busca input");
  if (campo) campo.value = consulta || "";
  atualizarBadge();
}

async function atualizarBadge() {
  const badge = document.getElementById("badge");
  if (!badge) return;
  try {
    const carrinho = await carregarCarrinho();
    const quantidade = (carrinho.itens || []).reduce(function (total, item) {
      return total + item.quantidade;
    }, 0);
    badge.textContent = quantidade > 0 ? String(quantidade) : "";
  } catch (erro) {
    badge.textContent = "";
  }
}

function exibirErro(elemento, erro) {
  if (!elemento) return;
  elemento.textContent = erro && erro.message ? erro.message : String(erro || "Ocorreu um erro.");
  elemento.hidden = false;
}

function comprarAgora(idProduto, quantidade) {
  const destino = new URL("pagamento.html", location.href);
  destino.searchParams.set("produto", idProduto);
  destino.searchParams.set("qtd", quantidade);
  location.href = destino.toString();
}
