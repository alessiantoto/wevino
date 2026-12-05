-- Create the email_templates table
CREATE TABLE IF NOT EXISTS public.email_templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    subject_ro TEXT,
    subject_en TEXT,
    heading_ro TEXT,
    heading_en TEXT,
    body_ro TEXT,
    body_en TEXT,
    cta_ro TEXT,
    cta_en TEXT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Insert default email templates for Primera Top
INSERT INTO public.email_templates (id, name, subject_ro, subject_en, heading_ro, heading_en, body_ro, body_en, cta_ro, cta_en) VALUES
(
    'welcome-discount',
    'Email Bun Venit (Reducere)',
    'Bine ai venit la Primera Top! Iată cadoul tău 🎁',
    'Welcome to Primera Top! Here is your gift 🎁',
    'BINE AI VENIT ÎN FAMILIA PRIMERA',
    'WELCOME TO THE PRIMERA FAMILY',
    'Îți mulțumim că te-ai alăturat comunității noastre. Așa cum am promis, ai un cod de reducere exclusiv pentru prima ta comandă de ulei de măsline premium.',
    'Thank you for joining our community. As promised, here is your exclusive discount code for your first premium olive oil order.',
    'Folosește Reducerea Acum',
    'Use Your Discount Now'
),
(
    'order-confirmation',
    'Confirmare Comandă (Chitanță)',
    'Am primit comanda ta Primera Top! 🏆',
    'We received your Primera Top order! 🏆',
    'COMANDĂ CONFIRMATĂ',
    'ORDER CONFIRMED',
    'Echipa noastră pregătește produsele tale. Vei primi un nou email cu numărul de AWB de îndată ce coletul este predat curierului.',
    'Our team is preparing your products. You will receive a new email with the tracking number as soon as the package is handed over to the courier.',
    'Vezi Stadiul Comenzii',
    'View Order Status'
),
(
    'awb-tracking',
    'Comanda a fost expediată (AWB)',
    'Comanda ta Primera Top este pe drum! 🚚',
    'Your Primera Top order is on its way! 🚚',
    'COLET EXPEDIAT',
    'PACKAGE SHIPPED',
    'Comanda ta a fost predată curierului. Urmărește traseul pachetului tău folosind butonul de mai jos.',
    'Your order has been handed to the courier. Track your package using the button below.',
    'Urmărește Coletul',
    'Track Package'
),
(
    'review-request',
    'Cerere Recenzie Produs',
    'Cum ți se par produsele Primera Top? Oferă o recenzie! ⭐',
    'How do you like the Primera Top products? Leave a review! ⭐',
    'PĂREREA TA CONTEAZĂ',
    'YOUR OPINION MATTERS',
    'Sperăm că te bucuri de produsele noastre! Experiența ta îi poate ajuta și pe ceilalți să facă alegerea corectă. Lasă-ne o scurtă recenzie și poți primi o reducere la următoarea comandă.',
    'We hope you are enjoying our products! Your experience can help others make the right choice. Leave a short review and you might get a discount on your next order.',
    'Lasă o Recenzie',
    'Leave a Review'
),
(
    'abandoned_1h',
    'Coș Abandonat (1 Oră)',
    'Ai uitat ceva în coș la Primera Top! 🛒',
    'You left something in your cart at Primera Top! 🛒',
    'COȘUL TĂU TE AȘTEAPTĂ',
    'YOUR CART IS WAITING',
    'Am observat că nu ai finalizat comanda. Produsele tale premium sunt încă în coș, dar stocul se epuizează rapid.',
    'We noticed you didn''t complete your order. Your premium products are still in the cart, but stock is running out fast.',
    'Finalizează Comanda',
    'Complete Checkout'
),
(
    'abandoned_24h',
    'Coș Abandonat (24 Ore)',
    'Produsele tale Primera Top sunt încă rezervate!',
    'Your Primera Top products are still reserved!',
    'FINALIZARE COMANDĂ',
    'COMPLETE CHECKOUT',
    'Ne-am gândit să îți reamintim că ai produse în coș. Alege calitatea premium și finalizează comanda astăzi!',
    'We wanted to remind you about the items in your cart. Choose premium quality and complete your order today!',
    'Revino la Coș',
    'Return to Cart'
),
(
    'abandoned_72h',
    'Coș Abandonat (72 Ore + Reducere)',
    'Ultima șansă! Ai o reducere specială la coșul tău Primera Top 🎉',
    'Last chance! Special discount for your Primera Top cart 🎉',
    'OFERTĂ SPECIALĂ PENTRU TINE',
    'SPECIAL OFFER FOR YOU',
    'Pentru că ne dorim să testezi calitatea Primera Top, îți oferim o reducere. Folosește codul de mai jos la finalizarea comenzii:',
    'Because we want you to test the Primera Top quality, we are offering you a discount. Use the code below at checkout:',
    'Aplică Reducerea',
    'Apply Discount'
)
ON CONFLICT (id) DO NOTHING;
