-- ==============================================================================
-- MIGRATION: 007_create_articles_table.sql
-- TABELĂ DEDICATĂ PENTRU ARTICOLELE DE BLOG PRIMERA TOP
-- ==============================================================================

-- 1. Creează tabela 'articles'
CREATE TABLE IF NOT EXISTS public.articles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT DEFAULT 'General',
    author TEXT DEFAULT 'Primera Top',
    image TEXT NOT NULL,
    read_time TEXT DEFAULT '5 min',
    is_published BOOLEAN DEFAULT true,
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Indexuri pentru viteză maximă și căutare
CREATE INDEX IF NOT EXISTS idx_articles_slug ON public.articles(slug);
CREATE INDEX IF NOT EXISTS idx_articles_is_published ON public.articles(is_published);
CREATE INDEX IF NOT EXISTS idx_articles_created_at ON public.articles(created_at DESC);

-- 3. Activare Row Level Security (RLS)
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;

-- 4. Politici RLS
-- Oricine (vizitatorii magazinului) poate citi articolele publicate
CREATE POLICY "Oricine poate citi articolele publicate"
    ON public.articles
    FOR SELECT
    USING (is_published = true);

-- Administratorul (prin service_role) are acces complet (creare, editare, ștergere)
CREATE POLICY "Admin full access la articole"
    ON public.articles
    FOR ALL
    USING (auth.role() = 'service_role' OR auth.role() = 'authenticated')
    WITH CHECK (auth.role() = 'service_role' OR auth.role() = 'authenticated');

