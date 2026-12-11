// React-safe 3D Flipbook Planner Menu Engine (extracted from feature/cardapio-planner-3d)

export interface PlannerBrand {
  name: string;
  tagline: string;
  subtitle: string;
  slogan: string;
  address: string;
  phone: string;
  logoUrl: string;
  wordmarkUrl: string;
  siteUrl: string;
}

export interface PlannerItem {
  num: string;
  name: string;
  price: string;
  sizes?: string;
  desc: string;
  img: string;
  fallback: string;
  isCutout?: boolean;
}

export interface PlannerGroup {
  name: string;
  items: PlannerItem[];
}

export interface PlannerSpread {
  id: string;
  spreadNumber: string;
  title: string;
  shortTitle: string;
  scriptWord: string;
  galleryScript: string;
  cornerIcon?: string;
  fillerKicker: string;
  fillerText: string;
  groups: PlannerGroup[];
}

const AROMA_BRAND: PlannerBrand = {
  "name": "Aroma",
  "tagline": "Experiência Gourmet • Sabores Artesanais",
  "subtitle": "Caffè & Patisserie",
  "slogan": "Feito na hora, do grão ao forno.",
  "address": "Rua das Flores, 120",
  "phone": "(11) 98765-4321",
  "logoUrl": "./assets/logo.png",
  "wordmarkUrl": "https://aroma-zfog.onrender.com/aroma-text.png",
  "siteUrl": "https://aroma-zfog.onrender.com/"
};

