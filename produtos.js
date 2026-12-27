/* =====================================================================
   KAUAN SHOES: ESTE É O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR
   =====================================================================
   COMO TROCAR UM PRODUTO
   1. Coloque a foto na pasta "fotos" (quadrada, uns 800 x 800, JPG).
      Nome do arquivo sem espaço e sem acento. Ex.: tenis-x-preto.jpg
   2. Lá embaixo, em PRODUTOS, troque o texto entre aspas.
   3. Para criar outro produto, copie um bloco inteiro, de { até },
      e cole logo depois. Para tirar um produto, apague o bloco.

   CAMPOS DE CADA PRODUTO
   nome          Nome que aparece na loja (não repita o mesmo nome).
   categoria     "Padrão", "Premium", "Infantil", "Chinelos" ou "Meias".
   preco         Preço CHEIO, com ponto no lugar da vírgula: 299.90
   descricao     Uma frase curta. Pode deixar "".
   descontoPix   Opcional. Só use se este produto tiver MAIS que o
                 desconto padrão do Pix. Ex.: descontoPix: 15
   destaque      Opcional. destaque: true coloca o produto na faixa
                 "Em destaque" do início.
   cores         Lista de cores. Cada cor tem:
       nome      Nome da cor.
       variante  Opcional. Agrupa as cores (ex.: "Cano baixo").
       foto      Caminho da foto daquela cor.
       maisFotos Opcional. Outros ângulos: ["fotos/x2.jpg", "fotos/x3.jpg"]
       numeros   Números que existem NAQUELA cor. Pode ser 38 ou,
                 para meia e chinelo, faixa entre aspas: "39 a 43".
   ===================================================================== */

const LOJA = {
  nome: "Kauan Shoes",
  whatsapp: "5515988072102",      // 55 + DDD + número, só dígitos
  // Endereço do site publicado, usado no link das fotos do pedido.
  // Pode deixar "" que o site descobre sozinho.
  endereco: "",
  // Aviso acima dos produtos. Quando colocar os produtos reais, deixe "".
  aviso: "Catálogo de demonstração: produtos, fotos e preços são exemplos."
};

// Banners grandes do início (passam sozinhos). Pode ter 1, 2, 3 ou mais.
//   tom      "preto" ou "claro" (cor do fundo)
//   foto     fica melhor sem fundo (PNG ou WEBP transparente)
//   produto  nome igual ao da lista PRODUTOS, ou "" para levar à coleção
const BANNERS = [
  { tom: "preto", titulo: "Seu próximo tênis está aqui.", texto: "Peça hoje e receba em cerca de 5 dias.", botao: "Ver a coleção", foto: "fotos/banner-corrida.webp", produto: "" },
  { tom: "claro", titulo: "Cano alto ou cano baixo?", texto: "O Casual Modelo F vem nos dois.", botao: "Escolher o meu", foto: "fotos/banner-cano-alto.webp", produto: "Tênis Casual Modelo F" },
  { tom: "preto", titulo: "15% off no Pix.", texto: "Só no Corrida Modelo G.", botao: "Ver o modelo", foto: "fotos/cat-premium.webp", produto: "Tênis Corrida Modelo G" }
];

// Fotos dos blocos de categoria no início (também sem fundo).
const FOTOS_CATEGORIAS = {
  "Premium":  "fotos/banner-preto-total.webp",
  "Padrão":   "fotos/cat-padrao.webp",
  "Infantil": "fotos/cat-infantil.webp",
  "Chinelos": "fotos/cat-chinelos.webp",
  "Meias":    "fotos/cat-meias.webp"
};

// Formas de pagamento. "desconto" é a % tirada do preço cheio.
const PAGAMENTOS = [
  { id: "pix", nome: "Pix",       parcelas: 1, desconto: 10 },
  { id: "1x",  nome: "Cartão 1x", parcelas: 1, desconto: 8 },
  { id: "2x",  nome: "Cartão 2x", parcelas: 2, desconto: 6 },
  { id: "3x",  nome: "Cartão 3x", parcelas: 3, desconto: 4 },
  { id: "4x",  nome: "Cartão 4x", parcelas: 4, desconto: 2 },
  { id: "5x",  nome: "Cartão 5x", parcelas: 5, desconto: 0 }
];

