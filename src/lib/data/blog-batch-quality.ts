import type { BlogPost } from './blog';

/**
 * Lot 1: calitate, mituri și demascări.
 * Acoperă (și depășește) subiectele Olivinity, Maslinescu și D'olive despre usturime,
 * aciditate, fals vs autentic, supermarket, solidificare, testul frigiderului, tipuri de ulei.
 */
export const batchQuality: BlogPost[] = [
  {
    id: 'q1',
    slug: 'de-ce-ustura-uleiul-de-masline-in-gat',
    title: 'De ce ustură în gât uleiul de măsline: ce e oleocanthalul și când usturimea e semn bun',
    excerpt:
      'Usturimea din gât după o linguriță de ulei extravirgin vine de la oleocanthal, un compus care apare doar în uleiul proaspăt. Iată cum o deosebești de arsura unui ulei vechi.',
    date: '26 Octombrie 2026',
    rawDate: '2026-10-26',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_3.webp',
    readTime: '6 min',
    category: 'Ghid de Calitate',
    views: 6120,
    content: `
<p>Iei o linguriță de ulei, îl ții puțin în gură, înghiți, și după o secundă îți vine să tușești. Nu e o alergie și nu e uleiul stricat. Este oleocanthalul, o moleculă din fructul de măslină care iritează receptorii din gât exact ca iuțeala ușoară a unui ardei.</p>

<p>Compusul a fost identificat în 2005 de cercetătorul Gary Beauchamp, la centrul Monell din Philadelphia. El a observat că usturimea uleiului proaspăt semăna cu cea a ibuprofenului sirop, iar analiza a arătat de ce: oleocanthalul acționează asupra acelorași enzime implicate în inflamație.</p>

<div class="stats">
  <div class="stat"><b>2005</b><span>anul în care a fost descris oleocanthalul</span></div>
  <div class="stat"><b>TRPA1</b><span>receptorul din gât pe care îl activează</span></div>
  <div class="stat"><b>Proaspăt</b><span>scade vizibil în câteva luni de la deschidere</span></div>
</div>

<h2>Usturimea bună și arsura rea nu sunt același lucru</h2>

<p>Aici se încurcă mulți cumpărători. Un ulei bun ustură scurt, în partea din spate a gâtului, și dispare în câteva secunde. Un ulei rânced sau oxidat dă altceva: o senzație grea, grasă, care rămâne pe limbă, cu un miros care amintește de nuci vechi, creioane sau vopsea.</p>

<table>
  <thead><tr><th>Semn</th><th>Ulei proaspăt</th><th>Ulei vechi sau stricat</th></tr></thead>
  <tbody>
    <tr><td>Unde se simte</td><td>În gât, la înghițit</td><td>Pe limbă și pe cerul gurii</td></tr>
    <tr><td>Cât durează</td><td>Câteva secunde</td><td>Rămâne minute întregi</td></tr>
    <tr><td>Miros</td><td>Iarbă tăiată, frunză de roșie, migdală verde</td><td>Nuci vechi, plastilină, lipici</td></tr>
    <tr><td>Textură</td><td>Fluidă, curată</td><td>Grasă, lipicioasă</td></tr>
  </tbody>
</table>

<h2>Cum faci testul acasă, ca la un panel de degustare</h2>

<p>Profesioniștii degustă din pahare mici, încălzite în palme. Tu poți face la fel cu o ceașcă de cafea. Toarnă o lingură de ulei, acoperă cu palma și încălzește-l o jumătate de minut. Miroase adânc, apoi soarbe puțin și lasă uleiul să se întindă pe toată gura. La final apasă limba de cerul gurii și înghite.</p>

<ol class="steps">
  <li>Mirosul: cauți ierburi, fructe verzi, roșie. Nu cauți nimic dulceag sau de beci.</li>
  <li>Gustul: o ușoară amăreală pe margini ține de fructul verde și e normală.</li>
  <li>Gâtul: usturimea scurtă confirmă prezența polifenolilor.</li>
</ol>

<div class="callout fact">
  <strong>De știut</strong>
  <p>Un ulei care nu ustură deloc nu este neapărat fals. Poate fi extras din măsline coapte, cu mai puțini polifenoli, sau poate fi pur și simplu vechi. Usturimea este un indiciu, nu o dovadă. Analiza de laborator rămâne singura certitudine.</p>
</div>

<h2>De ce uleiul de supermarket nu mai ustură</h2>

<p>Polifenolii se degradează cu lumina, cu căldura și cu timpul. Un ulei îmbuteliat în sticlă transparentă, depozitat luni întregi pe raft sub neon, pierde mare parte din ei înainte să ajungă la tine. Rămâne un ulei lipsit de caracter, fără amăreală și fără usturime.</p>

<p>Pentru comparație, <a href="/product/ulei-extravirgin-1000ml">uleiul nostru de 1 litru</a> este presat la rece sub 20°C și îmbuteliat în sticlă închisă la culoare, tocmai ca să reziste mai bine la lumină. Dacă îl guști lângă unul de raft, diferența de la gât se simte din prima linguriță.</p>

[[produs:ulei-extravirgin-1000ml]]

<details class="faq">
  <summary>Usturimea din gât înseamnă că uleiul e iritant pentru stomac?</summary>
  <p>Nu. Iritarea este locală și trece în câteva secunde. Dacă ai stomacul sensibil, începe cu o linguriță luată odată cu mâncarea.</p>
</details>
<details class="faq">
  <summary>De ce unele uleiuri ustură mai tare decât altele?</summary>
  <p>Depinde de soi, de momentul recoltării și de vârsta uleiului. Măslinele culese verzi dau mai mulți polifenoli și mai multă usturime.</p>
</details>

[[shop]]
`,
  },
  {
    id: 'q2',
    slug: 'aciditate-ulei-de-masline-ce-inseamna-sub-0-2',
    title: 'Aciditatea uleiului de măsline: ce înseamnă „sub 0,2%” și de ce limita legală de 0,8% nu spune tot',
    excerpt:
      'Legea europeană permite extravirgin până la 0,8% aciditate. Un ulei bine făcut ajunge sub 0,2%. Iată ce măsoară cifra, ce ascunde și ce să mai verifici pe etichetă.',
    date: '25 Octombrie 2026',
    rawDate: '2026-10-25',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_2.webp',
    readTime: '6 min',
    category: 'Ghid de Calitate',
    views: 5340,
    content: `
<p>Aciditatea nu se simte la gust. Un ulei cu 0,8% nu e acru, iar unul cu 0,15% nu e mai dulce. Cifra măsoară câți acizi grași liberi s-au desprins din trigliceride, adică cât s-a stricat fructul înainte să ajungă la presă.</p>

<div class="stats">
  <div class="stat"><b>≤ 0,8%</b><span>limita legală pentru extravirgin în UE</span></div>
  <div class="stat"><b>&lt; 0,20%</b><span>aciditatea uleiului nostru de 1 litru</span></div>
  <div class="stat"><b>&lt; 0,15%</b><span>aciditatea ediției Farga Milenarios</span></div>
</div>

<h2>Ce măsoară de fapt aciditatea</h2>

<p>Într-o măslină sănătoasă, grăsimea este stabilă. Dacă fructul se lovește, stă în grămezi, fermentează sau cade pe pământ și zace zile întregi, enzimele încep să rupă trigliceridele. Rezultatul sunt acizi grași liberi, adică aciditate. De aceea cifra mică spune, indirect, că fructul a fost cules curat și procesat repede.</p>

<p>Contează și ce nu spune. Aciditatea nu arată aroma, nu arată polifenolii și nu arată dacă uleiul e proaspăt. Un ulei cu aciditate mică, dar vechi de doi ani, poate fi deja rânced.</p>

<h2>Cele patru analize pe care le face un laborator</h2>

<table>
  <thead><tr><th>Parametru</th><th>Limită extravirgin</th><th>Ce arată</th></tr></thead>
  <tbody>
    <tr><td>Aciditate liberă</td><td>maximum 0,8%</td><td>Starea fructului la presare</td></tr>
    <tr><td>Indice de peroxizi</td><td>maximum 20 meq O₂/kg</td><td>Cât s-a oxidat uleiul până acum</td></tr>
    <tr><td>K270 (absorbție UV)</td><td>maximum 0,22</td><td>Rafinare sau încălzire excesivă</td></tr>
    <tr><td>Panel senzorial</td><td>fără defecte, cu note de fruct</td><td>Gustul, verificat de degustători</td></tr>
  </tbody>
</table>

<div class="callout warn">
  <strong>Atenție la etichetă</strong>
  <p>Un ulei poate scrie „extravirgin” și să treacă la limită la patru analize, apoi să se strice pe raft în șase luni. Cere întotdeauna anul recoltei și caută ambalajul închis la culoare.</p>
</div>

<h2>De ce sub 0,2% are sens în bucătărie</h2>

<p>La gătit, un ulei cu aciditate redusă rezistă mai bine la căldură, fumegă mai târziu și nu dă acea notă amăruie arsă. La rece, pe salată sau pe pâine, un ulei curat se simte rotund, fără senzația de grăsime grea.</p>

<p>Cifrele noastre vin de pe fișele produselor: <a href="/product/ulei-extravirgin-1000ml">uleiul de 1 litru</a> are aciditate sub 0,20%, iar <a href="/product/ulei-extravirgin-milenarios-500ml">Farga Milenarios</a> coboară sub 0,15%, dintr-o recoltă limitată de măslini cu peste o mie de ani.</p>

[[produse:ulei-extravirgin-1000ml,ulei-extravirgin-farga-500ml,ulei-extravirgin-milenarios-500ml]]

<details class="faq">
  <summary>Aciditatea mică înseamnă ulei mai sănătos?</summary>
  <p>Nu direct. Sănătatea ține de polifenoli și de prospețime. Aciditatea mică este un semn bun despre calitatea fructului, dar nu înlocuiește celelalte analize.</p>
</details>
<details class="faq">
  <summary>Se poate crește aciditatea unui ulei bun după ce îl deschid?</summary>
  <p>Foarte lent. Mai repede se oxidează, adică peroxizii cresc. De aceea contează sticla închisă la culoare și dopul bine strâns.</p>
</details>
`,
  },
  {
    id: 'q3',
    slug: 'cum-recunosti-ulei-masline-contrafacut-romania',
    title: 'Cum recunoști un ulei de măsline fals sau slab: ce merge acasă și ce nu merge deloc',
    excerpt:
      'Testul frigiderului și cel cu lingura nu dovedesc nimic. Iată cele patru verificări care contează: eticheta, ambalajul, mirosul și prețul.',
    date: '24 Octombrie 2026',
    rawDate: '2026-10-24',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_oregano_piper.webp',
    readTime: '7 min',
    category: 'Ghid de Calitate',
    views: 4890,
    content: `
<p>Un litru de ulei extravirgin bun nu poate costa cât un litru de ulei de floarea-soarelui, pentru simplul motiv că 5 până la 10 kilograme de măsline dau un singur litru. Când prețul de raft nu are logică, produsul nu are nici el.</p>

<p>Falsificarea la ulei de măsline nu înseamnă mereu ulei de semințe colorat. Cel mai des este vorba de ulei vechi sau rafinat, vândut cu eticheta „extravirgin”, sau de amestecuri cu uleiuri de calitate inferioară.</p>

<h2>Verificarea 1: eticheta spune de unde vine</h2>

<p>Caută o origine clară: o țară, o regiune, ideal un producător. Formulele de tipul „amestec de uleiuri din UE și din afara UE” înseamnă loturi cumpărate de la mai multe surse, fără trasabilitate. Mai caută anul recoltei, nu doar data de expirare.</p>

<h2>Verificarea 2: ambalajul</h2>

<p>Lumina distruge clorofila și polifenolii. Sticla transparentă sau plasticul transparent sunt semnale proaste. Un ulei serios stă în sticlă închisă la culoare, cu dop care se închide etanș.</p>

<h2>Verificarea 3: mirosul și gustul</h2>

<p>Ulei bun: miros de iarbă, frunză de roșie, fruct verde, uneori migdală. Ulei slab: miros dulceag, de ulei vechi, de ceară, de nuci stătute. În gură, uleiul bun e viu și usucă ușor limba, iar în gât ustură scurt.</p>

<h2>Testele de acasă: ce merită și ce nu</h2>

<table>
  <thead><tr><th>Test</th><th>Se spune că dovedește</th><th>În realitate</th></tr></thead>
  <tbody>
    <tr><td>Frigiderul</td><td>Uleiul bun se solidifică</td><td><span class="bad">Nu e concludent.</span> Depinde de soi și de conținutul de grăsimi saturate</td></tr>
    <tr><td>Lingura la flacără</td><td>Uleiul pur arde curat</td><td><span class="bad">Nu dovedește nimic</span> despre autenticitate</td></tr>
    <tr><td>Mirosul și gustul</td><td>Prospețime, defecte</td><td><span class="good">Cel mai bun test practic</span></td></tr>
    <tr><td>Eticheta și anul recoltei</td><td>Trasabilitate</td><td><span class="good">Verificare reală</span></td></tr>
  </tbody>
</table>

<div class="callout">
  <strong>Regula simplă</strong>
  <p>Dacă producătorul nu spune clar de unde vine uleiul, cine l-a presat și în ce an, nu ai ce verifica. Pentru noi, fișa fiecărui produs are origine, metodă de presare și aciditate.</p>
</div>

<h2>Cum arată un ulei cu trasabilitate</h2>

<p>La <a href="/product/ulei-extravirgin-1000ml">uleiul de 1 litru</a> scrie pe fișă: presat la rece sub 20°C, origine Traiguera, Spania, aciditate sub 0,20%. Nu e magie, e doar informație verificabilă. Ediția <a href="/product/ulei-extravirgin-milenarios-500ml">Farga Milenarios</a> merge mai departe: măslini monumentali, sticle numerotate, aciditate sub 0,15%.</p>

[[produs:ulei-extravirgin-milenarios-500ml]]

<details class="faq">
  <summary>Un ulei ieftin poate fi extravirgin autentic?</summary>
  <p>Poate, dar la prețuri foarte mici marja nu mai acoperă recolta, presarea și transportul. Verifică atent anul recoltei și ambalajul.</p>
</details>
<details class="faq">
  <summary>Care e cel mai sigur semn de ulei rânced?</summary>
  <p>Mirosul de nuci vechi sau de plastilină și o senzație grea, grasă, care rămâne pe limbă.</p>
</details>

[[shop]]
`,
  },
  {
    id: 'q4',
    slug: 'testul-frigiderului-ulei-de-masline-mit-sau-adevar',
    title: 'Testul frigiderului la uleiul de măsline: de ce nu dovedește nimic și ce faci dacă s-a solidificat',
    excerpt:
      'Uleiul de măsline se tulbură sub 10°C, indiferent dacă e bun sau slab. Ce se întâmplă în sticlă și cum îl readuci la normal fără să-l strici.',
    date: '23 Octombrie 2026',
    rawDate: '2026-10-23',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline.webp',
    readTime: '5 min',
    category: 'Ghid de Calitate',
    views: 4210,
    content: `
<p>Ai lăsat sticla pe pervaz în ianuarie și acum uleiul e tulbure, cu grunji albi. Nu l-ai stricat. Grăsimile din ulei cristalizează la frig, iar fenomenul se întoarce complet la temperatura camerei.</p>

<h2>De ce se solidifică</h2>

<p>Uleiul de măsline este un amestec de grăsimi cu puncte de topire diferite. Fracțiunile mai saturate încep să cristalizeze pe la 7 până la 10°C, iar sub 5°C aproape tot uleiul devine pastos. Un ulei bogat în acid oleic se tulbură mai târziu, unul cu mai multe grăsimi saturate mai devreme. Diferența depinde de soi, de recoltă și de temperatura iernii.</p>

<h2>De ce testul frigiderului nu merge</h2>

<p>Ideea circulă de ani: dacă uleiul se închide la culoare și se solidifică în frigider, e extravirgin. Greșit. Un ulei rafinat sau amestecat se poate solidifica la fel, iar un extravirgin autentic, bogat în grăsimi nesaturate, poate rămâne lichid mult mai mult. Testul nu distinge nimic util.</p>

<table>
  <thead><tr><th>Ce observi în frigider</th><th>Ce înseamnă</th></tr></thead>
  <tbody>
    <tr><td>Uleiul se solidifică complet</td><td>Doar că are multe grăsimi cu punct de topire ridicat. Nu spune nimic despre calitate</td></tr>
    <tr><td>Uleiul rămâne lichid</td><td>Poate avea proporții diferite de acizi grași. Nu e semn de fals</td></tr>
    <tr><td>Se separă în straturi</td><td>Amestec de uleiuri sau ulei îmbătrânit. Merită un test de miros</td></tr>
  </tbody>
</table>

<h2>Ce faci dacă s-a solidificat</h2>

<ol class="steps">
  <li>Mută sticla într-o cameră la 18 până la 22°C.</li>
  <li>Așteaptă câteva ore. Nu pune sticla lângă calorifer și nu o încălzi în apă fierbinte.</li>
  <li>Agită ușor. Dacă uleiul revine limpede și miroase curat, e în regulă.</li>
</ol>

<div class="callout warn">
  <strong>Greșeala frecventă</strong>
  <p>Mulți încălzesc uleiul în cratiță ca să se topească mai repede. Temperatura prea mare degradează polifenolii și aromele. Răbdarea costă mai puțin.</p>
</div>

<h2>Cum eviți problema iarna</h2>

<p>Ține sticla într-un dulap la 14 până la 18°C, departe de geam și de plită. Pentru uz zilnic, un format mai mic, cum este <a href="/product/ulei-extravirgin-farga-500ml">sticla de 500 ml</a>, se consumă înainte să apuce să se strice. Pentru familii mari rămâne mai avantajos litrul.</p>

[[produse:ulei-extravirgin-farga-500ml,ulei-extravirgin-1000ml]]

<details class="faq">
  <summary>Dacă uleiul s-a solidificat și s-a topit de mai multe ori, se strică?</summary>
  <p>Nu din cauza asta. Ciclurile frig-cald nu schimbă compoziția. Contează lumina, aerul și timpul, nu cristalizarea.</p>
</details>
`,
  },
  {
    id: 'q5',
    slug: 'extravirgin-virgin-sau-rafinat-diferente-ulei-de-masline',
    title: 'Extravirgin, virgin sau rafinat: diferențele reale dintre tipurile de ulei de măsline',
    excerpt:
      'Extravirgin, virgin, lampante, „pure”, pomace. Ce înseamnă fiecare categorie, ce parametri o definesc și când are sens să plătești mai mult.',
    date: '22 Octombrie 2026',
    rawDate: '2026-10-22',
    author: 'Primera Top',
    image: '/images/recenzii/recenzie_ulei_masline_4.webp',
    readTime: '7 min',
    category: 'Ghid de Calitate',
    views: 4650,
    content: `
<p>Eticheta „ulei de măsline” poate acoperi produse foarte diferite. Între un extravirgin presat la rece și un ulei „pure” e aceeași distanță ca între un suc stors și un sirop cu aromă de fruct.</p>

<h2>Categoriile oficiale, pe înțelesul tuturor</h2>

<table>
  <thead><tr><th>Categorie</th><th>Aciditate</th><th>Cum se obține</th><th>Gust</th></tr></thead>
  <tbody>
    <tr><td>Extravirgin</td><td>max. 0,8%</td><td>Doar prin presare sau extracție mecanică, fără solvenți</td><td>Fructat, cu note verzi, fără defecte</td></tr>
    <tr><td>Virgin</td><td>max. 2%</td><td>Tot mecanic, dar cu mici defecte senzoriale</td><td>Mai plat, mai puțin viu</td></tr>
    <tr><td>Lampante</td><td>peste 2%</td><td>Nu e destinat consumului direct</td><td>Defecte clare, se rafinează</td></tr>
    <tr><td>„Pure” sau rafinat</td><td>Foarte mică, după rafinare</td><td>Lampante rafinat chimic, cu puțin virgin adăugat</td><td>Neutru, fără caracter</td></tr>
    <tr><td>Pomace</td><td>Variabilă</td><td>Din turta rămasă, cu solvenți, apoi rafinat</td><td>Foarte neutru</td></tr>
  </tbody>
</table>

<h2>Ce înseamnă „presat la rece”</h2>

<p>Pasta de măsline se frământă și se separă fără a depăși 27°C, conform regulilor europene pentru mențiunea „la rece”. În practică, producătorii serioși rămân mult sub limită. Uleiul nostru de 1 litru este extras sub 20°C, conform fișei de produs.</p>

<div class="callout fact">
  <strong>De știut</strong>
  <p>Cuvântul „extravirgin” se obține nu doar prin analize chimice, ci și prin degustare. Un panel autorizat trebuie să confirme că nu există defecte senzoriale.</p>
</div>

<h2>Când merită un extravirgin și când e suficient altceva</h2>

<div class="proscons">
  <div class="pros">
    <strong>Extravirgin</strong>
    <ul>
      <li>Salate, paste, pâine, supe, legume la cuptor</li>
      <li>Prăjit moderat și sotat, fără probleme</li>
      <li>Păstrează polifenolii și aroma</li>
    </ul>
  </div>
  <div class="cons">
    <strong>Rafinat sau „pure”</strong>
    <ul>
      <li>Neutru la gust, potrivit când nu vrei aromă</li>
      <li>Fără polifenoli, fără caracter</li>
      <li>Prețul nu justifică, de multe ori, diferența față de un extravirgin bun</li>
    </ul>
  </div>
</div>

<h2>Cum aleg cele trei formate ale noastre</h2>

<p>Pentru gătit zilnic, litrul din <a href="/product/ulei-extravirgin-1000ml">Aceites Peset 1 litru</a> acoperă tigaia, cuptorul și salata. Pentru consum la rece și cadouri, <a href="/product/ulei-extravirgin-farga-500ml">sticla de 500 ml</a> se termină repede și rămâne proaspătă. Iar pentru un ulei de degustare, <a href="/product/ulei-extravirgin-milenarios-500ml">Farga Milenarios</a> este o ediție limitată, cu sticle numerotate.</p>

[[produse:ulei-extravirgin-1000ml,ulei-extravirgin-farga-500ml,ulei-extravirgin-milenarios-500ml]]

<details class="faq">
  <summary>Uleiul „light” este mai ușor?</summary>
  <p>Nu. „Light” se referă la gust, nu la calorii. Toate uleiurile au aproximativ 900 kcal la 100 g.</p>
</details>
<details class="faq">
  <summary>Se poate găti cu extravirgin?</summary>
  <p>Da, la temperaturile obișnuite din bucătărie. Detaliile sunt în articolul nostru despre punctul de fum.</p>
</details>
`,
  },
];
