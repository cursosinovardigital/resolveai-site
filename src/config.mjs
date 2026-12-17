// =====================================================================
//  CONFIGURAÇÃO DA LOJA — tudo o que o Víctor ainda precisa confirmar
//  está aqui, marcado com  >>> TROCAR AQUI <<<
//  Depois de trocar, rode:  node src/build.mjs
// =====================================================================

export const loja = {
  nome: 'ResolveAí',
  slogan: 'Acessórios que resolvem',
  assinatura: 'Quebrou, faltou? Resolve aí.',
  cidade: 'Guarulhos/SP',
  email: 'loja.resolveai@outlook.com',

  // >>> TROCAR AQUI <<<  WhatsApp da loja, só números, com DDI e DDD.
  // Exemplo de formato: '5511900000000'. Enquanto estiver vazio, os botões
  // "Comprar" apontam para um aviso de "WhatsApp não configurado".
  whatsapp: '5511919912900', // (11) 91991-2900

  // >>> TROCAR AQUI <<<  Chave Pix da loja (aparece em "Como funciona").
  // Vazio = o site diz que a chave é enviada no WhatsApp ao fechar o pedido.
  pix: '',

  // >>> TROCAR AQUI <<<  Regra de frete e prazo, do jeito que deve aparecer no site.
  // Vazio = o site diz que frete e prazo são informados no WhatsApp, pelo CEP.
  frete: '',

  // >>> TROCAR AQUI <<<  Política de troca e devolução.
  // Vazio = a seção não aparece.
  trocas: '',

  // >>> TROCAR AQUI <<<  Domínio próprio, quando for comprado (ex.: 'resolveai.com.br').
  // Usado nos links de compartilhamento (Open Graph) e no arquivo CNAME.
  dominio: '',

  redes: [
    { id: 'instagram', nome: 'Instagram', usuario: '@resolveai.store', url: 'https://www.instagram.com/resolveai.store/' },
    { id: 'tiktok', nome: 'TikTok', usuario: '@loja.resolveai', url: 'https://www.tiktok.com/@loja.resolveai' },
    { id: 'youtube', nome: 'YouTube', usuario: '@loja.resolveai', url: 'https://www.youtube.com/@loja.resolveai' },
    // >>> TROCAR AQUI <<<  Link da página ResolveAí no Facebook (não estava no kit).
    { id: 'facebook', nome: 'Facebook', usuario: 'Página ResolveAí', url: '' },
  ],
  mercadoLivre: 'https://www.mercadolivre.com.br/pagina/vlkzthkw',
};