const AROMA_SPREADS: PlannerSpread[] = [
  {
    "id": "cafes-quentes",
    "spreadNumber": "01",
    "title": "Cafés Quentes",
    "shortTitle": "Cafés",
    "scriptWord": "cafés",
    "galleryScript": "vitrine",
    "cornerIcon": "./assets/icons/page-02.png",
    "fillerKicker": "Torra Média • 100% Arábica",
    "fillerText": "Opções de leite sem lactose ou vegetal e adicionais artesanais disponíveis.",
    "groups": [
      {
        "name": "Espressos & Filtrados",
        "items": [
          {
            "num": "01",
            "name": "Café Espresso Especial",
            "price": "R$ 7,00",
            "sizes": "P 30ml R$ 7 • M 40ml R$ 9",
            "desc": "Grãos 100% arábica de torra média, crema aveludada e notas de chocolate amargo.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635588258_e74je-cutout-1795637463066.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635588258_e74je-main-1795637462703.webp",
            "isCutout": true
          },
          {
            "num": "02",
            "name": "Café Coado (Filtrado)",
            "price": "R$ 11,00",
            "sizes": "150ml",
            "desc": "Extraído no método manual V60 ou Melitta: bebida limpa, aromática e delicada.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636296770-cutout-1795636297304.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636296770-main-1795636296770.jpg",
            "isCutout": true
          }
        ]
      },
      {
        "name": "Com Leite Vaporizado",
        "items": [
          {
            "num": "03",
            "name": "Cappuccino Italiano",
            "price": "R$ 14,00",
            "sizes": "Clássico",
            "desc": "Equilíbrio clássico de espresso especial, leite vaporizado e microespuma cremosa.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_cappuccino-cutout-1795636954196.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_cappuccino-main-1795635749969.jpg",
            "isCutout": true
          },
          {
            "num": "04",
            "name": "Mocha",
            "price": "R$ 15,00",
            "sizes": "P 150ml R$ 15 • M 300ml R$ 19",
            "desc": "Espresso especial, ganache de chocolate meio amargo e leite vaporizado aveludado.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636892859-cutout-1795636893318.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636892859-main-1795636892859.webp",
            "isCutout": true
          },
          {
            "num": "05",
            "name": "Macchiato",
            "price": "R$ 9,00",
            "sizes": "90ml",
            "desc": "Espresso potente 'manchado' com uma colher generosa de espuma cremosa de leite.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636032704-cutout-1795636033220.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636032704-main-1795636032704.jpg",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "gelados-matcha",
    "spreadNumber": "02",
    "title": "Gelados & Matcha",
    "shortTitle": "Matcha",
    "scriptWord": "matcha",
    "galleryScript": "gelados",
    "cornerIcon": "./assets/icons/page-04.png",
    "fillerKicker": "Ritual Matcha Cerimonial",
    "fillerText": "Chá verde japonês batido artesanalmente na hora, disponível quente ou gelado.",
    "groups": [
      {
        "name": "Cafés Gelados",
        "items": [
          {
            "num": "06",
            "name": "Iced Latte",
            "price": "R$ 12,00",
            "sizes": "Gelado",
            "desc": "Espresso servido sobre bastante gelo e leite cremoso bem gelado. Suave e refrescante.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636405890-cutout-1795636406263.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636405890-main-1795636405890.webp",
            "isCutout": true
          },
          {
            "num": "07",
            "name": "Iced Caramel Macchiato",
            "price": "R$ 17,00",
            "sizes": "P 300ml R$ 17 • M 400ml R$ 21",
            "desc": "Leite gelado com baunilha, gelo, espresso vertido e calda de caramelo salgado.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636596966-cutout-1795636597180.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636596966-main-1795636596966.webp",
            "isCutout": true
          }
        ]
      },
      {
        "name": "Ritual Matcha",
        "items": [
          {
            "num": "08",
            "name": "Matcha Tradicional",
            "price": "R$ 14,00",
            "sizes": "P 120ml R$ 14 • M 175ml R$ 18",
            "desc": "Chá verde cerimonial batido até formar espuma fina. Herbal e limpo (quente ou gelado).",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634607995-cutout-1795634608230.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634607995-main-1795634607996.jpg",
            "isCutout": true
          },
          {
            "num": "09",
            "name": "Matcha Latte",
            "price": "R$ 16,00",
            "sizes": "P 240ml R$ 16 • M 350ml R$ 20",
            "desc": "Matcha cerimonial com leite vaporizado cremoso e dulçor sutil (quente ou gelado).",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634892954-cutout-1795634893572.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634892954-main-1795634892954.jpg",
            "isCutout": true
          },
          {
            "num": "10",
            "name": "Matcha com Morango",
            "price": "R$ 19,00",
            "sizes": "P 250ml R$ 19 • M 400ml R$ 24",
            "desc": "Camadas geladas de calda artesanal de morango, leite cremoso e matcha batido.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635043602-cutout-1795635043835.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635043602-main-1795635043602.jpg",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "folhados",
    "spreadNumber": "03",
    "title": "Folhados & Croissants",
    "shortTitle": "Folhados",
    "scriptWord": "folhados",
    "galleryScript": "forno",
    "cornerIcon": "./assets/icons/page-06.png",
    "fillerKicker": "Viennoiserie na Manteiga",
    "fillerText": "Fornadas artesanais assadas ao longo do dia para manter camadas sempre crocantes.",
    "groups": [
      {
        "name": "Laminados na Manteiga",
        "items": [
          {
            "num": "11",
            "name": "Croissant Tradicional",
            "price": "R$ 12,00",
            "sizes": "~85g",
            "desc": "Folhado na manteiga, casca dourada e crocante com miolo leve e aerado.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636333530-cutout-1795636333745.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636333530-main-1795636333530.jpg",
            "isCutout": true
          },
          {
            "num": "12",
            "name": "Croissant Presunto e Queijo",
            "price": "R$ 17,00",
            "sizes": "~190g",
            "desc": "Croissant artesanal recheado com presunto cozido, queijo prato derretido e alface.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636258029-cutout-1795636258613.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636258029-main-1795636258029.jpg",
            "isCutout": true
          },
          {
            "num": "13",
            "name": "Folhado de Queijo",
            "price": "R$ 12,00",
            "sizes": "~120g",
            "desc": "Camadas amanteigadas crocantes recheadas com queijo cremoso derretido.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715433230_1j2s4-cutout-1795715947948.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715431860-main-1795715431860.jpg",
            "isCutout": true
          },
          {
            "num": "14",
            "name": "Folhado de Frango Cremoso",
            "price": "R$ 13,90",
            "sizes": "~130g",
            "desc": "Massa folhada crocante com frango desfiado temperado e gergelim tostado.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715800321-cutout-1795715800791.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715800321-main-1795715800321.jpg",
            "isCutout": true
          },
          {
            "num": "15",
            "name": "Folhado Baunilha e Morangos",
            "price": "R$ 14,90",
            "sizes": "~130g",
            "desc": "Trança folhada com creme de confeiteiro de baunilha e morangos frescos.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715920034-cutout-1795715920266.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715920034-main-1795715920034.jpg",
            "isCutout": true
          },
          {
            "num": "16",
            "name": "Tartelete Frutos Vermelhos",
            "price": "R$ 12,00",
            "sizes": "~110g",
            "desc": "Massa quebrada amanteigada com recheio brilhante de frutos vermelhos.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716181586-cutout-1795716182322.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716181586-main-1795716181586.jpg",
            "isCutout": true
          },
          {
            "num": "17",
            "name": "Palmier Artesanal",
            "price": "R$ 12,00",
            "sizes": "~55g",
            "desc": "Folhado na manteiga enrolado com açúcar em coração, dourado e caramelizado.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716367113-cutout-1795716367429.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716367113-main-1795716367113.jpg",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "toasts-salgados",
    "spreadNumber": "04",
    "title": "Toasts & Salgados",
    "shortTitle": "Toasts",
    "scriptWord": "salgados",
    "galleryScript": "toasts",
    "cornerIcon": "./assets/icons/page-08.png",
    "fillerKicker": "Fermentação Natural",
    "fillerText": "Toasts servidos em pão artesanal tostado na hora, nas versões Individual ou Dupla.",
    "groups": [
      {
        "name": "Toasts Artesanais",
        "items": [
          {
            "num": "18",
            "name": "Toast de Salmão Defumado",
            "price": "R$ 32,90",
            "sizes": "Ind. R$ 32,90 • Dupla R$ 54,90",
            "desc": "Pão tostado, cream cheese, salmão defumado, cebola roxa, dill fresco e pimenta.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635121124-cutout-1795635123888.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635121124-main-1795635121124.jpg",
            "isCutout": true
          },
          {
            "num": "19",
            "name": "Toast Caprese com Pesto",
            "price": "R$ 24,90",
            "sizes": "Ind. R$ 24,90 • Dupla R$ 46,90",
            "desc": "Pesto aromático de manjericão, muçarela de búfala derretida, tomate e pinoli.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634899221-cutout-1795634899624.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634899221-main-1795634899221.jpg",
            "isCutout": true
          },
          {
            "num": "20",
            "name": "Toast Margherita",
            "price": "R$ 21,90",
            "sizes": "Ind. R$ 21,90 • Dupla R$ 34,90",
            "desc": "Molho de tomate rústico, muçarela de búfala, tomate cereja, manjericão e azeite.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635000111-cutout-1795635000476.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635000111-main-1795635000111.jpg",
            "isCutout": true
          }
        ]
      },
      {
        "name": "Clássicos da Casa",
        "items": [
          {
            "num": "21",
            "name": "Empada Artesanal",
            "price": "R$ 10,00",
            "sizes": "~120g",
            "desc": "Massa podre amanteigada que desmancha na boca, de frango cremoso ou palmito.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795722456736_1nbw1-cutout-1795723294199.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795722456736_1nbw1-main-1795723293788.jpg",
            "isCutout": true
          },
          {
            "num": "22",
            "name": "Pão de Queijo",
            "price": "R$ 7,50",
            "sizes": "~65g",
            "desc": "Polvilho selecionado e queijo meia cura: casquinha dourada e interior bem macio.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_pao_queijo-cutout-1795638208150.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_pao_queijo-main-1795638207610.jpg",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "bolos",
    "spreadNumber": "05",
    "title": "Fatias de Bolo",
    "shortTitle": "Bolos",
    "scriptWord": "bolos",
    "galleryScript": "doces",
    "cornerIcon": "./assets/icons/page-10.png",
    "fillerKicker": "Confeitaria do Dia",
    "fillerText": "Fatias altas e generosas de 180g a 200g feitas artesanalmente na casa.",
    "groups": [
      {
        "name": "Fatias Especiais",
        "items": [
          {
            "num": "23",
            "name": "Bolo de Chocolate",
            "price": "R$ 16,00",
            "sizes": "~200g",
            "desc": "Três camadas de massa de cacau úmida, recheio cremoso de chocolate e ganache.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634266426-cutout-1795634267757.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634266426-main-1795634266426.jpg",
            "isCutout": true
          },
          {
            "num": "24",
            "name": "Bolo Red Velvet",
            "price": "R$ 15,00",
            "sizes": "~200g",
            "desc": "Massa aveludada com toque de cacau, recheada e coberta com creme de cream cheese.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634391418-cutout-1795634391941.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634391418-main-1795634391418.jpg",
            "isCutout": true
          },
          {
            "num": "25",
            "name": "Bolo de Morango",
            "price": "R$ 15,00",
            "sizes": "~180g",
            "desc": "Pão de ló fofinho intercalado com chantilly cremoso e morangos frescos selecionados.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634580589_k6lzk-cutout-1795634706961.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634580589_k6lzk-main-1795634706671.jpg",
            "isCutout": true
          },
          {
            "num": "26",
            "name": "Bolo Floresta Negra",
            "price": "R$ 14,00",
            "sizes": "~200g",
            "desc": "Massa de cacau escura com chantilly, cerejas inteiras, ganache e raspas de chocolate.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634482328-cutout-1795634482565.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634482328-main-1795634482328.webp",
            "isCutout": true
          },
          {
            "num": "27",
            "name": "Bolo de Cenoura",
            "price": "R$ 12,00",
            "sizes": "~200g",
            "desc": "Três camadas fofinhas de cenoura com recheio e cobertura de brigadeiro cremoso.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638306073-cutout-1795638306516.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638306073-main-1795638306073.jpg",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "brownies-donuts",
    "spreadNumber": "06",
    "title": "Brownies, Roll & Donuts",
    "shortTitle": "Donuts",
    "scriptWord": "donuts",
    "galleryScript": "cinnamon",
    "cornerIcon": "./assets/icons/page-12.png",
    "fillerKicker": "Quentinho na Hora",
    "fillerText": "Servidos macios e perfumados — perfeitos para harmonizar com um espresso especial.",
    "groups": [
      {
        "name": "Brownies & Cinnamon Roll",
        "items": [
          {
            "num": "28",
            "name": "Cinnamon Roll",
            "price": "R$ 13,90",
            "sizes": "~120g",
            "desc": "Brioche macio com açúcar mascavo, canela e calda cremosa de cream cheese.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638452504-cutout-1795638452851.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638452504-main-1795638452504.jpg",
            "isCutout": true
          },
          {
            "num": "29",
            "name": "Brownie com Nozes",
            "price": "R$ 14,60",
            "sizes": "~95g",
            "desc": "Chocolate meio amargo com casquinha crocante, interior úmido e nozes tostadas.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637986770-cutout-1795637987182.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637986770-main-1795637986770.jpg",
            "isCutout": true
          },
          {
            "num": "30",
            "name": "Brownie Clássico",
            "price": "R$ 12,00",
            "sizes": "~90g",
            "desc": "Rico em cacau, casquinha fina crocante e interior denso que derrete na boca.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637875842-cutout-1795637876493.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637875842-main-1795637875842.jpg",
            "isCutout": true
          }
        ]
      },
      {
        "name": "Donuts Artesanais",
        "items": [
          {
            "num": "31",
            "name": "Donut de Chocolate Branco",
            "price": "R$ 11,00",
            "sizes": "Unidade",
            "desc": "Massa fofinha envolta em chocolate branco cremoso, fios de chocolate escuro e frutos secos.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753963077-cutout-1796753963412.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753963077-main-1796753963078.jpg",
            "isCutout": true
          },
          {
            "num": "32",
            "name": "Donut de Chocolate",
            "price": "R$ 12,00",
            "sizes": "Unidade",
            "desc": "Massa macia e dourada com cobertura brilhante de chocolate meio amargo e confeitos.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753877901-cutout-1796753878320.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753877901-main-1796753877901.webp",
            "isCutout": true
          },
          {
            "num": "33",
            "name": "Donut Rosa",
            "price": "R$ 11,00",
            "sizes": "Unidade",
            "desc": "Massa fofinha e dourada com cobertura cremosa rosa e chuva de confeitos coloridos.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753764229-cutout-1796753765315.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753764229-main-1796753764233.webp",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "cookies",
    "spreadNumber": "07",
    "title": "Cookies Artesanais",
    "shortTitle": "Cookies",
    "scriptWord": "cookies",
    "galleryScript": "fornada",
    "cornerIcon": "./assets/icons/page-14.png",
    "fillerKicker": "Dica da Barista",
    "fillerText": "Peça seu cookie levemente aquecido para sentir o chocolate derretendo na hora.",
    "groups": [
      {
        "name": "Centro Macio & Bordas Crocantes",
        "items": [
          {
            "num": "34",
            "name": "Cookie de Kinder Bueno",
            "price": "R$ 14,90",
            "sizes": "~105g",
            "desc": "Massa de baunilha e açúcar mascavo com gotas de chocolate e Kinder Bueno no topo.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637242890-cutout-1795637243310.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637242890-main-1795637242890.jpg",
            "isCutout": true
          },
          {
            "num": "35",
            "name": "Cookie Caramelo Salgado",
            "price": "R$ 12,00",
            "sizes": "~100g",
            "desc": "Gotas de chocolate, caramelo artesanal, flor de sal e pedacinhos de pretzel.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637137974_jyv65-cutout-1795638774423.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637136221-main-1795637136221.jpg",
            "isCutout": true
          },
          {
            "num": "36",
            "name": "Cookie Red Velvet",
            "price": "R$ 11,00",
            "sizes": "~95g",
            "desc": "Massa aveludada de cacau e baunilha no tom vermelho com chocolate branco.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636594170-cutout-1795636594572.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636594170-main-1795636594170.jpg",
            "isCutout": true
          },
          {
            "num": "37",
            "name": "Cookie Tradicional",
            "price": "R$ 10,00",
            "sizes": "~95g",
            "desc": "Clássico amanteigado de baunilha e açúcar mascavo com chocolate meio amargo.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636515133-cutout-1795636515722.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636515133-main-1795636515133.jpg",
            "isCutout": true
          },
          {
            "num": "38",
            "name": "Cookie de Chocolate",
            "price": "R$ 10,00",
            "sizes": "~95g",
            "desc": "Massa intensa de cacau, bordas crocantes, interior úmido e gotas de chocolate.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636408692-cutout-1795636408885.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636408692-main-1795636408692.jpg",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "sucos",
    "spreadNumber": "08",
    "title": "Sucos & Refrescantes",
    "shortTitle": "Sucos",
    "scriptWord": "sucos",
    "galleryScript": "frescor",
    "cornerIcon": "./assets/icons/page-16.png",
    "fillerKicker": "100% Frutas Selecionadas",
    "fillerText": "Preparados na hora com gelo e ervas frescas para equilibrar doces e salgados.",
    "groups": [
      {
        "name": "Preparados na Hora",
        "items": [
          {
            "num": "39",
            "name": "Limonada Refrescante",
            "price": "R$ 11,90",
            "sizes": "Mais Pedido • Gelada",
            "desc": "Limão fresco espremido na hora sobre cubos de gelo e folhas de hortelã aromática.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320564705-cutout-1796320565093.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320564705-main-1796320564705.webp",
            "isCutout": true
          },
          {
            "num": "40",
            "name": "Suco Cremoso de Morango",
            "price": "R$ 12,00",
            "sizes": "Mais Pedido • Gelado",
            "desc": "Morangos selecionados batidos em textura aveludada, finalizado com fruta fresca.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320348490-cutout-1796320348977.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320348490-main-1796320348490.jpg",
            "isCutout": true
          },
          {
            "num": "41",
            "name": "Suco de Laranja",
            "price": "R$ 12,90",
            "sizes": "Mais Pedido • Gelado",
            "desc": "Suco natural de laranja sobre gelo picado, finalizado com folhas de hortelã fresca.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320190520_c5s6p-cutout-1796321151342.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320190520_c5s6p-main-1796321150219.jpg",
            "isCutout": true
          },
          {
            "num": "42",
            "name": "Suco Gelado de Maracujá",
            "price": "R$ 13,90",
            "sizes": "Gelado",
            "desc": "Maracujá com sementes, camada cremosa suave, hortelã fresca e toque de morango.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796319941592_w2dxe-cutout-1796321403236.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796319941592_w2dxe-main-1796321402837.webp",
            "isCutout": true
          }
        ]
      }
    ]
  },
  {
    "id": "chas",
    "spreadNumber": "09",
    "title": "Chás & Infusões",
    "shortTitle": "Chás",
    "scriptWord": "bebidas",
    "galleryScript": "chás",
    "cornerIcon": "./assets/icons/page-18.png",
    "fillerKicker": "Seleção Botânica",
    "fillerText": "Disponíveis com mel, rodela de limão, leite vaporizado ou canela sob consulta.",
    "groups": [
      {
        "name": "Infusões Especiais",
        "items": [
          {
            "num": "43",
            "name": "Masala Chai Latte",
            "price": "R$ 12,00",
            "sizes": "P 250ml R$ 12 • M 400ml R$ 15",
            "desc": "Chá preto cozido com canela, cardamomo, cravo, gengibre e leite cremoso.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795714072247-cutout-1795714072578.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795714072247-main-1795714072247.webp",
            "isCutout": true
          },
          {
            "num": "44",
            "name": "Hibisco Frutas Vermelhas",
            "price": "R$ 13,00",
            "sizes": "250ml",
            "desc": "Infusão vibrante e ácida de hibisco combinada com morango, amora e framboesa.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713785630-cutout-1795713786083.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713785630-main-1795713785631.webp",
            "isCutout": true
          },
          {
            "num": "45",
            "name": "Chá Branco com Pêssego",
            "price": "R$ 12,00",
            "sizes": "P 300ml R$ 12 • M 500ml R$ 15",
            "desc": "Chá branco suave e delicado combinado com notas frutadas de pêssego.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713409973-cutout-1795713410759.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713409973-main-1795713409973.webp",
            "isCutout": true
          },
          {
            "num": "46",
            "name": "Rooibos Baunilha e Caramelo",
            "price": "R$ 12,00",
            "sizes": "150ml • Sem cafeína",
            "desc": "Infusão sul-africana sem cafeína, encorpada e naturalmente adocicada.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638833627-cutout-1795638833996.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638833627-main-1795638833627.webp",
            "isCutout": true
          },
          {
            "num": "47",
            "name": "Camomila com Lavanda",
            "price": "R$ 10,00",
            "sizes": "P 200ml R$ 10 • M 350ml R$ 14",
            "desc": "Infusão floral relaxante de camomila e lavanda, livre de cafeína e aromática.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638288856-cutout-1795638289283.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638288856-main-1795638288856.webp",
            "isCutout": true
          },
          {
            "num": "48",
            "name": "Earl Grey Clássico",
            "price": "R$ 9,00",
            "sizes": "P 200ml R$ 9 • M 350ml R$ 13",
            "desc": "Chá preto aromático infusionado com óleo essencial cítrico de bergamota.",
            "img": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638029211-cutout-1795638029513.webp",
            "fallback": "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638029211-main-1795638029211.webp",
            "isCutout": true
          }
        ]
      }
    ]
  }
];

function fixAssetPath(p: string | undefined): string {
  if (!p) return '';
  if (p.startsWith('http')) return p;
  return '/planner-assets/' + p.replace(/^\.\/assets\//, '').replace(/^\.\//, '');
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function titleCaseWord(word: string): string {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function flattenItems(spread: PlannerSpread): PlannerItem[] {
  return spread.groups.reduce<PlannerItem[]>((acc, g) => acc.concat(g.items), []);
}

function productImageTag(item: PlannerItem): string {
  const cls = item.isCutout ? 'prod-img-cutout' : 'prod-img-photo';
  const safeName = escapeAttr(item.name);
  const safeImg = escapeAttr(fixAssetPath(item.img));
  const safeFallback = escapeAttr(fixAssetPath(item.fallback));
  return (
    '<img class="' +
    cls +
    '" src="' +
    safeImg +
    '" alt="' +
    safeName +
    '" loading="eager" onerror="this.onerror=null;this.src=\'' +
    safeFallback +
    '\';this.className=\'prod-img-photo\';" />'
  );
}

function bleedSizeClass(word: string): string {
  if (word.length >= 8) return 'size-sm';
  if (word.length <= 5) return 'size-lg';
  return '';
}

function galleryGridClass(count: number): string {
  if (count <= 4) return 'grid-4';
  if (count >= 7) return 'grid-8';
  return '';
}

function densityClass(count: number): string {
  return count >= 7 ? 'density-7' : '';
}

function buildWavyOvalSvg(): string {
  const cx = 359;
  const cy = 516;
  const rx = 312;
  const ry = 466;
  const waves = 16;
  const amp = 16;
  const steps = 320;

  function makePath(inset: number, ampScale: number): string {
    const pts: string[] = [];
    for (let i = 0; i < steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const wave = Math.cos(waves * t) * (amp * ampScale);
      const x = cx + (rx - inset + wave) * Math.cos(t);
      const y = cy + (ry - inset + wave) * Math.sin(t);
      pts.push((i === 0 ? 'M' : 'L') + ' ' + x.toFixed(1) + ' ' + y.toFixed(1));
    }
    return pts.join(' ') + ' Z';
  }

  return (
    '<svg class="v1-medallion-svg" viewBox="0 0 718 1032" aria-hidden="true">' +
    '<path d="' + makePath(0, 1) + '" fill="#780a24" />' +
    '<path d="' + makePath(15, 0.88) + '" fill="#c8d4b4" />' +
    '<path d="' + makePath(28, 0.78) + '" fill="#f6efdd" />' +
    '</svg>'
  );
}

function renderFrontCover(): string {
  return (
    '<section class="menu-page v1-medallion-cover">' +
    '<div class="v1-medallion-wrap">' +
    buildWavyOvalSvg() +
    '<div class="v1-medallion-inner">' +
    '<div class="v1-medallion-sub">Cardápio Artesanal</div>' +
    '<img class="v1-medallion-logo" src="' + fixAssetPath(AROMA_BRAND.logoUrl) + '" alt="Aroma" />' +
    '<div class="v1-medallion-word">Aroma</div>' +
    '<div class="v1-medallion-divider"></div>' +
    '<p class="v1-medallion-quote">“Começa no aroma, conquista no sabor.”</p>' +
    '</div>' +
    '</div>' +
    '</section>'
  );
}

function renderWelcomeGuardPage(): string {
  return '<section class="menu-page v1-page v1-light"></section>';
}

function renderSummaryIndexPage(): string {
  const indexRows = AROMA_SPREADS.map((s, i) => {
    const p1 = String(i * 2 + 1).padStart(2, '0');
    const p2 = String(i * 2 + 2).padStart(2, '0');
    return (
      '<div class="v1-cover-row">' +
      '<span>' + s.spreadNumber + ' · ' + s.title + '</span>' +
      '<span style="color:var(--aroma-gold);">PÁG. ' + p1 + '–' + p2 + '</span>' +
      '</div>'
    );
  }).join('');

  return (
    '<section class="menu-page v1-page v1-dark">' +
    '<div class="v1-frame">' +
    '<div class="v1-page-num">SUMÁRIO • ÍNDICE</div>' +
    '<div class="v1-cover-center">' +
    '<div class="v1-kicker" style="color:var(--aroma-gold);">EXPERIÊNCIA GOURMET</div>' +
    '<div class="v1-script-sub" style="font-size:16px;">Cardápio Artesanal</div>' +
    '<img class="v1-cover-logo" src="' + fixAssetPath(AROMA_BRAND.logoUrl) + '" alt="Aroma" />' +
    '<div class="v1-cover-brand" style="font-size:74px;">Aroma</div>' +
    '<div style="font-size:13px;letter-spacing:0.2em;text-transform:uppercase;opacity:0.9;">CAFÉS ESPECIAIS • DOCES • SALGADOS</div>' +
    '<div class="v1-cover-index">' + indexRows + '</div>' +
    '<div style="font-size:12.5px;letter-spacing:0.1em;text-transform:uppercase;color:var(--aroma-gold);margin-top:4px;font-weight:700;">ESQUERDA: FOTOS &nbsp;•&nbsp; DIREITA: DESCRIÇÕES</div>' +
    '</div>' +
    '<div class="v1-bleed-brand size-lg">Menu</div>' +
    '</div>' +
    '</section>'
  );
}

function renderFinalBackCover(): string {
  return (
    '<section class="menu-page v1-back-stripes">' +
    '<div class="v1-back-seal">' +
    '<img class="v1-medallion-logo" style="width:62px;height:62px;" src="' + fixAssetPath(AROMA_BRAND.logoUrl) + '" alt="Aroma" />' +
    '<div class="v1-medallion-word" style="font-size:66px;">Aroma</div>' +
    '<div class="v1-medallion-sub" style="font-size:11px;">Cafeteria Artesanal</div>' +
    '</div>' +
    '</section>'
  );
}

function renderImagePage(spread: PlannerSpread, idx: number): string {
  const items = flattenItems(spread);
  const needsFiller = items.length % 2 === 1;
  const fillerHtml = needsFiller
    ? '<div class="v1-editorial-filler"><div class="v1-filler-kicker">' +
      spread.fillerKicker +
      '</div><div class="v1-filler-text">' +
      spread.fillerText +
      '</div></div>'
    : '';

  const cards =
    items
      .map(
        (item) =>
          '<article class="v1-photo-card">' +
          '<div class="v1-photo-wrap">' +
          '<div class="v1-photo-halo"></div>' +
          '<span class="v1-num-badge">' + item.num + '</span>' +
          productImageTag(item) +
          '</div>' +
          '<div class="v1-photo-name">' + item.name + '</div>' +
          '<div class="v1-photo-price">' + item.price + '</div>' +
          '</article>'
      )
      .join('') + fillerHtml;

  const pLeft = String(idx * 2 + 1).padStart(2, '0');
  return (
    '<section class="menu-page v1-page v1-light">' +
    '<div class="v1-frame">' +
    '<div class="v1-page-num">PÁG. ' + pLeft + ' • IMAGENS</div>' +
    '<header class="v1-header">' +
    '<div class="v1-kicker">AROMA • GALERIA VISUAL</div>' +
    '<div class="v1-script-sub">Vitrine de</div>' +
    '<h1 class="v1-title">' + spread.title + '</h1>' +
    '<div class="v1-divider-line"></div>' +
    '</header>' +
    '<div class="v1-gallery-grid ' + galleryGridClass(items.length) + '">' + cards + '</div>' +
    '<div class="v1-bleed-brand ' + bleedSizeClass(spread.galleryScript) + '">' + titleCaseWord(spread.galleryScript) + '</div>' +
    '</div>' +
    '</section>'
  );
}

function renderDescPage(spread: PlannerSpread, idx: number): string {
  const items = flattenItems(spread);
  const pRight = String(idx * 2 + 2).padStart(2, '0');

  const groupsHtml = spread.groups
    .map(
      (g) =>
        '<div>' +
        '<div class="v1-group-title">' + g.name + '</div>' +
        g.items
          .map(
            (item) =>
              '<div class="v1-item">' +
              '<div class="v1-item-top">' +
              '<div class="v1-item-name"><span class="v1-item-num">' + item.num + '</span>' + item.name + '</div>' +
              '<div class="v1-item-price">' + item.price + '</div>' +
              '</div>' +
              (item.sizes ? '<div class="v1-item-sizes-row">' + item.sizes + '</div>' : '') +
              '<div class="v1-item-desc">' + item.desc + '</div>' +
              '</div>'
          )
          .join('') +
        '</div>'
    )
    .join('');

  const iconHtml = spread.cornerIcon
    ? '<img class="v1-corner-icon icon-' + spread.spreadNumber + '" src="' + fixAssetPath(spread.cornerIcon) + '" alt="" aria-hidden="true" />'
    : '';

  return (
    '<section class="menu-page v1-page v1-dark">' +
    '<div class="v1-frame">' +
    '<div class="v1-page-num">PÁG. ' + pRight + ' • DESCRIÇÕES</div>' +
    '<header class="v1-header">' +
    '<div class="v1-kicker" style="color:var(--aroma-gold);">AROMA • NOTAS &amp; SABORES</div>' +
    '<div class="v1-script-sub">Cardápio de</div>' +
    '<h1 class="v1-title">' + spread.title + '</h1>' +
    '<div class="v1-divider-line"></div>' +
    '</header>' +
    '<div class="v1-menu-list ' + densityClass(items.length) + '">' + groupsHtml + '</div>' +
    iconHtml +
    '<div class="v1-bleed-brand ' + bleedSizeClass(spread.scriptWord) + '">' + titleCaseWord(spread.scriptWord) + '</div>' +
    '</div>' +
    '</section>'
  );
}

export function mountPlanner3d(root: HTMLElement): () => void {
  const book = root.querySelector<HTMLElement>('#fdmBook');
  const bookIn = root.querySelector<HTMLElement>('#fdmBookIn');
  const tabbar = root.querySelector<HTMLElement>('#fdmTabbar');
  const hint = root.querySelector<HTMLElement>('#fdmHint');
  const prev = root.querySelector<HTMLButtonElement>('#fdmPrev');
  const next = root.querySelector<HTMLButtonElement>('#fdmNext');
  const bclose = root.querySelector<HTMLButtonElement>('#fdmClose');

  if (!book || !bookIn) {
    return () => {};
  }

  const bookEl: HTMLElement = book;
  const bookInEl: HTMLElement = bookIn;

  // Limpeza para segurança em React StrictMode
  bookInEl.innerHTML = '';
  if (tabbar) {
    tabbar.innerHTML = '';
  }

  const controller = new AbortController();
  const { signal } = controller;
  const timers = new Set<number>();
  let rafId = 0;

  const scheduleTimeout = (fn: () => void, ms: number): number => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  // Monta as 11 folhas físicas (Capa -> Guarda + Sumário -> 9 spreads -> Contra-capa)
  const leavesHtml: string[] = [];

  leavesHtml.push(
    '<div class="leaf" data-i="0">' +
      '<div class="face front aroma-face"><div class="aroma-face-clip">' + renderFrontCover() + '</div></div>' +
      '<div class="face back aroma-face"><div class="aroma-face-clip">' + renderWelcomeGuardPage() + '</div></div>' +
    '</div>'
  );

  leavesHtml.push(
    '<div class="leaf" data-i="1">' +
      '<div class="face front aroma-face"><div class="aroma-face-clip">' + renderSummaryIndexPage() + '</div></div>' +
      '<div class="face back aroma-face"><div class="aroma-face-clip">' + renderImagePage(AROMA_SPREADS[0], 0) + '</div></div>' +
    '</div>'
  );

  for (let i = 0; i < AROMA_SPREADS.length; i++) {
    const curSpread = AROMA_SPREADS[i];
    const nextSpread = AROMA_SPREADS[i + 1];
    const backHtml = nextSpread
      ? renderImagePage(nextSpread, i + 1)
      : renderFinalBackCover();

    leavesHtml.push(
      '<div class="leaf" data-i="' + (i + 2) + '">' +
        '<div class="face front aroma-face"><div class="aroma-face-clip">' + renderDescPage(curSpread, i) + '</div></div>' +
        '<div class="face back aroma-face"><div class="aroma-face-clip">' + backHtml + '</div></div>' +
      '</div>'
    );
  }

  bookIn.innerHTML =
    '<div class="shadow l"></div>' +
    '<div class="shadow r"></div>' +
    leavesHtml.join('') +
    '<div class="spiral"></div>';

  // Escala dinâmica pixel-perfect para encaixar 794px exatamente na largura da folha 3D
  const syncScale = () => {
    const firstLeaf = bookIn.querySelector<HTMLElement>('.leaf');
    if (!firstLeaf) return;
    const w = firstLeaf.offsetWidth;
    if (w > 0) {
      book.style.setProperty('--aroma-scale', (w / 794).toFixed(5));
    }
  };

  let resizeObserver: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(syncScale);
    resizeObserver.observe(bookIn);
  }
  window.addEventListener('resize', syncScale, { signal });
  rafId = window.requestAnimationFrame(syncScale);

  // Motor de física 3D de virada de página
  const wrap = book.parentNode as HTMLElement | null;
  const leaves = Array.from(root.querySelectorAll<HTMLElement>('.leaf'));
  const END = leaves.length;
  let cur = 0;
  let side: 'left' | 'right' = 'right';
  const mq = window.matchMedia('(max-width:760px)');

  leaves.forEach((L, i) => {
    L.style.zIndex = String(100 - i);
  });

  function setLeaves() {
    leaves.forEach((L, i) => {
      const f = cur > i;
      L.classList.toggle('flipped', f);
      L.style.zIndex = String(f ? 10 + i : 100 - i);
    });
  }

  function update() {
    bookEl.classList.toggle('closed', cur === 0);
    bookEl.classList.toggle('closedback', cur === END);

    if (mq.matches && leaves[0]) {
      const s = cur === 0 ? 'right' : cur === END ? 'left' : side;
      bookInEl.style.transform =
        s === 'right' ? 'translateX(-' + leaves[0].offsetWidth + 'px)' : 'translateX(0)';
    } else {
      bookInEl.style.transform = '';
    }

    if (hint) {
      if (cur === 0) {
        hint.textContent = 'clique pra folhear o cardápio Aroma ✦';
      } else if (cur === 1) {
        hint.textContent = 'sumário • índice do cardápio';
      } else if (cur === END) {
        hint.textContent = 'aroma • cafeteria artesanal';
      } else if (AROMA_SPREADS[cur - 2]) {
        const sp = AROMA_SPREADS[cur - 2];
        hint.textContent = sp.spreadNumber + ' · ' + sp.title;
      } else {
        hint.textContent = 'clique na folha para virar ✦';
      }
    }

    if (prev) prev.disabled = cur === 0;
    if (next) next.disabled = cur === END;
    if (bclose) bclose.disabled = cur === 0;
  }

  function mgo(t: number, s: 'left' | 'right') {
    const target = Math.max(0, Math.min(END, t));
    let resolvedSide = s;
    if (target === 0) resolvedSide = 'right';
    if (target === END) resolvedSide = 'left';
    if (target === cur && resolvedSide === side) return;

    const dir = target > cur ? 1 : cur > target ? -1 : resolvedSide === 'right' ? 1 : -1;
    const c = bookEl.cloneNode(true) as HTMLElement;
    c.removeAttribute('id');
    c.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
    c.querySelectorAll('iframe').forEach((el) => el.parentNode?.removeChild(el));
    c.classList.add('turn');
    wrap?.appendChild(c);

    cur = target;
    side = resolvedSide;
    setLeaves();
    update();
    syncScale();

    void c.offsetWidth;
    c.classList.add(dir > 0 ? 'fwd' : 'bwd');
    scheduleTimeout(() => {
      if (c.parentNode) c.parentNode.removeChild(c);
    }, 640);
  }

  function go(t: number) {
    if (mq.matches) {
      mgo(t, t > cur ? 'left' : 'right');
      return;
    }

    const dir = t > cur ? 1 : -1;
    const target = Math.max(0, Math.min(END, t));
    if (target === cur) {
      update();
      return;
    }

    const seq: number[] = [];
    if (dir > 0) {
      for (let i = cur; i < target; i++) seq.push(i);
    } else {
      for (let i = cur - 1; i >= target; i--) seq.push(i);
    }

    seq.forEach((idx, n) => {
      scheduleTimeout(() => {
        const L = leaves[idx];
        if (!L) return;
        L.style.zIndex = String(300 + n);
        if (dir > 0) L.classList.add('flipped');
        else L.classList.remove('flipped');
        scheduleTimeout(() => {
          L.style.zIndex = String(L.classList.contains('flipped') ? 10 + idx : 100 - idx);
        }, 950);
      }, n * 170);
    });

    cur = target;
    side = 'left';
    update();
  }

  function mid(): boolean {
    return cur > 0 && cur < END;
  }

  function fwd() {
    if (mq.matches) {
      if (mid() && side === 'left') {
        mgo(cur, 'right');
        return;
      }
      mgo(cur + 1, 'left');
      return;
    }
    go(cur + 1);
  }

  function back() {
    if (mq.matches) {
      if (mid() && side === 'right') {
        mgo(cur, 'left');
        return;
      }
      mgo(cur - 1, 'right');
      return;
    }
    go(cur - 1);
  }

  leaves.forEach((L, i) => {
    L.addEventListener(
      'click',
      (e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('a, .tab, button, input, iframe')) return;
        if (mq.matches) {
          if (cur === END) back();
          else fwd();
          return;
        }
        if (L.classList.contains('flipped')) go(i);
        else go(i + 1);
      },
      { signal }
    );
  });

  prev?.addEventListener('click', back, { signal });
  next?.addEventListener('click', fwd, { signal });
  bclose?.addEventListener('click', () => go(0), { signal });

  document.addEventListener(
    'keydown',
    (e) => {
      const active = document.activeElement as HTMLElement | null;
      if (
        active &&
        (active.tagName === 'INPUT' ||
          active.tagName === 'TEXTAREA' ||
          active.tagName === 'SELECT' ||
          active.isContentEditable)
      ) {
        return;
      }
      if (document.querySelector('.mural-modal-overlay.is-open')) {
        return;
      }
      if (e.key === 'ArrowRight') fwd();
      if (e.key === 'ArrowLeft') back();
    },
    { signal }
  );

  let sx: number | null = null;
  book.addEventListener(
    'touchstart',
    (e) => {
      sx = e.touches[0].clientX;
    },
    { passive: true, signal }
  );

  book.addEventListener(
    'touchend',
    (e) => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 40) {
        if (dx > 0) back();
        else fwd();
      }
      sx = null;
    },
    { signal }
  );

  // Proteção contra cliques acidentais durante arraste
  let guardSx = 0;
  let guardSy = 0;
  let ate = 0;

  root.addEventListener(
    'touchstart',
    (e) => {
      const t = e.touches[0];
      guardSx = t.clientX;
      guardSy = t.clientY;
    },
    { passive: true, signal }
  );

  root.addEventListener(
    'touchend',
    (e) => {
      const t = e.changedTouches[0];
      const dx = Math.abs(t.clientX - guardSx);
      const dy = Math.abs(t.clientY - guardSy);
      if (dx > 30 && dx > dy) {
        ate = Date.now() + 450;
      }
    },
    { passive: true, signal }
  );

  root.addEventListener(
    'click',
    (e) => {
      if (ate > Date.now()) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { capture: true, signal }
  );

  window.addEventListener('resize', update, { signal });
  update();

  return () => {
    controller.abort();
    if (rafId) window.cancelAnimationFrame(rafId);
    resizeObserver?.disconnect();
    timers.forEach((id) => window.clearTimeout(id));
    timers.clear();
    wrap?.querySelectorAll('.book.turn').forEach((el) => el.remove());
  };
}
