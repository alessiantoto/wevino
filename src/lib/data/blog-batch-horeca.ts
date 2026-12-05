import type { BlogPost } from './blog';

/**
 * Lot 2: HoReCa, retail și B2B.
 * Calculele folosesc prețurile reale din magazin: 1 L = 89,90 lei, 500 ml = 59,90 lei,
 * 250 ml aromatizat = 44,90 lei, Farga Milenarios 500 ml = 199,90 lei.
 */
export const batchHoreca: BlogPost[] = [
  {
    id: 'h1',
    slug: 'ulei-masline-restaurante-horeca-profitabilitate-calitate',
    title: 'Ulei de măsline pentru restaurant: cât costă de fapt o porție și cum crește marja cu 1 leu',
    excerpt:
      'O porție de finisaj înseamnă 5 până la 10 ml de ulei. Cu prețurile reale din magazin, diferența între un ulei bun și unul ieftin e sub un leu pe farfurie.',
    date: '21 Octombrie 2026',
    rawDate: '2026-10-21',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_4.webp',
    readTime: '6 min',
    category: 'HoReCa',
    views: 3980,
    content: `
<p>Un bucătar-șef care schimbă uleiul din sticla de pe masă nu schimbă bugetul restaurantului. Schimbă un cost de sub un leu pe farfurie și, în schimb, primul lucru pe care oaspetele îl gustă cu pâinea.</p>

<h2>Calculul pe care îl poți refaci singur</h2>

<p>O linguriță plină are în jur de 5 ml, o lingură are 15 ml. Un fir de finisaj peste paste sau friptură înseamnă de obicei 5 până la 10 ml. Cu prețurile din magazin, calculul arată așa:</p>

<table>
  <thead><tr><th>Produs</th><th>Preț</th><th>Cost pe 10 ml</th><th>Folosire potrivită</th></tr></thead>
  <tbody>
    <tr><td>Extravirgin 1 litru</td><td>89,90 lei</td><td>0,90 lei</td><td>Gătit, marinate, baza salatelor</td></tr>
    <tr><td>Extravirgin 500 ml</td><td>59,90 lei</td><td>1,20 lei</td><td>Pâine, salate, finisaj</td></tr>
    <tr><td>Aromatizat 250 ml</td><td>44,90 lei</td><td>1,80 lei</td><td>Doar finisaj, 3 până la 5 ml pe farfurie</td></tr>
    <tr><td>Farga Milenarios 500 ml</td><td>199,90 lei</td><td>4,00 lei</td><td>Degustare, meniuri de autor</td></tr>
  </tbody>
</table>

<div class="callout fact">
  <strong>Exemplu concret</strong>
  <p>Un ulei de supermarket la 30 de lei litrul costă 0,30 lei pe 10 ml. Litrul nostru costă 0,90 lei. Diferența este de 60 de bani pe porție. La 100 de porții pe zi înseamnă 60 de lei, adică prețul unui desert vândut în plus.</p>
</div>

<h2>Unde se întoarce banul</h2>

<p>Nu din discount, ci din ce poți cere pe farfurie. Un preparat cu „ulei extravirgin din Spania, presat la rece” poate suporta 3 până la 5 lei în plus, fără ca oaspetele să simtă o diferență de preț. Nu e o regulă, e un test pe care îl faci în meniu o lună și îl compari cu vânzările de dinainte.</p>

<div class="stats">
  <div class="stat"><b>0,60 lei</b><span>diferență de cost per porție față de un ulei de 30 lei/L</span></div>
  <div class="stat"><b>1 L</b><span>acoperă aproximativ 100 de porții de 10 ml</span></div>
  <div class="stat"><b>3 lei</b><span>adaos realist pe preparat, de testat în meniu</span></div>
</div>

<h2>Ce alegi pentru fiecare funcție din bucătărie</h2>

<p>Baza pentru tigaie, cuptor și marinate este <a href="/product/ulei-extravirgin-1000ml">litrul de 1 litru</a>. Pentru finisajul de la masă, un aromatizat de 250 ml durează mult, pentru că se folosesc doar câteva picături. Dacă ai nevoie de cantități mai mari pentru un lanț sau pentru un eveniment, scrie-ne pe <a href="/contact">pagina de contact</a> și îți facem o ofertă pe volum.</p>

[[produse:ulei-extravirgin-1000ml,ulei-extravirgin-trufe-250ml,ulei-extravirgin-picant-negru-250ml]]

[[shop:Comandă pentru restaurantul tău direct din magazin]]

<details class="faq">
  <summary>Cât ulei consumă un restaurant într-o lună?</summary>
  <p>Depinde de meniu. La 100 de porții pe zi cu 10 ml de finisaj, ajungi la circa 26 de litri pe lună, fără gătit. Adaugă separat consumul din tigaie și cuptor.</p>
</details>
<details class="faq">
  <summary>Merită uleiul aromatizat pe o farfurie de restaurant?</summary>
  <p>Da, dacă îl folosești doar la finisaj. 3 până la 5 ml schimbă un risotto sau o pizza și costă aproximativ 0,60 până la 0,90 lei.</p>
</details>
`,
  },
  {
    id: 'h2',
    slug: 'ulei-de-gatit-vs-ulei-de-finisaj-bucatarie-profesionala',
    title: 'Ulei de gătit și ulei de finisaj: cum împarți cele două roluri într-o bucătărie profesională',
    excerpt:
      'Același extravirgin nu trebuie să facă și sotat, și finisaj. Cum împarți uleiul pe linia caldă și la plating, ca să nu plătești aroma pe care o arzi în tigaie.',
    date: '20 Octombrie 2026',
    rawDate: '2026-10-20',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_2.webp',
    readTime: '5 min',
    category: 'HoReCa',
    views: 3410,
    content: `
<p>Cea mai frecventă risipă din bucătăriile care folosesc ulei bun este simplă: același ulei scump, cu aromă fină, ajunge în tigaia încinsă, unde aroma se evaporă în primele secunde. Se plătește ce nu se mai gustă.</p>

<h2>Ce face fiecare ulei</h2>

<table>
  <thead><tr><th>Rol</th><th>Unde se folosește</th><th>Ce cauți la ulei</th></tr></thead>
  <tbody>
    <tr><td>Ulei de lucru</td><td>Sotat, marinate, cuptor, baza sosurilor</td><td>Aciditate mică, stabilitate la căldură, preț corect pe litru</td></tr>
    <tr><td>Ulei de finisaj</td><td>Peste preparatul gata, la plating</td><td>Aromă intensă, culoare, caracter</td></tr>
    <tr><td>Ulei aromatizat</td><td>Câteva picături, la ultimul moment</td><td>Aromă clară, fără foc direct</td></tr>
  </tbody>
</table>

<h2>Linia caldă: litrul de zi cu zi</h2>

<p>Pentru tigaie și cuptor ai nevoie de un extravirgin curat, cu aciditate sub 0,20%, care fumegă târziu. <a href="/product/ulei-extravirgin-1000ml">Uleiul de 1 litru</a> este gândit pentru asta: rotund, fără amăreală dominantă, ușor de dozat. Îl folosești la rumenit legume, la marinat carnea și la baza unui sos.</p>

[[produs:ulei-extravirgin-1000ml]]

<h2>Plating: aroma care nu se gătește</h2>

<p>Aici intră sticlele mici. Un fir de ulei cu rozmarin pe o carne odihnită, câteva picături cu trufe pe un risotto, un ulei cu lămâie pe un pește alb. Căldura farfuriei eliberează aroma exact în fața oaspetelui. Ele sunt făcute din ulei extravirgin și aromă naturală, deci ținute departe de focul direct.</p>

<div class="callout warn">
  <strong>Regula liniei calde</strong>
  <p>Orice ulei aromatizat se pune după ce preparatul a ieșit din tigaie sau din cuptor. La foc direct aroma se pierde și rămâne doar costul.</p>
</div>

[[produse:ulei-extravirgin-trufe-250ml,ulei-extravirgin-rozmarin-250ml,ulei-extravirgin-lamaie-250ml]]

<h2>Cum organizezi stația, pas cu pas</h2>

<ol class="steps">
  <li>Un litru de ulei de lucru lângă plită, într-un dozator sau în sticla originală.</li>
  <li>Două sau trei sticle aromatizate la plating, alese după meniu.</li>
  <li>O sticlă separată pentru pâinea de masă, ca să nu amesteci rolurile.</li>
  <li>Etichetezi data deschiderii, iar uleiul de masă se schimbă la 6 până la 8 săptămâni.</li>
</ol>

<details class="faq">
  <summary>Pot folosi uleiul aromatizat la gătit?</summary>
  <p>Nu e rentabil. Aroma se pierde la foc, iar prețul pe litru e mai mare decât al uleiului de lucru.</p>
</details>

[[shop]]
`,
  },
  {
    id: 'h3',
    slug: 'ulei-masline-pizza-napoletana-paste-focaccia',
    title: 'Ulei de măsline la pizza: cât pui înainte de cuptor, cât după și când nu pui deloc',
    excerpt:
      'Pizzaiolii napoletani toarnă uleiul în doi timpi. Înainte de cuptor ca să nu se usuce brânza, după cuptor pentru aromă. Ce funcționează acasă și într-o pizzerie.',
    date: '19 Octombrie 2026',
    rawDate: '2026-10-19',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_anima_picante_2.webp',
    readTime: '5 min',
    category: 'HoReCa',
    views: 3990,
    content: `
<p>La un cuptor cu lemn de 450°C, o pizza se coace în 60 până la 90 de secunde. Într-un timp atât de scurt, uleiul pus înainte are un singur rol: să protejeze suprafața. Aroma adevărată se pune după.</p>

<h2>Înainte de cuptor: un fir subțire în spirală</h2>

<p>Faci un cerc scurt de ulei de bază peste sosul de roșii și mozzarella. Nu toarni o baltă. Uleiul separă brânza de aerul fierbinte, o ajută să se topească lucios și leagă sucul roșiilor într-un strat mătăsos. Pentru acest pas ajunge un ulei de lucru curat, ca <a href="/product/ulei-extravirgin-1000ml">litrul de 1 litru</a>.</p>

<h2>După cuptor: aici intră aroma</h2>

<p>Când pizza iese, căldura de pe suprafață activează aromele. Câteva picături pe cornicione sau pe centru schimbă complet gustul. Alegerea depinde de rețetă.</p>

<table>
  <thead><tr><th>Pizza</th><th>Ulei după cuptor</th><th>Efect</th></tr></thead>
  <tbody>
    <tr><td>Margherita</td><td>Busuioc</td><td>Parfum de busuioc proaspăt, fără frunze arse</td></tr>
    <tr><td>Marinara, focaccia albă</td><td>Oregano sau usturoi</td><td>Aromă de brutărie italiană</td></tr>
    <tr><td>Diavola, salam picant</td><td>Chilli, iuțeală 6 sau 8 din 10</td><td>Căldură curată, fără gust de ardei ars</td></tr>
    <tr><td>Pizza cu ciuperci</td><td>Hribi sau trufe</td><td>Adâncime de pădure, bogăție la final</td></tr>
  </tbody>
</table>

[[produse:ulei-extravirgin-busuioc-250ml,ulei-extravirgin-oregano-250ml,ulei-extravirgin-picant-negru-250ml]]

<div class="callout">
  <strong>Pentru pizzerii</strong>
  <p>Pune pe masă o sticlă de ulei picant, cu iuțeala scrisă pe etichetă. Clienții se servesc singuri, iar tu vinzi o aromă fără să mai gătești nimic în plus.</p>
</div>

<h2>Cuptorul de acasă: ce se schimbă</h2>

<p>Un cuptor electric ajunge la 250°C și coace pizza în 8 până la 10 minute. Aici uleiul din aluat și o picătură înainte de cuptor ajută la crustă, iar arome tot după, la fel ca în pizzerie. Pentru aluat ia o lingură de ulei la un kilogram de făină, ca să se întindă ușor și să nu se usuce.</p>

<details class="faq">
  <summary>Se pune ulei în aluat de pizza?</summary>
  <p>Da, mică parte, în jur de o lingură la un kilogram de făină. Aluatul napoletan clasic nu conține ulei, dar o variantă acasă capătă flexibilitate.</p>
</details>

[[shop]]
`,
  },
  {
    id: 'h4',
    slug: 'ulei-de-masline-pentru-paine-restaurant-oliviera-de-masa',
    title: 'Ulei pentru pâinea de masă într-un restaurant: prima impresie costă mai puțin decât crezi',
    excerpt:
      'Oaspetele gustă uleiul de pe masă înainte de orice preparat. Cum alegi uleiul, cum îl servești igienic și cât costă 10 ml de impresie bună.',
    date: '18 Octombrie 2026',
    rawDate: '2026-10-18',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_3.webp',
    readTime: '5 min',
    category: 'HoReCa',
    views: 2760,
    content: `
<p>Pâinea ajunge pe masă la cinci minute după ce oaspetele se așază, iar uleiul de lângă ea este prima ta carte de vizită gustativă. Un ulei râncezit, păstrat săptămâni întregi într-o olivieră pe masă, strică impresia mai repede decât o chelneriță întârziată.</p>

<h2>Ce se întâmplă cu uleiul lăsat pe masă</h2>

<p>Olivierele cu dop larg, umplute de la o sticlă mare, expun uleiul la aer și lumină. După câteva săptămâni, mirosul se aplatizează, apare nota de ulei vechi și polifenolii scad. Clientul nu știe de ce, dar simte că ceva nu e curat.</p>

<h2>Cum servești igienic și proaspăt</h2>

<ol class="steps">
  <li>Folosește sticle mici, pe care le schimbi, nu le reumpli la nesfârșit.</li>
  <li>Pune uleiul în farfurii mici, cu un fir de sare, pentru fiecare masă, în loc de olivieră comună.</li>
  <li>Păstrează stocul în sticla originală, închisă la culoare, într-un dulap rece.</li>
  <li>Notează pe sticlă data deschiderii și nu depăși 6 până la 8 săptămâni.</li>
</ol>

<h2>Ce ulei pui la pâine</h2>

<p>Pentru pâine ai nevoie de un ulei care se simte fără ajutor, cu miros curat și o ușoară amăreală. <a href="/product/ulei-extravirgin-farga-500ml">Sticla de 500 ml</a> este formatul ideal: se golește repede și nu apucă să se vechească. Dacă vrei un meniu de degustare cu poveste, <a href="/product/ulei-extravirgin-milenarios-500ml">Farga Milenarios</a> merită o poziție separată în carte.</p>

[[produse:ulei-extravirgin-farga-500ml,ulei-extravirgin-milenarios-500ml]]

<div class="callout fact">
  <strong>Cât costă</strong>
  <p>Un strat generos de ulei pe o farfurie de pâine înseamnă aproximativ 10 ml. Cu sticla de 500 ml asta înseamnă 1,20 lei pe farfurie, iar la ediția Milenarios 4 lei.</p>
</div>

<details class="faq">
  <summary>Merită să iau un ulei diferit pentru pâine?</summary>
  <p>Da, dacă ai preparate cu ulei de lucru în bucătărie. Uleiul de masă se gustă singur, deci trebuie să aibă aromă clară.</p>
</details>

[[shop]]
`,
  },
  {
    id: 'h5',
    slug: 'ulei-de-masline-pentru-magazine-retail-cum-alegi-sortimentul',
    title: 'Ulei de măsline pe raftul unui magazin: ce sortiment ține și ce rămâne nevândut',
    excerpt:
      'Pentru retaileri contează rotația, nu numărul de referințe. Cum construiești un raft cu trei niveluri de preț, fără stocuri care îmbătrânesc.',
    date: '17 Octombrie 2026',
    rawDate: '2026-10-17',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline.webp',
    readTime: '5 min',
    category: 'HoReCa',
    views: 2290,
    content: `
<p>Uleiul stă pe raft mai mult decât orice alt produs gourmet, iar tocmai timpul îl strică. De aceea un raft bun nu se măsoară în număr de sticle, ci în cât de repede se golesc.</p>

<h2>Trei niveluri, nu douăzeci de referințe</h2>

<p>Clienții aleg după un singur criteriu inițial: pentru ce îl iau. Pentru casă, pentru cadou sau pentru ceva special. Poți acoperi asta cu trei niveluri simple.</p>

<table>
  <thead><tr><th>Nivel</th><th>Produs</th><th>Preț recomandat de raft</th><th>Cumpărător</th></tr></thead>
  <tbody>
    <tr><td>Zilnic</td><td>Extravirgin 1 litru</td><td>89,90 lei</td><td>Familii, gătit des</td></tr>
    <tr><td>Aromă și impuls</td><td>Aromatizate 250 ml</td><td>44,90 lei</td><td>Pasionați, pizza, grătar</td></tr>
    <tr><td>Cadou</td><td>Seturi 5 arome, 119 până la 249 lei</td><td>119 până la 249 lei</td><td>Cadouri, sărbători</td></tr>
  </tbody>
</table>

<h2>Ce vinde mai ușor</h2>

<p>Aromatizatele de 250 ml au un avantaj clar: sticla se vede, aroma se explică într-o propoziție și prețul rămâne sub pragul unui cadou spontan. Seturile se vând în noiembrie și decembrie. Litrul rămâne produsul care aduce clientul înapoi.</p>

[[produse:ulei-extravirgin-1000ml,ulei-extravirgin-trufe-250ml,set-mediterana-5-arome]]

<div class="callout warn">
  <strong>Greșeala de raft</strong>
  <p>Sticlele expuse lângă geam sau sub spoturi cu căldură se vechesc în luni. Pune uleiul la umbră, la 14 până la 20°C, și rotește stocul cu cel mai vechi în față.</p>
</div>

<h2>Cum începi</h2>

<p>Nu ai nevoie de zeci de produse la start. Alege trei referințe, urmărește două luni ce se vinde și extinde abia apoi. Dacă vrei condiții de revânzare, scrie-ne pe <a href="/contact">pagina de contact</a> cu numele magazinului și volumul estimat.</p>

[[shop:Vezi toate formatele pe care le poți pune pe raft]]
`,
  },
  {
    id: 'h6',
    slug: 'pachete-cadou-gourmet-corporate-ulei-masline',
    title: 'Cadouri corporate gourmet: de ce un set de ulei se folosește, nu se uită într-un dulap',
    excerpt:
      'Sticla de whisky ajunge uitată, coșul cu produse de masă ajunge la gunoi. Un set de arome de ulei se consumă în săptămâni și amintește de tine la fiecare masă.',
    date: '16 Octombrie 2026',
    rawDate: '2026-10-16',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_busuioc.webp',
    readTime: '5 min',
    category: 'Cadouri',
    views: 3050,
    content: `
<p>Un cadou corporate reușit are o singură proba: se deschide înainte de Revelion. Cutia care rămâne sigilată în birou până în martie nu a transmis nimic. Uleiul aromatizat se deschide din prima seară, pentru că oamenii vor să vadă ce miros are.</p>

<h2>De ce ulei și nu altceva</h2>

<p>Alcoolul împarte oamenii: unii nu beau, alții preferă altceva. Dulciurile se consumă într-o zi. Un set de ulei intră în orice bucătărie, nu cere ocazie și se folosește cu fiecare masă gătită. Fiecare folosire e o amintire discretă a firmei care l-a oferit.</p>

<div class="stats">
  <div class="stat"><b>5 arome</b><span>într-un singur set, fiecare cu altă folosire</span></div>
  <div class="stat"><b>119 lei</b><span>setul cadou de intrare</span></div>
  <div class="stat"><b>249 lei</b><span>colecția de 5 sticle cu suport din lemn</span></div>
</div>

<h2>Cum alegi setul potrivit</h2>

<table>
  <thead><tr><th>Ocazie</th><th>Set recomandat</th><th>De ce</th></tr></thead>
  <tbody>
    <tr><td>Angajați, lot mare</td><td>Set cadou 119 lei</td><td>Preț predictibil, ambalat, gata de oferit</td></tr>
    <tr><td>Parteneri importanți</td><td>Colecția Gourmet, 5 arome cu suport din lemn</td><td>Se vede pe blat, rămâne în bucătărie</td></tr>
    <tr><td>Clienți strategici</td><td>Colecția Mediterana, 5 arome</td><td>Cutie de cadou, aromele de bază mediteraneene</td></tr>
  </tbody>
</table>

[[produse:set-cadou-gourmet,set-gourmet-5-arome,set-mediterana-5-arome]]

<h2>Comenzi pe volum</h2>

<p>Pentru zeci de seturi, discută direct cu noi. Scrie-ne pe <a href="/contact">pagina de contact</a> numărul de pachete și data livrării, iar ne ocupăm de restul. Pentru restaurante și cafenele care vor să ofere un cadou clienților, pagina <a href="/horeca">HoReCa</a> are detalii în plus.</p>

<details class="faq">
  <summary>Se poate personaliza setul cu logo?</summary>
  <p>Scrie-ne pe pagina de contact cu cantitatea dorită. Discutăm variantele disponibile pentru fiecare comandă.</p>
</details>

[[shop]]
`,
  },
  {
    id: 'h7',
    slug: 'cat-ulei-consuma-un-restaurant-calcul-comanda-lunara',
    title: 'Cât ulei consumă un restaurant într-o lună: un calcul simplu ca să nu rămâi fără stoc',
    excerpt:
      'Cu 10 ml pe farfurie și 100 de porții pe zi, un restaurant ajunge la 30 de litri pe lună doar pe finisaj. Iată formula și un tabel cu trei scenarii.',
    date: '15 Octombrie 2026',
    rawDate: '2026-10-15',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_2.webp',
    readTime: '4 min',
    category: 'HoReCa',
    views: 1880,
    content: `
<p>Comanzi prea puțin și rămâi fără ulei într-o sâmbătă plină. Comanzi prea mult și ultimele sticle stau deschise săptămâni. Calculul corect durează două minute.</p>

<h2>Formula</h2>

<div class="callout">
  <strong>Formula</strong>
  <p>Consum lunar în litri = porții pe zi × ml pe porție × zile deschise ÷ 1.000.</p>
</div>

<h2>Trei scenarii reale</h2>

<table>
  <thead><tr><th>Tip local</th><th>Porții pe zi</th><th>ml pe porție</th><th>Litri pe lună (26 de zile)</th></tr></thead>
  <tbody>
    <tr><td>Bistro mic</td><td>40</td><td>8</td><td>8,3 L</td></tr>
    <tr><td>Restaurant mediu</td><td>100</td><td>10</td><td>26 L</td></tr>
    <tr><td>Pizzerie cu livrare</td><td>200</td><td>6</td><td>31 L</td></tr>
  </tbody>
</table>

<p>Rezultatul include doar finisajul și pâinea. Uleiul folosit la gătit se adaugă separat, în funcție de meniu. Pentru o estimare simplă, adaugă 50% la cifra de mai sus.</p>

<h2>Cum ajustezi comanda</h2>

<ol class="steps">
  <li>Măsoară o săptămână cât ulei iese efectiv din stoc.</li>
  <li>Comandă pentru 4 până la 6 săptămâni, nu mai mult, ca să nu stea deschis.</li>
  <li>Păstrează sticlele sigilate la rece și întunecat.</li>
  <li>Folosește litrul pentru gătit și aromatizatele la finisaj, ca să nu consumi aroma în zadar.</li>
</ol>

[[produse:ulei-extravirgin-1000ml,ulei-extravirgin-farga-500ml]]

<p>Dacă ai nevoie de cantități regulate, scrie-ne pe <a href="/contact">pagina de contact</a> cu estimarea ta lunară și îți propunem un ritm de livrare potrivit.</p>

[[shop]]
`,
  },
];
