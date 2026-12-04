import java.util.concurrent.atomic.AtomicInteger;
import java.io.Serializable;

public class Produto implements Serializable {
    //Atributos do produto
    private String nomeProduto;
    private String detalheProduto;
    private double valor;
    private int quantidadeDisponivel;
    private final int idProduto;
    private String categoria;
    private String imagemUrl; // opcional (http/https); null = usar imagem padrão
    private static final long serialVersionUID = 1L;

    //Construtor do produto
    public Produto(String nomeProduto, String detalheProduto, double valor, int quantidadeDisponivel, String categoria) {
        setNomeProduto(nomeProduto);
        setDetalheProduto(detalheProduto);
        setValor(valor);
        setQuantidadeDisponivel(quantidadeDisponivel);
        setCategoria(categoria);
        this.idProduto = proximoId.getAndIncrement();
    }

    // Construtor com imagem (URL opcional)
    public Produto(String nomeProduto, String detalheProduto, double valor, int quantidadeDisponivel,
                   String categoria, String imagemUrl) {
        this(nomeProduto, detalheProduto, valor, quantidadeDisponivel, categoria);
        setImagemUrl(imagemUrl);
    }

    private static final AtomicInteger proximoId = new AtomicInteger(1);

    //GETTERS & SETTERS
    public String getNomeProduto() {
        return nomeProduto;
    }
    public void setNomeProduto(String nomeProduto) {
        if (nomeProduto == null || nomeProduto.isBlank()) {
            throw new IllegalArgumentException(
                    "O nome do produto não pode ser vazio!"
            );
        }
        this.nomeProduto = nomeProduto.trim();
    }

    public String getDetalheProduto() {
        return detalheProduto;
    }
    public void setDetalheProduto(String detalheProduto) {
        if (detalheProduto == null || detalheProduto.isBlank()) {
            throw new IllegalArgumentException(
                    "A descrição do produto não pode ser vazia!"
            );
        }
        this.detalheProduto = detalheProduto.trim();
    }

    public double getValor() {
        return valor;
    }
    public void setValor(double valor) {
        if (!Double.isFinite(valor) || valor <= 0) {
            throw new IllegalArgumentException(
                    "O valor do produto deve ser positivo e finito!"
            );
        }
        this.valor = valor;
    }

    public int getQuantidadeDisponivel() {
        return quantidadeDisponivel;
    }
    public void setQuantidadeDisponivel(int quantidadeDisponivel) {
        if (quantidadeDisponivel < 0) {
            throw new IllegalArgumentException(
                    "O estoque não pode ser negativo!"
            );
        }
        this.quantidadeDisponivel = quantidadeDisponivel;
    }

    public String getCategoria() {
        return categoria;
    }
    public void setCategoria(String categoria) {
        if (categoria == null || categoria.isBlank()) {
            throw new IllegalArgumentException(
                    "A categoria do produto não pode estar vazia!"
            );
        }

        this.categoria = categoria;
    }

    public String getImagemUrl() {
        return imagemUrl;
    }
    /**
     * Define a imagem do produto por URL. Vazio/nulo remove a imagem (volta ao padrão).
     * Só aceita endereços http:// ou https:// válidos.
     */
    public void setImagemUrl(String imagemUrl) {
        if (imagemUrl == null || imagemUrl.isBlank()) {
            this.imagemUrl = null;
            return;
        }
        String url = imagemUrl.trim();
        if (url.length() > 2000) {
            throw new IllegalArgumentException("A URL da imagem é muito longa!");
        }
        try {
            java.net.URI uri = new java.net.URI(url);
            String esquema = uri.getScheme();
            if (esquema == null
                    || !(esquema.equalsIgnoreCase("http") || esquema.equalsIgnoreCase("https"))
                    || uri.getHost() == null) {
                throw new IllegalArgumentException("A URL da imagem deve começar com http:// ou https://");
            }
        } catch (java.net.URISyntaxException erro) {
            throw new IllegalArgumentException("A URL da imagem é inválida!");
        }
        this.imagemUrl = url;
    }

    public int getIdProduto() {
        return idProduto;
    }

    @Override
    public String toString() {
        return "Produto: " + nomeProduto +
                "\nID: " + idProduto +
                "\nDescrição: '" + detalheProduto + '\'' +
                "\nValor: R$ " + valor +
                "\nEstoque: " + quantidadeDisponivel +
                "\nCategoria: " + categoria +
                "\nEsgotado: " + estaEsgotado();
    }

    //Metodos do produto
    // Realiza a compra e informa se ela foi bem-sucedida
    public boolean comprar(int quantidadeComprada) {
        if (quantidadeComprada <= 0) {
            return false;
        }
        if (quantidadeComprada > quantidadeDisponivel) {
            return false;
        }
        quantidadeDisponivel -= quantidadeComprada;
        return true;
    }

    //Verifica se o produto está esgotado
    public boolean estaEsgotado() {
        return quantidadeDisponivel == 0;
    }

    // Calcula o valor total de uma quantidade de produtos
    public double calcularSubtotal(int quantidade) {
        if (quantidade <= 0) {
            throw new IllegalArgumentException(
                    "A quantidade deve ser maior que zero!"
            );
        }
        return valor * quantidade;
    }

    //Adicionar produtos no estoque
    public void adicionarEstoque(int quantidade) {
        if (quantidade <= 0) {
            throw new IllegalArgumentException(
                    "A quantidade adicionada deve ser maior que zero!"
            );
        }
        if (quantidade > Integer.MAX_VALUE - quantidadeDisponivel) {
            throw new IllegalArgumentException(
                    "A quantidade total ultrapassa o limite permitido!"
            );
        }
        quantidadeDisponivel += quantidade;
    }

    //Apresentar o produto
    public void apresentarProduto() {
        System.out.println("= = = = = = = = = = = = =");
        System.out.println(toString());
        System.out.println();
    }
}