-- 5. Seeding cu cele 8 articole detaliate bazate pe furnizor și manifestul Primera Top
INSERT INTO public.articles (slug, title, excerpt, content, category, author, image, read_time)
VALUES
(
    'maslinii-milenari-traiguera-farga',
    'Dincolo de Timp: Măslinii de 2.000 de Ani din Traiguera și Secretul Soiului Farga',
    'În inima regiunii spaniole Baix Maestrat, arbori plantați în timpul Imperiului Roman continuă să rodească. Descoperă povestea legendarului măslin Sinfo și de ce soiul Farga este considerat o capodoperă a naturii.',
    '<h2>O Moștenire Vie din Vremea Cezarilor</h2><p>Există locuri pe pământ unde timpul pare să se fi oprit în loc. Unul dintre aceste sanctuare ale naturii este <strong>Traiguera</strong>, o așezare din provincia Castellón, cunoscută în epoca romană sub numele de <em>Thiarjulia</em>. Aici, chiar de-a lungul istoricului drum imperial <strong>Via Augusta</strong>, romanii au sădit livezi de măslini care continuă să trăiască și să rodească până în ziua de astăzi.</p><p>Regiunea adăpostește cea mai mare concentrare de măslini milenari din lume, fiind recunoscută oficial de către <strong>FAO (Organizația Națiunilor Unite pentru Alimentație și Agricultură)</strong> ca <em>Sistem de Patrimoniu Agricol de Importanță Mondială (SIPAM)</em>.</p><h2>„El Olivo de Sinfo”: Cel Mai Monumental Măslin din Spania</h2><p>Punctul culminant al acestei regiuni este arborele legendar cunoscut sub numele de <strong>„Olivo de Sinfo”</strong>. Atestat de experți agronomi și cercetători universitari, acest gigant vegetal are o circumferință a trunchiului de <strong>10,20 metri</strong> măsurată la înălțimea de 1,30 m de sol. Trunchiul său maiestuos, răsucit de secole de vânt mediteranean, își păstrează grosimea pe mai mult de 10 metri înălțime.</p><p>Să guști uleiul obținut din acești arbori este echivalentul unei călătorii în timp. Fiecare picătură concentrează două milenii de apărare împotriva secetelor, a vânturilor aspre și a istoriei umane.</p><h2>Misiunea de Salvare: Peste 150 de Măslini readuși la viață</h2><p>În anii 2000, un fenomen tragic a lovit Spania: mii de măslini seculari erau dezrădăcinați cu utilaje grele pentru a fi vânduți pe sume astronomice ca simple decorațiuni în grădinile aristocraților europeni (o dramă care a inspirat și celebrul film spaniol <em>„El Olivo”</em>).</p><p>Împotriva acestui jaf s-a ridicat o mișcare curajoasă. În 2012, un fost maestru tâmplar a decis să salveze pământurile familiei sale și a pornit în căutarea livezilor abandonate de 30-40 de ani. Cu efort titanic, a toaletat și repus în producție peste <strong>150 de măslini monumentali pe 65 de hectare</strong>, dovedind că acești arbori bătrâni sunt rentabili și oferă o calitate imposibil de reprodus industrial.</p>',
    'Moștenire & Tradiție',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/maslini-milenari-traiguera.jpg',
    '5 min'
),
(
    'polifenoli-aciditate-ulei-terapeutic',
    'Aciditate 0.02% și Polifenoli: Ce Înseamnă cu Adevărat Uleiul de Măsline Terapeutic',
    'Ce diferențiază un ulei de măsline obișnuit din supermarket de un elixir cu valoare biologică reală? Înțelege analizele de laborator, mitul acidității și puterea polifenolilor.',
    '<h2>Iluzia Etichetei de „Extravirgin”</h2><p>Știai că legislația europeană permite ca un ulei să fie etichetat drept „extravirgin” chiar dacă are o aciditate de până la <strong>0.8%</strong>? Mai grav: numeroase studii internaționale arată că peste 70% din uleiurile din supermarket etichetate ca extravirgine sunt de fapt amestecuri dezodorizate chimic sau conțin măsline culese de pe jos, fermentate înainte de presare.</p><p>Aciditatea liberă este indicatorul direct al sănătății fructului: cu cât măslina este culeasă mai proaspătă din copac și presată mai repede, cu atât aciditatea este mai mică.</p><h2>Aciditate Record de 0.02° – 0.1%: Puritate la Nivel Molecular</h2><p>În analizele oficiale ale partenerilor noștri din Traiguera, uleiul a înregistrat o aciditate microscopică de doar <strong>0.02%</strong>. Asta înseamnă o puritate de <strong>40 de ori mai mare</strong> decât plafonul european permis!</p><p>La o astfel de aciditate, uleiul nu are nicio urmă de senzație uleioasă grea sau arsură artificială în gât. Este lejer, limpede, curat și mătăsos — alunecă pe limbă ca o esență vie.</p><h2>Polifenolii: Soldații Tăi Anticelulari</h2><p>Polifenolii (în special oleocanthalul și hidroxitirosolul) sunt compuși fitochimici cu proprietăți antiinflamatoare comparabile cu ibuprofenul, dar 100% naturale. Ei sunt responsabili pentru protecția împotriva stresului oxidativ, susținerea sănătății cardiovasculare și încetinirea îmbătrânirii celulare.</p>',
    'Sănătate & Nutriție',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/polifenoli-aciditate-ulei-masline.jpg',
    '4 min'
),
(
    'arta-macerarii-naturale-trufe-ierburi',
    'Arta Macerării Lente: De la Trufe Negre de Munte la Ierburi Mediteraneene',
    'Fără arome sintetice și fără esențe chimice de laborator. Cum se realizează adevăratele infuzii artizanale cu trufă nobilă Tuber Melanosporum și citrice proaspete de Valencia.',
    '<h2>Marea Minciună a „Uleiului de Trufă” Comercial</h2><p>Dacă ai cumpărat vreodată un ulei cu trufe ieftin din comerț, ai observat probabil acel miros strident, agresiv, de gaz sau chimicale. Realitatea din industrie este că 99% din uleiurile cu trufă din supermarket nu conțin nici măcar un gram de trufă reală: sunt realizate cu <em>2,4-ditiapentan</em>, un compus de sinteză derivat din petrol.</p><h2>Parteneriatul din Vistabella del Maestrat (Peste 1.000m Altitudine)</h2><p>La Primera Top am refuzat cu vehemență acest compromis. Uleiul nostru cu trufă neagră este creat exclusiv prin macerarea lentă la rece a diamantului negru al gastronomiei: <strong>Tuber Melanosporum</strong> (trufa neagră de iarnă).</p><p>Trufele sunt recoltate manual de către culegătorii din cooperativa <em>Bio Penyagolosa</em> din Vistabella del Maestrat, o zonă montană virgină situată la peste 1.000 de metri altitudine. Clima aspră de munte și solul calcaros conferă trufelor un profil aromatic profund, pământiu, nobil și persistent.</p><h2>Colecția de Peste 10 Arome: Un Curcubeu Culinari</h2><p>Filozofia noastră a fost să oferim un ulei pentru fiecare moment al zilei și fiecare rețetă de suflet: citrice solare, ierburi sălbatice, usturoi copt, ardei iute și hribi nobili.</p>',
    'Gastronomie & Meșteșug',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/trufa-neagra-macerare-rece.jpg',
    '4 min'
),
(
    'manifestul-primera-top-gustul-care-aduce-oamenii-impreuna',
    '„Nu toate gusturile se uită”: Manifestul Primera Top și Puterea Mesei Împreună',
    'Manifestul nostru de suflet: De ce am ales să aducem un ulei adevărat pe mesele din România și cum o simplă sticlă de ulei bun poate transforma o masă obișnuită într-un moment de neuitat.',
    '<blockquote style="font-size: 1.25rem; font-style: italic; border-left: 4px solid #4A5D23; padding-left: 1.5rem; margin: 2rem 0; color: #3A4D13;">„Nu toate gusturile se uită. Unele rămân cu tine pentru totdeauna.”</blockquote><h2>Cum a Început Povestea Noastră</h2><p>Așa a început povestea Primera Top — din dorința sinceră de a regăsi acel gust simplu, curat și autentic al uleiului de măsline adevărat. L-am descoperit în livezile însorite ale Spaniei, acolo unde fiecare măslin spune o poveste despre răbdare, tradiție și respect pentru natură.</p><p>Am înțeles atunci că pe mesele din România ajungeau prea multe sticle industriale, lipsite de viață, îmbuteliate pentru raft și profit, nu pentru plăcerea pură a gustului. Ne-am propus să schimbăm acest lucru.</p><h2>O Experiență, Nu Doar un Produs</h2><p>Am ales să aducem mai aproape de tine nu doar un produs, ci o veritabilă experiență: ulei de măsline extra virgin de o puritate rară pentru fiecare zi și o colecție de peste 10 arome care dau viață fiecărui preparat.</p><p>Pentru noi, fiecare sticlă înseamnă mult mai mult decât cifre de laborator și standarde de calitate. Înseamnă grijă, pasiune și dorința de a transforma mesele obișnuite în momente speciale alături de cei dragi.</p><p style="font-size: 1.2rem; font-weight: bold; color: #4A5D23; margin-top: 1.5rem;">Primera TOP — Gustul care aduce oamenii împreună.</p>',
    'Manifest & Comunitate',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/gustul-care-aduce-oamenii-impreuna.jpg',
    '3 min'
),
(
    'mitul-punctului-de-fum-gatit-ulei-masline',
    'Mitul Punctului de Fum: Poți Găti și Prăji în Ulei de Măsline Extravirgin? Ce Spune Știința',
    'Unul dintre cele mai mari mituri din bucătărie este că uleiul de măsline extravirgin nu rezistă la temperaturi înalte. Descoperă de ce chimia modernă și bucătarii mediteraneeni demonstrează contrariul.',
    '<h2>Mitul Răspândit: „Uleiul de măsline e doar pentru salată”</h2><p>Timp de decenii s-a perpetuat ideea greșită că uleiul de măsline extravirgin (EVOO) ar fi prea sensibil pentru gătit la cald. În realitate, în Spania, Italia și Grecia, uleiul de măsline este singura grăsime folosită de mii de ani atât pentru sosuri, cât și pentru prăjire, coacere și sotare.</p><h2>Stabilitatea Termică: Aciditatea și Polifenolii Fac Diferența</h2><p>Punctul de fum al unui ulei depinde direct de aciditatea sa liberă:</p><ul><li>Un ulei de măsline comun cu aciditate de 0.8% începe să fumege în jur de 180°C.</li><li><strong>Uleiul Primera Top cu aciditate de sub 0.1% are un punct de fum de peste 210°C!</strong></li></ul><p>Temperatura standard de gătit pe aragaz sau în tigaie este între 160°C și 180°C. Prin urmare, uleiul extravirgin pur este mult mai stabil termic decât majoritatea uleiurilor de semințe (floarea-soarelui, soia, rapiță), care se degradează și oxidează rapid eliberând compuși toxici.</p><h2>Scutul Natural al Antioxidanților</h2><p>Polifenolii din uleiul extravirgin acționează ca un scut protector împotriva oxidării în timpul încălzirii. Preparatele gătite în ulei extravirgin absorb antioxidanți în loc de radicali liberi, obținând o crustă crocantă și un interior suculent fără senzație grasă greoaie.</p>',
    'Ghid & Știință',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/punctul-de-fum-gatit-ulei-masline.jpg',
    '5 min'
),
(
    'ghidul-soiurilor-stravechi-farga-morruda-sevillenca',
    'Ghidul Soiurilor Străvechi: Farga, Morruda, Sevillenca și Canetera',
    'În timp ce piața industrială folosește soiuri hibridizate intensiv, regiunea Baix Maestrat păstrează patru varietăți ancestrale cu personalități senzoriale complet diferite. Află secretul fiecăreia.',
    '<h2>Biodiversitatea Unică a Teritoriului Maestrat</h2><p>La fel cum vinul își datorează caracterul soiului de strugure (Cabernet, Merlot, Fetească Neagră), tot așa uleiul de măsline monovarietal oferă o experiență gustativă distinctă în funcție de soiul fructului.</p><h2>1. Soiul Farga: Aristocratul Milenar</h2><p>Măslinele Farga provin din cei mai bătrâni arbori ai planetei. Datorită coacerii târzii și adâncimii rădăcinilor milenare, uleiul Farga este extrem de echilibrat: arome de migdale verzi, anghinare crudă și o dulceață catifelată la debut, urmată de o persistență nobilă.</p><h2>2. Soiul Morruda: Intensitate și Caracter</h2><p>Morruda este varietatea cu cel mai exploziv conținut de polifenoli. Frunzele sale mici și fructul robust oferă un ulei de un verde smarald intens, cu note de iarbă proaspăt cosită, frunze de roșie și un final piperat vibrant. Este alegerea perfectă pentru cărnuri roșii, vânat și brânzeturi maturate.</p><h2>3. Soiul Sevillenca: Fructat și Dulce</h2><p>Sevillenca este apreciată pentru parfumul său generos și lipsa amărelii pronunțate. Notele predominante sunt de măr verde, banană coaptă și flori albe. Este uleiul ideal pentru cei care preferă un profil delicat, perfect pentru maioneze de casă, pește la abur și patiserie.</p><h2>4. Soiul Canetera: Tezaurul Endemic</h2><p>O varietate rară, cultivată aproape exclusiv în această micro-regiune valenciană. Este recunoscută pentru rezistența excepțională la oxidare și profilul aromatic condimentat, cu nuanțe de salvie și nucă proaspătă.</p>',
    'Origine & Soiuri',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/soiuri-masline-farga-morruda-sevillenca.jpg',
    '6 min'
),
(
    'ghid-gastronomic-asociere-ulei-arome-food-pairing',
    'Ghid Gastronomic de Asociere: Cum Asortezi Uleiul Extravirgin și Cele 10+ Arome',
    'Află cum transformi o masă simplă într-o experiență gourmet demnă de stele Michelin. Ghidul complet de food pairing pentru uleiul clasic și colecția de arome infuzate la rece.',
    '<h2>Arta de a Înălța Fiecare Ingredient</h2><p>Un ulei de măsline de calitate nu este doar un mediu de gătit — este ultimul și cel mai important condiment dintr-o farfurie (în spaniolă, <em>„el toque final”</em>). Câteva picături adăugate chiar înainte de servire eliberează compuși volatili aromatici care intensifică toate celelalte gusturi.</p><h2>Asocieri Recomandate pentru Colecția Primera Top</h2><ul><li><strong>Ulei cu Trufă Neagră:</strong> Desăvârșit peste paste proaspete tagliatelle cu parmezan, risotto cu hribi, ouă ochiuri sau poșate, piure de cartofi cremos și mușchi de vită la tigaie.</li><li><strong>Ulei cu Rozmarin:</strong> Excelent pentru cartofi rumeniți la cuptor, friptură de miel, focaccia caldă cu sare de mare și legume rădăcinoase coapte.</li><li><strong>Ulei cu Busuioc Proaspăt:</strong> Creat special pentru salata Caprese, burrata proaspătă, bruschete clasice cu roșii și usturoi, sau supe reci de vară (gazpacho).</li><li><strong>Ulei cu Ardei Iute (Chili):</strong> Adaugă căldură și viață pe pizza artizanală, creveți sotați la tigaie, ciorbe tradiționale și paste aglio, olio e peperoncino.</li><li><strong>Ulei cu Usturoi:</strong> Nuanțe calde, de usturoi copt, ideale pentru pește la grătar, ciuperci trase la tigaie și pâine prăjită.</li><li><strong>Ulei cu Lămâie și Portocală de Valencia:</strong> Eleganță citrică pentru carpaccio de somon, salate verzi crocante, piept de pui la grătar și chiar deserturi inedite precum checuri și înghețată de vanilie.</li></ul>',
    'Artă Culinară & Rețete',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/ghid-gastronomic-food-pairing-arome.jpg',
    '5 min'
),
(
    'cum-pastrezi-corect-uleiul-de-masline-cei-4-inamici',
    'Cei 4 Inamici ai Uleiului de Măsline: Cum Îl Păstrezi Corect Acasă',
    'De ce sticla brună este obligatorie, de ce nu trebuie să lași niciodată uleiul lângă aragaz și cum te asiguri că fiecare picătură își păstrează vitaminele și gustul proaspăt până la un an.',
    '<h2>Uleiul de Măsline este un Suc Natural de Fructe</h2><p>Spre deosebire de vin, care se poate învechi nobil în timp, uleiul de măsline extravirgin este în esență un <strong>suc proaspăt stors din măsline</strong>. În momentul în care părăsește moara, prospețimea sa începe o cursă lentă împotriva naturii.</p><h2>Cei 4 Mari Inamici ai Uleiului de Calitate</h2><h3>1. Lumina (Inamicul #1)</h3><p>Lumina declanșează foto-oxidarea clorofilei din ulei, distrugând polifenolii și transformând gustul proaspăt într-unul rânced. De aceea, <strong>uleiul Primera Top este îmbuteliat exclusiv în sticlă de culoare închisă (sau canistre metalice)</strong>. Nu cumpărați niciodată ulei extravirgin ambalat în sticle transparente de plastic expuse pe rafturi luminoase!</p><h3>2. Căldura</h3><p>Multe persoane țin sticla de ulei chiar lângă plită sau aragaz pentru comoditate în timpul gătitului. Căldura accelerează degradarea enzimelor benefice. Temperatura ideală de păstrare este între <strong>14°C și 20°C</strong> (într-o cămară răcoroasă sau un dulap închis ferit de surse termice).</p><h3>3. Oxigenul</h3><p>Oxigenul din aer oxidează acizii grași mononesaturați. De fiecare dată când folosești sticla, închide bine dopul imediat după turnare. La cramă, tancurile noastre de inox sunt protejate permanent cu o pernă inertă de azot alimentar tocmai pentru a exclude oxigenul.</p><h3>4. Timpul</h3><p>Consumă uleiul în termen de 12 până la 18 luni de la data îmbutelierii, iar o sticlă deschisă este ideal să fie savurată în decurs de 2-3 luni pentru a te bucura de plenitudinea aromei originale.</p>',
    'Educație & Păstrare',
    'Primera Top',
    'https://aoggbfvbkfnjdvkardhy.supabase.co/storage/v1/object/public/blog/cum-pastrezi-corect-uleiul-de-masline.jpg',
    '4 min'
)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    excerpt = EXCLUDED.excerpt,
    content = EXCLUDED.content,
    category = EXCLUDED.category,
    author = EXCLUDED.author,
    image = EXCLUDED.image,
    read_time = EXCLUDED.read_time,
    updated_at = NOW();
