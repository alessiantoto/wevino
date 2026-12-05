/**
 * Texte scurte, factuale, pentru casetele de produs din articole.
 * Se bazează strict pe fișele reale de produs (aciditate, ingrediente, format).
 */
export interface ProductBlurb {
  tag: string;
  line: string;
}

export const PRODUCT_BLURBS: Record<string, ProductBlurb> = {
  'ulei-extravirgin-1000ml': {
    tag: '1 litru',
    line: 'Uleiul de zi cu zi. Presat la rece sub 20°C, aciditate sub 0,20%, în sticlă de 1 litru.',
  },
  'ulei-extravirgin-farga-500ml': {
    tag: '500 ml',
    line: 'Extravirgin 100%, presat la rece, în sticlă de 500 ml. Pentru salate, pâine și gătit rapid.',
  },
  'ulei-extravirgin-milenarios-500ml': {
    tag: 'Ediție limitată',
    line: 'Farga 100% din măslini de peste 1.000 de ani. Aciditate sub 0,15%, sticle numerotate.',
  },
  'ulei-extravirgin-trufe-250ml': {
    tag: 'Finisaj',
    line: '96% extravirgin, 4% aromă naturală de trufe. Se pune la final, peste paste, ouă sau risotto.',
  },
  'ulei-extravirgin-hribi-250ml': {
    tag: 'Finisaj',
    line: '96% extravirgin, 4% aromă naturală de hribi. Pentru supe cremă, mămăligă și risotto.',
  },
  'ulei-extravirgin-busuioc-250ml': {
    tag: 'Proaspăt',
    line: '96% extravirgin, 4% aromă naturală de busuioc. Pentru roșii, caprese, paste și pizza.',
  },
  'ulei-extravirgin-usturoi-250ml': {
    tag: 'Aglio e olio',
    line: '96% extravirgin, 4% aromă naturală de usturoi. Pâine prăjită, creveți, paste și cartofi.',
  },
  'ulei-extravirgin-oregano-250ml': {
    tag: 'Mediteranean',
    line: '96% extravirgin, 4% aromă naturală de oregano. Pizza, focaccia, salată grecească, brânzeturi.',
  },
  'ulei-extravirgin-rozmarin-250ml': {
    tag: 'Cuptor și grătar',
    line: '96% extravirgin, 4% aromă naturală de rozmarin. Miel, vită, cartofi la cuptor, focaccia.',
  },
  'ulei-extravirgin-piper-250ml': {
    tag: 'Steakhouse',
    line: '96% extravirgin, 4% aromă naturală de piper. Peste friptură, carpaccio și cartofi rumeniți.',
  },
  'ulei-extravirgin-lamaie-250ml': {
    tag: 'Pește și salate',
    line: '96% extravirgin, 4% aromă naturală de lămâie. Pește alb, creveți, salate crocante.',
  },
  'ulei-extravirgin-portocala-250ml': {
    tag: 'Somon și deserturi',
    line: '96% extravirgin, 4% aromă naturală de portocală. Somon, rucola cu fenicul, chec și prăjituri.',
  },
  'ulei-extravirgin-cayenne-250ml': {
    tag: 'Iuțeală 4/10',
    line: '95% extravirgin, 5% extract natural de cayenne. Iuțeală blândă, bună pentru toată familia.',
  },
  'ulei-extravirgin-picant-negru-250ml': {
    tag: 'Iuțeală 6/10',
    line: '95% extravirgin, 5% extract natural de chilli și busuioc. Pizza, bruschete, paste arrabbiata.',
  },
  'ulei-extravirgin-picant-250ml': {
    tag: 'Iuțeală 8/10',
    line: '95% extravirgin, 5% extract natural de chilli roșu. Pentru cine vrea căldură adevărată.',
  },
  'ulei-de-masline-extravirgin-cu-chilli': {
    tag: 'Iuțeală 8/10',
    line: '95% extravirgin, 5% extract natural de chilli roșu. Pentru cine vrea căldură adevărată.',
  },
  'set-mediterana-5-arome': {
    tag: 'Set 5 arome',
    line: 'Cinci sticle de 250 ml într-o cutie de cadou, cu aromele de bază ale bucătăriei mediteraneene.',
  },
  'set-gourmet-5-arome': {
    tag: 'Set 5 arome',
    line: 'Cayenne, usturoi, rozmarin, busuioc și piper, cu suport din lemn masiv inclus.',
  },
  'set-cadou-gourmet': {
    tag: 'Cadou',
    line: 'Set cadou gata ambalat, pentru cine iubește să gătească.',
  },
  'set-gourmet': {
    tag: 'Cadou',
    line: 'Set cadou gata ambalat, pentru cine iubește să gătească.',
  },
  'set-cadou-premium-ulei-de-masline-extravirgin-cu-trufe-negre-rozmarin-2-x-250ml': {
    tag: 'Cadou',
    line: 'Două sticle de 250 ml, cu trufe și rozmarin, într-un ambalaj de cadou.',
  },
};
