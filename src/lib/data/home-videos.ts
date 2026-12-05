const R2_BASE = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || "https://media.primeratop.ro";

export interface HomeVideoReel {
  id: string;
  title: string;
  titleEn: string;
  videoUrl: string;
  posterUrl: string;
  tag: string;
  tagEn: string;
  description: string;
  descriptionEn: string;
}

export const HOME_VIDEO_REELS: HomeVideoReel[] = [
  {
    id: "reel-01",
    title: "Salată Proaspătă cu Dressing Fin de Măsline",
    titleEn: "Fresh Salad with Olive Oil Dressing",
    videoUrl: `${R2_BASE}/video_home/video_01_publer_salata.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_01_publer_salata.jpg`,
    tag: "Salate & Verdețuri",
    tagEn: "Salads & Greens",
    description: "Dressing catifelat turnat peste un mix crocant de salată.",
    descriptionEn: "Silky olive dressing poured over crisp salad greens."
  },
  {
    id: "reel-02",
    title: "Pui Aurit la Cuptor cu Sos Smântână și Roșii",
    titleEn: "Oven-Roasted Golden Chicken with Creamy Sauce",
    videoUrl: `${R2_BASE}/video_home/video_02_publer_pui.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_02_publer_pui.jpg`,
    tag: "Fripturi & Cuptor",
    tagEn: "Roasts & Oven",
    description: "Carne fragedă rumenită cu crustă suculentă și sos aromat.",
    descriptionEn: "Tender roasted chicken with rich aromatic sauce."
  },
  {
    id: "reel-03",
    title: "Paste Fierbinți Amestecate cu Ulei Extravirgin",
    titleEn: "Hot Pasta Tossed in Extra Virgin Olive Oil",
    videoUrl: `${R2_BASE}/video_home/video_03_publer_paste.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_03_publer_paste.jpg`,
    tag: "Paste & Tradiție",
    tagEn: "Pasta & Tradition",
    description: "Paste proaspete îmbrăcate într-un strat mătăsos de măsline presate la rece.",
    descriptionEn: "Fresh pasta coated in cold-pressed extra virgin olive oil."
  },
  {
    id: "reel-04",
    title: "Pâine Caldă de Casă Frântă cu Ulei Aromat",
    titleEn: "Warm Homemade Bread with Olive Oil",
    videoUrl: `${R2_BASE}/video_home/video_04_publer_paine.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_04_publer_paine.jpg`,
    tag: "Panificație Artizanală",
    tagEn: "Artisan Bread",
    description: "Miez pufos și aburind, uns cu ulei extravirgin proaspăt.",
    descriptionEn: "Steaming fluffy homemade bread dipped in olive oil."
  },
  {
    id: "reel-05",
    title: "Pizza Artizanală Tăiată la Masă",
    titleEn: "Artisan Pizza Sliced at the Table",
    videoUrl: `${R2_BASE}/video_home/video_05_publer_pizza.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_05_publer_pizza.jpg`,
    tag: "Pizza & Focaccia",
    tagEn: "Pizza & Focaccia",
    description: "Crustă crocantă, mozzarella topită și ulei de măsline turnat generos.",
    descriptionEn: "Crispy crust, melted mozzarella and a generous olive oil drizzle."
  },
  {
    id: "reel-06",
    title: "Orez Prăjit Aromat cu Ciuperci și Verdeață",
    titleEn: "Fried Rice with Mushrooms and Fresh Herbs",
    videoUrl: `${R2_BASE}/video_home/video_06_publer_orez.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_06_publer_orez.jpg`,
    tag: "Gourmet Rapid",
    tagEn: "Quick Gourmet",
    description: "Bob cu bob infuzat cu arome nobile mediteraneene.",
    descriptionEn: "Infused rice with rich Mediterranean notes."
  },
  {
    id: "reel-07",
    title: "Tigaie Rustică cu Brânzeturi și Oregano",
    titleEn: "Rustic Skillet with Cheese and Wild Oregano",
    videoUrl: `${R2_BASE}/video_home/video_07_tigaie_oregano.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_07_tigaie_oregano.jpg`,
    tag: "Oregano Sălbatic",
    tagEn: "Wild Oregano",
    description: "Aperitiv cald la cuptor stropit din belșug cu ulei infuzat.",
    descriptionEn: "Warm baked appetizer generously drizzled with oregano oil."
  },
  {
    id: "reel-08",
    title: "Friptură Seducătoare Rumenită la Tigaie",
    titleEn: "Pan-Seared Gourmet Steak",
    videoUrl: `${R2_BASE}/video_home/video_08_friptura_carne.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_08_friptura_carne.jpg`,
    tag: "Carne Gourmet",
    tagEn: "Gourmet Meat",
    description: "Crustă impecabilă și savoare intensă de măsline virgine.",
    descriptionEn: "Perfect sear with intense extra virgin flavor."
  },
  {
    id: "reel-09",
    title: "Brânză Coaptă cu Crustă Aurie și Ulei Infuzat",
    titleEn: "Baked Cheese with Golden Crust",
    videoUrl: `${R2_BASE}/video_home/video_09_branza_cuptor.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_09_branza_cuptor.jpg`,
    tag: "Delicatese Calde",
    tagEn: "Warm Delicacies",
    description: "Textură cremoasă care se topește pe pâinea prăjită.",
    descriptionEn: "Melted creamy texture perfect for crusty bread."
  },
  {
    id: "reel-10",
    title: "Felie Gourmet de Pizza cu Ulei Picant",
    titleEn: "Spicy Pizza Slice with Chilli Oil",
    videoUrl: `${R2_BASE}/video_home/video_10_felie_pizza.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_10_felie_pizza.jpg`,
    tag: "Chilli & Picant",
    tagEn: "Chilli & Spicy",
    description: "Iuțeală plăcută și căldură rotundă care amplifică ingredientele.",
    descriptionEn: "Warm, smooth kick that elevates every bite."
  },
  {
    id: "reel-11",
    title: "Mușchi Fraged cu Sos Velouté și Ierburi",
    titleEn: "Tender Tenderloin with Velvety Sauce",
    videoUrl: `${R2_BASE}/video_home/video_11_muschi_sos.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_11_muschi_sos.jpg`,
    tag: "Haute Cuisine",
    tagEn: "Haute Cuisine",
    description: "Preparat de restaurant gătit cu ușurință în confortul casei.",
    descriptionEn: "Restaurant-quality plate cooked at home with ease."
  },
  {
    id: "reel-12",
    title: "Degustare Clasic: Ulei de Măsline Extravirgin Pur",
    titleEn: "Pure Extra Virgin Olive Oil Tasting",
    videoUrl: `${R2_BASE}/video_home/video_12_ulei_de_masline.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_12_ulei_de_masline.jpg`,
    tag: "Extravirgin Pur",
    tagEn: "Pure Extra Virgin",
    description: "Gustul autentic al măslinelor spaniole presate mecanic la rece.",
    descriptionEn: "Authentic taste of Spanish olives cold-pressed to perfection."
  },
  {
    id: "reel-13",
    title: "Bruschete Festivă cu Ulei de Oregano",
    titleEn: "Festive Bruschetta with Oregano Oil",
    videoUrl: `${R2_BASE}/video_home/video_13_ulei_oregano.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_13_ulei_oregano.jpg`,
    tag: "Oregano Mediteranean",
    tagEn: "Mediterranean Oregano",
    description: "Roșii proaspete, brânză albă și parfum de munte.",
    descriptionEn: "Fresh tomatoes, white cheese and wild herb perfume."
  },
  {
    id: "reel-14",
    title: "Tigaie Picantă cu Ulei de Piper Negru",
    titleEn: "Black Pepper Olive Oil Pan Dish",
    videoUrl: `${R2_BASE}/video_home/video_14_ulei_piper.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_14_ulei_piper.jpg`,
    tag: "Piper Negru Nobil",
    tagEn: "Black Pepper",
    description: "Note picante și pământii infuzate la rece pentru savoare maximă.",
    descriptionEn: "Earthy, bold pepper notes infused for maximum flavor."
  },
  {
    id: "reel-15",
    title: "Desert Pufos cu Ulei Extravirgin de Portocale",
    titleEn: "Fluffy Pastry with Orange Olive Oil",
    videoUrl: `${R2_BASE}/video_home/video_15_ulei_portocale.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_15_ulei_portocale.jpg`,
    tag: "Portocală de Valencia",
    tagEn: "Valencia Orange",
    description: "Parfum natural de citrice spaniole în preparate dulci și sărate.",
    descriptionEn: "Natural Spanish citrus perfume for sweet and savory dishes."
  },
  {
    id: "reel-16",
    title: "Pui Copt cu Ulei de Usturoi Mediteranean",
    titleEn: "Roast Chicken with Garlic Olive Oil",
    videoUrl: `${R2_BASE}/video_home/video_16_ulei_usturoi.mp4`,
    posterUrl: `${R2_BASE}/video_home/video_16_ulei_usturoi.jpg`,
    tag: "Usturoi Copt",
    tagEn: "Roasted Garlic",
    description: "Aromă bogată și delicată fără amărăciune sau arsuri.",
    descriptionEn: "Rich, delicate garlic flavor without any bitterness."
  }
];
