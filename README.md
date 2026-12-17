# ResolveAí — site da loja

Loja própria da ResolveAí (Guarulhos/SP): **acessórios que resolvem**. O site é estático, leve e não depende de servidor, plataforma de loja nem banco de dados.

- **Produtos da casa** (venda direta): carregador turbo 30W + cabo 60W, utensílios de silicone, copo térmico inox 1,2L, luminárias LED com sensor. O botão "Comprar" abre o WhatsApp com produto, quantidade e preço na mensagem.
- **Achados Shopee** (afiliado): mop giratório, espremedor elétrico e picador elétrico, com o link de afiliado oficial. Na página fica claro que a compra fecha na Shopee.
- Página própria para cada produto, com galeria de fotos reais, preço, quantidade, barra de compra fixa no celular e dados estruturados (Google).

## Antes de publicar: TROCAR AQUI

Tudo o que falta confirmar está num arquivo só: **`src/config.mjs`**, com cada item marcado com `>>> TROCAR AQUI <<<`.

| Item | Enquanto estiver vazio |
|---|---|
| WhatsApp da loja | Os botões "Comprar" mostram o aviso "WhatsApp ainda não configurado" e não abrem nenhum número |
| Chave Pix | O site diz que a chave vai na conversa do WhatsApp |
| Frete e prazo | O site diz que são calculados pelo CEP e informados no WhatsApp |
| Política de troca | A seção não aparece |
| Link do Facebook | O cartão do Facebook aparece sem link |
| Domínio próprio | O site funciona com links relativos; o domínio é usado no compartilhamento e no arquivo `CNAME` |

Depois de editar, gere o site de novo:

```bash
node src/build.mjs
```

Preços, nomes, benefícios e links de afiliado ficam em `src/produtos.json`.

## Ver no computador

```bash
npx serve .        # ou: python -m http.server
```

Abra o endereço que aparecer (por exemplo, http://localhost:3000).

## Publicar (só depois da aprovação do Víctor)

O site pode ir para o **GitHub Pages**: em *Settings → Pages*, escolha *Deploy from a branch*, a branch `main` e a pasta `/ (root)`.

**Domínio próprio** (quando a loja bater R$ 200 em vendas):
1. Preencha `dominio` em `src/config.mjs` (ex.: `resolveai.com.br`) e rode `node src/build.mjs`. Isso cria o arquivo `CNAME`.
2. No registro do domínio, aponte um `CNAME` do `www` para `cursosinovardigital.github.io` e os registros `A` do domínio raiz para os IPs do GitHub Pages.
3. Em *Settings → Pages*, informe o domínio e marque *Enforce HTTPS*.

## Estrutura

```
index.html                página inicial (gerada)
produto/*.html            uma página por produto (gerada)
assets/css/site.css       visual: verde #072018 → #0D3B2B e laranja #FF7A1A
assets/js/site.js         animações, galeria, quantidade, menu do celular
assets/img/               fotos reais do kit, otimizadas em WebP
assets/fonts/             Plus Jakarta Sans e Inter, servidas pelo próprio site
src/config.mjs            >>> TROCAR AQUI <<<
src/produtos.json         produtos, preços e links
src/build.mjs             gerador das páginas
```

## Regras da marca seguidas

- Foto de produto é sempre a foto real do kit; nada gerado por IA no lugar do produto.
- Nenhum depoimento, avaliação, estoque, desconto, prazo, frete grátis ou garantia que não esteja no kit.
- Preços e links de afiliado conferidos com o `00-LEIA-PRIMEIRO.md` do kit.
- Cabeçalho branco com a logo preta; corpo no verde e laranja da marca.
- Sem vídeo pesado embutido: a página de produto leva para as demonstrações no TikTok e no Instagram.