const PRODUTOS = [
  {
    nome: "Tênis Corrida Modelo A",
    categoria: "Premium",
    destaque: true,
    preco: 389.90,
    descricao: "Leve e macio, para treinar ou usar o dia todo.",
    cores: [
      { nome: "Preto",    foto: "fotos/corrida-a-preto.jpg", maisFotos: ["fotos/corrida-a-preto-bico.jpg", "fotos/corrida-a-preto-calcanhar.jpg"], numeros: [38, 39, 40, 41, 42, 43] },
      { nome: "Branco",   foto: "fotos/corrida-a-branco.jpg", maisFotos: ["fotos/corrida-a-branco-bico.jpg", "fotos/corrida-a-branco-calcanhar.jpg"], numeros: [37, 38, 39, 40, 41] },
      { nome: "Azul",     foto: "fotos/corrida-a-azul.jpg", maisFotos: ["fotos/corrida-a-azul-bico.jpg", "fotos/corrida-a-azul-calcanhar.jpg"], numeros: [39, 40, 42, 43, 44] },
      { nome: "Vermelho", foto: "fotos/corrida-a-vermelho.jpg", maisFotos: ["fotos/corrida-a-vermelho-bico.jpg", "fotos/corrida-a-vermelho-calcanhar.jpg"], numeros: [40, 41, 42] }
    ]
  },
  {
    nome: "Tênis Casual Modelo B",
    categoria: "Padrão",
    preco: 249.90,
    descricao: "Combina com tudo, do trabalho ao passeio.",
    cores: [
      { nome: "Preto",  foto: "fotos/casual-b-preto.jpg",  numeros: [36, 37, 38, 39, 40, 41, 42] },
      { nome: "Branco", foto: "fotos/casual-b-branco.jpg", numeros: [34, 35, 36, 37, 38, 39] },
      { nome: "Bege",   foto: "fotos/casual-b-bege.jpg",   numeros: [35, 36, 37, 38] }
    ]
  },
  {
    // Exemplo de produto com VARIANTES (as cores aparecem agrupadas)
    nome: "Tênis Casual Modelo F",
    categoria: "Padrão",
    destaque: true,
    preco: 279.90,
    descricao: "O mesmo tênis em duas alturas de cano.",
    cores: [
      { nome: "Preto",    variante: "Cano baixo", foto: "fotos/casual-f-baixo-preto.jpg",   numeros: [37, 38, 39, 40, 41, 42] },
      { nome: "Branco",   variante: "Cano baixo", foto: "fotos/casual-f-baixo-branco.jpg",  numeros: [35, 36, 37, 38] },
      { nome: "Verde",    variante: "Cano baixo", foto: "fotos/casual-f-baixo-verde.jpg",   numeros: [39, 40, 41] },
      { nome: "Preto",    variante: "Cano alto",  foto: "fotos/casual-f-alto-preto.jpg",    numeros: [38, 39, 40, 41, 42, 43] },
      { nome: "Branco",   variante: "Cano alto",  foto: "fotos/casual-f-alto-branco.jpg",   numeros: [36, 37, 38, 39] },
      { nome: "Vermelho", variante: "Cano alto",  foto: "fotos/casual-f-alto-vermelho.jpg", numeros: [37, 38, 39, 40] }
    ]
  },
  {
    // Exemplo de produto com desconto MAIOR no Pix
    nome: "Tênis Corrida Modelo G",
    categoria: "Premium",
    destaque: true,
    preco: 449.90,
    descontoPix: 15,
    descricao: "Solado alto, para quem quer mais amortecimento.",
    cores: [
      { nome: "Cinza",       foto: "fotos/corrida-g-cinza.jpg",      numeros: [38, 39, 40, 41, 42] },
      { nome: "Verde",       foto: "fotos/corrida-g-verde.jpg",      numeros: [39, 40, 41, 42, 43, 44] },
      { nome: "Preto total", foto: "fotos/corrida-g-pretototal.jpg", numeros: [37, 38, 39, 40, 41] }
    ]
  },
  {
    nome: "Tênis Infantil Modelo D",
    categoria: "Infantil",
    destaque: true,
    preco: 189.90,
    descricao: "Fecha com velcro: a criança calça sozinha.",
    cores: [
      { nome: "Azul",  foto: "fotos/infantil-d-azul.jpg",  numeros: [25, 26, 27, 28, 29, 30] },
      { nome: "Rosa",  foto: "fotos/infantil-d-rosa.jpg",  numeros: [24, 25, 26, 27, 28] },
      { nome: "Preto", foto: "fotos/infantil-d-preto.jpg", numeros: [27, 28, 29, 30, 31, 32] }
    ]
  },
  {
    nome: "Tênis Infantil Modelo I",
    categoria: "Infantil",
    preco: 199.90,
    descricao: "Modelo de cadarço para a escola e o fim de semana.",
    cores: [
      { nome: "Vermelho", foto: "fotos/infantil-i-vermelho.jpg", numeros: [28, 29, 30, 31, 32, 33] },
      { nome: "Branco",   foto: "fotos/infantil-i-branco.jpg",   numeros: [29, 30, 31, 32] }
    ]
  },
  {
    nome: "Chinelo Slide Modelo C",
    categoria: "Chinelos",
    destaque: true,
    preco: 119.90,
    descricao: "Tira larga e palmilha macia.",
    cores: [
      { nome: "Preto",  foto: "fotos/slide-c-preto.jpg",  numeros: ["37/38", "39/40", "41/42", "43/44"] },
      { nome: "Branco", foto: "fotos/slide-c-branco.jpg", numeros: ["35/36", "37/38", "39/40"] },
      { nome: "Cinza",  foto: "fotos/slide-c-cinza.jpg",  numeros: ["39/40", "41/42"] }
    ]
  },
  {
    nome: "Chinelo de Dedo Modelo H",
    categoria: "Chinelos",
    preco: 69.90,
    descricao: "O básico do dia a dia.",
    cores: [
      { nome: "Preto", foto: "fotos/chinelo-h-preto.jpg", numeros: ["37/38", "39/40", "41/42", "43/44"] },
      { nome: "Azul",  foto: "fotos/chinelo-h-azul.jpg",  numeros: ["39/40", "41/42"] },
      { nome: "Rosa",  foto: "fotos/chinelo-h-rosa.jpg",  numeros: ["33/34", "35/36", "37/38"] }
    ]
  },
  {
    // Meias também aparecem como adicional na página dos calçados
    nome: "Meia Esportiva Modelo E",
    categoria: "Meias",
    preco: 29.90,
    descricao: "Cano alto. Vendida junto com um calçado.",
    cores: [
      { nome: "Preto",  foto: "fotos/meia-e-preto.jpg",  numeros: ["34 a 38", "39 a 43"] },
      { nome: "Branco", foto: "fotos/meia-e-branco.jpg", numeros: ["34 a 38", "39 a 43"] },
      { nome: "Cinza",  foto: "fotos/meia-e-cinza.jpg",  numeros: ["39 a 43"] }
    ]
  },
  {
    nome: "Meia Cano Curto Modelo J",
    categoria: "Meias",
    preco: 24.90,
    descricao: "Cano curto. Vendida junto com um calçado.",
    cores: [
      { nome: "Preto",  foto: "fotos/meia-j-preto.jpg",  numeros: ["25 a 33", "34 a 38", "39 a 43"] },
      { nome: "Branco", foto: "fotos/meia-j-branco.jpg", numeros: ["25 a 33", "34 a 38"] }
    ]
  }
];
