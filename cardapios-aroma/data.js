// Catálogo oficial Aroma Cafeteria Artesanal — 48 produtos fixos extraídos de https://aroma-zfog.onrender.com/
// Divididos em 9 lâminas espaçosas (4 a 7 itens por folha) para letras grandes, leitura imediata e zero rolagem.

window.AROMA_BRAND = {
  name: "Aroma",
  tagline: "Experiência Gourmet • Sabores Artesanais",
  subtitle: "Caffè & Patisserie",
  slogan: "Feito na hora, do grão ao forno.",
  address: "Rua das Flores, 120",
  phone: "(11) 98765-4321",
  logoUrl: "./assets/logo.png",
  wordmarkUrl: "https://aroma-zfog.onrender.com/aroma-text.png",
  siteUrl: "https://aroma-zfog.onrender.com/"
};

window.AROMA_SPREADS = [
  {
    id: "cafes-quentes",
    spreadNumber: "01",
    title: "Cafés Quentes",
    shortTitle: "Cafés",
    scriptWord: "cafés",
    galleryScript: "vitrine",
    cornerIcon: "./assets/icons/page-02.png",
    fillerKicker: "Torra Média • 100% Arábica",
    fillerText: "Opções de leite sem lactose ou vegetal e adicionais artesanais disponíveis.",
    groups: [
      {
        name: "Espressos & Filtrados",
        items: [
          {
            num: "01",
            name: "Café Espresso Especial",
            price: "R$ 7,00",
            sizes: "P 30ml R$ 7 • M 40ml R$ 9",
            desc: "Grãos 100% arábica de torra média, crema aveludada e notas de chocolate amargo.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635588258_e74je-cutout-1795637463066.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635588258_e74je-main-1795637462703.webp",
            isCutout: true
          },
          {
            num: "02",
            name: "Café Coado (Filtrado)",
            price: "R$ 11,00",
            sizes: "150ml",
            desc: "Extraído no método manual V60 ou Melitta: bebida limpa, aromática e delicada.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636296770-cutout-1795636297304.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636296770-main-1795636296770.jpg",
            isCutout: true
          }
        ]
      },
      {
        name: "Com Leite Vaporizado",
        items: [
          {
            num: "03",
            name: "Cappuccino Italiano",
            price: "R$ 14,00",
            sizes: "Clássico",
            desc: "Equilíbrio clássico de espresso especial, leite vaporizado e microespuma cremosa.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_cappuccino-cutout-1795636954196.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_cappuccino-main-1795635749969.jpg",
            isCutout: true
          },
          {
            num: "04",
            name: "Mocha",
            price: "R$ 15,00",
            sizes: "P 150ml R$ 15 • M 300ml R$ 19",
            desc: "Espresso especial, ganache de chocolate meio amargo e leite vaporizado aveludado.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636892859-cutout-1795636893318.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636892859-main-1795636892859.webp",
            isCutout: true
          },
          {
            num: "05",
            name: "Macchiato",
            price: "R$ 9,00",
            sizes: "90ml",
            desc: "Espresso potente 'manchado' com uma colher generosa de espuma cremosa de leite.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636032704-cutout-1795636033220.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636032704-main-1795636032704.jpg",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "gelados-matcha",
    spreadNumber: "02",
    title: "Gelados & Matcha",
    shortTitle: "Matcha",
    scriptWord: "matcha",
    galleryScript: "gelados",
    cornerIcon: "./assets/icons/page-04.png",
    fillerKicker: "Ritual Matcha Cerimonial",
    fillerText: "Chá verde japonês batido artesanalmente na hora, disponível quente ou gelado.",
    groups: [
      {
        name: "Cafés Gelados",
        items: [
          {
            num: "06",
            name: "Iced Latte",
            price: "R$ 12,00",
            sizes: "Gelado",
            desc: "Espresso servido sobre bastante gelo e leite cremoso bem gelado. Suave e refrescante.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636405890-cutout-1795636406263.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636405890-main-1795636405890.webp",
            isCutout: true
          },
          {
            num: "07",
            name: "Iced Caramel Macchiato",
            price: "R$ 17,00",
            sizes: "P 300ml R$ 17 • M 400ml R$ 21",
            desc: "Leite gelado com baunilha, gelo, espresso vertido e calda de caramelo salgado.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636596966-cutout-1795636597180.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636596966-main-1795636596966.webp",
            isCutout: true
          }
        ]
      },
      {
        name: "Ritual Matcha",
        items: [
          {
            num: "08",
            name: "Matcha Tradicional",
            price: "R$ 14,00",
            sizes: "P 120ml R$ 14 • M 175ml R$ 18",
            desc: "Chá verde cerimonial batido até formar espuma fina. Herbal e limpo (quente ou gelado).",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634607995-cutout-1795634608230.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634607995-main-1795634607996.jpg",
            isCutout: true
          },
          {
            num: "09",
            name: "Matcha Latte",
            price: "R$ 16,00",
            sizes: "P 240ml R$ 16 • M 350ml R$ 20",
            desc: "Matcha cerimonial com leite vaporizado cremoso e dulçor sutil (quente ou gelado).",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634892954-cutout-1795634893572.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634892954-main-1795634892954.jpg",
            isCutout: true
          },
          {
            num: "10",
            name: "Matcha com Morango",
            price: "R$ 19,00",
            sizes: "P 250ml R$ 19 • M 400ml R$ 24",
            desc: "Camadas geladas de calda artesanal de morango, leite cremoso e matcha batido.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635043602-cutout-1795635043835.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635043602-main-1795635043602.jpg",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "folhados",
    spreadNumber: "03",
    title: "Folhados & Croissants",
    shortTitle: "Folhados",
    scriptWord: "folhados",
    galleryScript: "forno",
    cornerIcon: "./assets/icons/page-06.png",
    fillerKicker: "Viennoiserie na Manteiga",
    fillerText: "Fornadas artesanais assadas ao longo do dia para manter camadas sempre crocantes.",
    groups: [
      {
        name: "Laminados na Manteiga",
        items: [
          {
            num: "11",
            name: "Croissant Tradicional",
            price: "R$ 12,00",
            sizes: "~85g",
            desc: "Folhado na manteiga, casca dourada e crocante com miolo leve e aerado.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636333530-cutout-1795636333745.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636333530-main-1795636333530.jpg",
            isCutout: true
          },
          {
            num: "12",
            name: "Croissant Presunto e Queijo",
            price: "R$ 17,00",
            sizes: "~190g",
            desc: "Croissant artesanal recheado com presunto cozido, queijo prato derretido e alface.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636258029-cutout-1795636258613.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636258029-main-1795636258029.jpg",
            isCutout: true
          },
          {
            num: "13",
            name: "Folhado de Queijo",
            price: "R$ 12,00",
            sizes: "~120g",
            desc: "Camadas amanteigadas crocantes recheadas com queijo cremoso derretido.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715433230_1j2s4-cutout-1795715947948.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715431860-main-1795715431860.jpg",
            isCutout: true
          },
          {
            num: "14",
            name: "Folhado de Frango Cremoso",
            price: "R$ 13,90",
            sizes: "~130g",
            desc: "Massa folhada crocante com frango desfiado temperado e gergelim tostado.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715800321-cutout-1795715800791.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715800321-main-1795715800321.jpg",
            isCutout: true
          },
          {
            num: "15",
            name: "Folhado Baunilha e Morangos",
            price: "R$ 14,90",
            sizes: "~130g",
            desc: "Trança folhada com creme de confeiteiro de baunilha e morangos frescos.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715920034-cutout-1795715920266.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795715920034-main-1795715920034.jpg",
            isCutout: true
          },
          {
            num: "16",
            name: "Tartelete Frutos Vermelhos",
            price: "R$ 12,00",
            sizes: "~110g",
            desc: "Massa quebrada amanteigada com recheio brilhante de frutos vermelhos.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716181586-cutout-1795716182322.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716181586-main-1795716181586.jpg",
            isCutout: true
          },
          {
            num: "17",
            name: "Palmier Artesanal",
            price: "R$ 12,00",
            sizes: "~55g",
            desc: "Folhado na manteiga enrolado com açúcar em coração, dourado e caramelizado.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716367113-cutout-1795716367429.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795716367113-main-1795716367113.jpg",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "toasts-salgados",
    spreadNumber: "04",
    title: "Toasts & Salgados",
    shortTitle: "Toasts",
    scriptWord: "salgados",
    galleryScript: "toasts",
    cornerIcon: "./assets/icons/page-08.png",
    fillerKicker: "Fermentação Natural",
    fillerText: "Toasts servidos em pão artesanal tostado na hora, nas versões Individual ou Dupla.",
    groups: [
      {
        name: "Toasts Artesanais",
        items: [
          {
            num: "18",
            name: "Toast de Salmão Defumado",
            price: "R$ 32,90",
            sizes: "Ind. R$ 32,90 • Dupla R$ 54,90",
            desc: "Pão tostado, cream cheese, salmão defumado, cebola roxa, dill fresco e pimenta.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635121124-cutout-1795635123888.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635121124-main-1795635121124.jpg",
            isCutout: true
          },
          {
            num: "19",
            name: "Toast Caprese com Pesto",
            price: "R$ 24,90",
            sizes: "Ind. R$ 24,90 • Dupla R$ 46,90",
            desc: "Pesto aromático de manjericão, muçarela de búfala derretida, tomate e pinoli.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634899221-cutout-1795634899624.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634899221-main-1795634899221.jpg",
            isCutout: true
          },
          {
            num: "20",
            name: "Toast Margherita",
            price: "R$ 21,90",
            sizes: "Ind. R$ 21,90 • Dupla R$ 34,90",
            desc: "Molho de tomate rústico, muçarela de búfala, tomate cereja, manjericão e azeite.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635000111-cutout-1795635000476.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795635000111-main-1795635000111.jpg",
            isCutout: true
          }
        ]
      },
      {
        name: "Clássicos da Casa",
        items: [
          {
            num: "21",
            name: "Empada Artesanal",
            price: "R$ 10,00",
            sizes: "~120g",
            desc: "Massa podre amanteigada que desmancha na boca, de frango cremoso ou palmito.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795722456736_1nbw1-cutout-1795723294199.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795722456736_1nbw1-main-1795723293788.jpg",
            isCutout: true
          },
          {
            num: "22",
            name: "Pão de Queijo",
            price: "R$ 7,50",
            sizes: "~65g",
            desc: "Polvilho selecionado e queijo meia cura: casquinha dourada e interior bem macio.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_pao_queijo-cutout-1795638208150.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_pao_queijo-main-1795638207610.jpg",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "bolos",
    spreadNumber: "05",
    title: "Fatias de Bolo",
    shortTitle: "Bolos",
    scriptWord: "bolos",
    galleryScript: "doces",
    cornerIcon: "./assets/icons/page-10.png",
    fillerKicker: "Confeitaria do Dia",
    fillerText: "Fatias altas e generosas de 180g a 200g feitas artesanalmente na casa.",
    groups: [
      {
        name: "Fatias Especiais",
        items: [
          {
            num: "23",
            name: "Bolo de Chocolate",
            price: "R$ 16,00",
            sizes: "~200g",
            desc: "Três camadas de massa de cacau úmida, recheio cremoso de chocolate e ganache.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634266426-cutout-1795634267757.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634266426-main-1795634266426.jpg",
            isCutout: true
          },
          {
            num: "24",
            name: "Bolo Red Velvet",
            price: "R$ 15,00",
            sizes: "~200g",
            desc: "Massa aveludada com toque de cacau, recheada e coberta com creme de cream cheese.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634391418-cutout-1795634391941.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634391418-main-1795634391418.jpg",
            isCutout: true
          },
          {
            num: "25",
            name: "Bolo de Morango",
            price: "R$ 15,00",
            sizes: "~180g",
            desc: "Pão de ló fofinho intercalado com chantilly cremoso e morangos frescos selecionados.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634580589_k6lzk-cutout-1795634706961.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634580589_k6lzk-main-1795634706671.jpg",
            isCutout: true
          },
          {
            num: "26",
            name: "Bolo Floresta Negra",
            price: "R$ 14,00",
            sizes: "~200g",
            desc: "Massa de cacau escura com chantilly, cerejas inteiras, ganache e raspas de chocolate.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634482328-cutout-1795634482565.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795634482328-main-1795634482328.webp",
            isCutout: true
          },
          {
            num: "27",
            name: "Bolo de Cenoura",
            price: "R$ 12,00",
            sizes: "~200g",
            desc: "Três camadas fofinhas de cenoura com recheio e cobertura de brigadeiro cremoso.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638306073-cutout-1795638306516.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638306073-main-1795638306073.jpg",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "brownies-donuts",
    spreadNumber: "06",
    title: "Brownies, Roll & Donuts",
    shortTitle: "Donuts",
    scriptWord: "donuts",
    galleryScript: "cinnamon",
    cornerIcon: "./assets/icons/page-12.png",
    fillerKicker: "Quentinho na Hora",
    fillerText: "Servidos macios e perfumados — perfeitos para harmonizar com um espresso especial.",
    groups: [
      {
        name: "Brownies & Cinnamon Roll",
        items: [
          {
            num: "28",
            name: "Cinnamon Roll",
            price: "R$ 13,90",
            sizes: "~120g",
            desc: "Brioche macio com açúcar mascavo, canela e calda cremosa de cream cheese.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638452504-cutout-1795638452851.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638452504-main-1795638452504.jpg",
            isCutout: true
          },
          {
            num: "29",
            name: "Brownie com Nozes",
            price: "R$ 14,60",
            sizes: "~95g",
            desc: "Chocolate meio amargo com casquinha crocante, interior úmido e nozes tostadas.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637986770-cutout-1795637987182.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637986770-main-1795637986770.jpg",
            isCutout: true
          },
          {
            num: "30",
            name: "Brownie Clássico",
            price: "R$ 12,00",
            sizes: "~90g",
            desc: "Rico em cacau, casquinha fina crocante e interior denso que derrete na boca.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637875842-cutout-1795637876493.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637875842-main-1795637875842.jpg",
            isCutout: true
          }
        ]
      },
      {
        name: "Donuts Artesanais",
        items: [
          {
            num: "31",
            name: "Donut de Chocolate Branco",
            price: "R$ 11,00",
            sizes: "Unidade",
            desc: "Massa fofinha envolta em chocolate branco cremoso, fios de chocolate escuro e frutos secos.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753963077-cutout-1796753963412.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753963077-main-1796753963078.jpg",
            isCutout: true
          },
          {
            num: "32",
            name: "Donut de Chocolate",
            price: "R$ 12,00",
            sizes: "Unidade",
            desc: "Massa macia e dourada com cobertura brilhante de chocolate meio amargo e confeitos.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753877901-cutout-1796753878320.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753877901-main-1796753877901.webp",
            isCutout: true
          },
          {
            num: "33",
            name: "Donut Rosa",
            price: "R$ 11,00",
            sizes: "Unidade",
            desc: "Massa fofinha e dourada com cobertura cremosa rosa e chuva de confeitos coloridos.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753764229-cutout-1796753765315.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796753764229-main-1796753764233.webp",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "cookies",
    spreadNumber: "07",
    title: "Cookies Artesanais",
    shortTitle: "Cookies",
    scriptWord: "cookies",
    galleryScript: "fornada",
    cornerIcon: "./assets/icons/page-14.png",
    fillerKicker: "Dica da Barista",
    fillerText: "Peça seu cookie levemente aquecido para sentir o chocolate derretendo na hora.",
    groups: [
      {
        name: "Centro Macio & Bordas Crocantes",
        items: [
          {
            num: "34",
            name: "Cookie de Kinder Bueno",
            price: "R$ 14,90",
            sizes: "~105g",
            desc: "Massa de baunilha e açúcar mascavo com gotas de chocolate e Kinder Bueno no topo.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637242890-cutout-1795637243310.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637242890-main-1795637242890.jpg",
            isCutout: true
          },
          {
            num: "35",
            name: "Cookie Caramelo Salgado",
            price: "R$ 12,00",
            sizes: "~100g",
            desc: "Gotas de chocolate, caramelo artesanal, flor de sal e pedacinhos de pretzel.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637137974_jyv65-cutout-1795638774423.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795637136221-main-1795637136221.jpg",
            isCutout: true
          },
          {
            num: "36",
            name: "Cookie Red Velvet",
            price: "R$ 11,00",
            sizes: "~95g",
            desc: "Massa aveludada de cacau e baunilha no tom vermelho com chocolate branco.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636594170-cutout-1795636594572.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636594170-main-1795636594170.jpg",
            isCutout: true
          },
          {
            num: "37",
            name: "Cookie Tradicional",
            price: "R$ 10,00",
            sizes: "~95g",
            desc: "Clássico amanteigado de baunilha e açúcar mascavo com chocolate meio amargo.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636515133-cutout-1795636515722.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636515133-main-1795636515133.jpg",
            isCutout: true
          },
          {
            num: "38",
            name: "Cookie de Chocolate",
            price: "R$ 10,00",
            sizes: "~95g",
            desc: "Massa intensa de cacau, bordas crocantes, interior úmido e gotas de chocolate.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636408692-cutout-1795636408885.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795636408692-main-1795636408692.jpg",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "sucos",
    spreadNumber: "08",
    title: "Sucos & Refrescantes",
    shortTitle: "Sucos",
    scriptWord: "sucos",
    galleryScript: "frescor",
    cornerIcon: "./assets/icons/page-16.png",
    fillerKicker: "100% Frutas Selecionadas",
    fillerText: "Preparados na hora com gelo e ervas frescas para equilibrar doces e salgados.",
    groups: [
      {
        name: "Preparados na Hora",
        items: [
          {
            num: "39",
            name: "Limonada Refrescante",
            price: "R$ 11,90",
            sizes: "Mais Pedido • Gelada",
            desc: "Limão fresco espremido na hora sobre cubos de gelo e folhas de hortelã aromática.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320564705-cutout-1796320565093.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320564705-main-1796320564705.webp",
            isCutout: true
          },
          {
            num: "40",
            name: "Suco Cremoso de Morango",
            price: "R$ 12,00",
            sizes: "Mais Pedido • Gelado",
            desc: "Morangos selecionados batidos em textura aveludada, finalizado com fruta fresca.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320348490-cutout-1796320348977.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320348490-main-1796320348490.jpg",
            isCutout: true
          },
          {
            num: "41",
            name: "Suco de Laranja",
            price: "R$ 12,90",
            sizes: "Mais Pedido • Gelado",
            desc: "Suco natural de laranja sobre gelo picado, finalizado com folhas de hortelã fresca.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320190520_c5s6p-cutout-1796321151342.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796320190520_c5s6p-main-1796321150219.jpg",
            isCutout: true
          },
          {
            num: "42",
            name: "Suco Gelado de Maracujá",
            price: "R$ 13,90",
            sizes: "Gelado",
            desc: "Maracujá com sementes, camada cremosa suave, hortelã fresca e toque de morango.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796319941592_w2dxe-cutout-1796321403236.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1796319941592_w2dxe-main-1796321402837.webp",
            isCutout: true
          }
        ]
      }
    ]
  },
  {
    id: "chas",
    spreadNumber: "09",
    title: "Chás & Infusões",
    shortTitle: "Chás",
    scriptWord: "bebidas",
    galleryScript: "chás",
    cornerIcon: "./assets/icons/page-18.png",
    fillerKicker: "Seleção Botânica",
    fillerText: "Disponíveis com mel, rodela de limão, leite vaporizado ou canela sob consulta.",
    groups: [
      {
        name: "Infusões Especiais",
        items: [
          {
            num: "43",
            name: "Masala Chai Latte",
            price: "R$ 12,00",
            sizes: "P 250ml R$ 12 • M 400ml R$ 15",
            desc: "Chá preto cozido com canela, cardamomo, cravo, gengibre e leite cremoso.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795714072247-cutout-1795714072578.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795714072247-main-1795714072247.webp",
            isCutout: true
          },
          {
            num: "44",
            name: "Hibisco Frutas Vermelhas",
            price: "R$ 13,00",
            sizes: "250ml",
            desc: "Infusão vibrante e ácida de hibisco combinada com morango, amora e framboesa.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713785630-cutout-1795713786083.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713785630-main-1795713785631.webp",
            isCutout: true
          },
          {
            num: "45",
            name: "Chá Branco com Pêssego",
            price: "R$ 12,00",
            sizes: "P 300ml R$ 12 • M 500ml R$ 15",
            desc: "Chá branco suave e delicado combinado com notas frutadas de pêssego.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713409973-cutout-1795713410759.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795713409973-main-1795713409973.webp",
            isCutout: true
          },
          {
            num: "46",
            name: "Rooibos Baunilha e Caramelo",
            price: "R$ 12,00",
            sizes: "150ml • Sem cafeína",
            desc: "Infusão sul-africana sem cafeína, encorpada e naturalmente adocicada.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638833627-cutout-1795638833996.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638833627-main-1795638833627.webp",
            isCutout: true
          },
          {
            num: "47",
            name: "Camomila com Lavanda",
            price: "R$ 10,00",
            sizes: "P 200ml R$ 10 • M 350ml R$ 14",
            desc: "Infusão floral relaxante de camomila e lavanda, livre de cafeína e aromática.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638288856-cutout-1795638289283.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638288856-main-1795638288856.webp",
            isCutout: true
          },
          {
            num: "48",
            name: "Earl Grey Clássico",
            price: "R$ 9,00",
            sizes: "P 200ml R$ 9 • M 350ml R$ 13",
            desc: "Chá preto aromático infusionado com óleo essencial cítrico de bergamota.",
            img: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638029211-cutout-1795638029513.webp",
            fallback: "https://smlyxmwqoxsbuvgrsknh.supabase.co/storage/v1/object/public/product-images/prod_1795638029211-main-1795638029211.webp",
            isCutout: true
          }
        ]
      }
    ]
  }
];
