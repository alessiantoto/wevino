import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Hr,
    Html,
    Img,
    Link,
    Preview,
    Section,
    Text,
    Container as EmailContainer,
  } from '@react-email/components';
  import * as React from 'react';
  import { getLocalized } from '@/lib/utils';
  
  interface OrderConfirmationEmailProps {
    orderId: string;
    customerName: string;
    totalAmount: string;
    shippingAddress: string;
    items: Array<{ name: any; quantity: number; price: string }>;
    locale?: string;
  }
  
  export const OrderConfirmationEmail = ({
    orderId,
    customerName,
    totalAmount,
    shippingAddress,
    items,
    locale = 'ro',
  }: OrderConfirmationEmailProps) => (
    <Html>
      <Head />
      <Preview>Comanda ta Primera Top #{orderId} a fost confirmată!</Preview>
      <Body style={main}>
        <Container style={container}>
          <Section style={logoContainer}>
            <Text style={logo}>PRIMERA TOP</Text>
          </Section>
          <Heading style={h1}>Mulțumim, {customerName}! 🎉</Heading>
          <Text style={heroText}>
            Comanda ta a fost înregistrată cu succes în sistemul nostru. Pregătim selecția ta de ulei de măsline extra virgin pentru expediere chiar acum.
          </Text>
          
          <Section style={orderSection}>
            <Text style={orderHeading}>Sumar Comandă #{orderId}</Text>
            {items.map((item, index) => (
              <div key={index} style={itemRow}>
                <Text style={itemText}>
                  <strong>{item.quantity}x</strong> {getLocalized(item.name, locale)}
                </Text>
                <Text style={itemPrice}>{item.price}</Text>
              </div>
            ))}
            <Hr style={hr} />
            <div style={itemRow}>
              <Text style={{ ...itemText, fontWeight: 'bold', fontSize: '18px' }}>Total</Text>
              <Text style={{ ...itemPrice, fontWeight: 'bold', fontSize: '18px', color: '#000' }}>{totalAmount}</Text>
            </div>
          </Section>
  
          <Section style={addressSection}>
            <Text style={label}>Adresă de livrare:</Text>
            <Text style={addressText}>{shippingAddress}</Text>
          </Section>
  
          <Section style={buttonContainer}>
             <Text style={attachmentText}>Factura fiscală este atașată acestui email în format PDF.</Text>
          </Section>

          <Section style={guaranteeSection}>
             <a href="https://europa.eu/youreurope/garantii" target="_blank" rel="noopener noreferrer">
               <Img 
                  src="https://www.wall-street.ro/img/a8f5c344-febf-46d7-819c-cd412f50d499/notificare-armonizata-online-1320x620.png" 
                  alt="Notificare Armonizată Garanție Legală" 
                  width="100%" 
                  style={guaranteeImage} 
               />
             </a>
             <Text style={guaranteeText}>
               <Link href="https://europa.eu/youreurope/garantii" style={link}>Mai multe informații despre Garanția Legală (UE)</Link>
             </Text>
          </Section>
  
          <Hr style={hr} />
          
          <Section style={footer}>
            <Text style={footerText}>
              Dacă ai întrebări, contactează-ne la <Link href="mailto:office@primeratop.ro" style={link}>office@primeratop.ro</Link>
            </Text>
            <Text style={footerSubtext}>
              © 2026 Primera Top. Ulei de Măsline Extra Virgin.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
  
  export default OrderConfirmationEmail;
  
  const main = {
    backgroundColor: '#ffffff',
    fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
  };
  
  const container = {
    margin: '0 auto',
    padding: '20px 0 48px',
    width: '580px',
  };
  
  const logoContainer = {
    background: '#000',
    padding: '30px',
    textAlign: 'center' as const,
    borderRadius: '16px 16px 0 0',
  };
  
  const logo = {
    color: '#fff',
    fontSize: '32px',
    fontWeight: '900',
    letterSpacing: '-2px',
    margin: '0',
  };
  
  const h1 = {
    color: '#000',
    fontSize: '24px',
    fontWeight: '800',
    lineHeight: '1.2',
    margin: '40px 0 20px',
    textAlign: 'center' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: '-1px',
  };
  
  const heroText = {
    color: '#666',
    fontSize: '16px',
    lineHeight: '1.6',
    textAlign: 'center' as const,
    padding: '0 20px',
  };
  
  const orderSection = {
    backgroundColor: '#f9f9f9',
    borderRadius: '12px',
    padding: '24px',
    margin: '32px 0',
  };
  
  const orderHeading = {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#999',
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    marginBottom: '16px',
  };
  
  const itemRow = {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
  };
  
  const itemText = {
    color: '#333',
    fontSize: '14px',
    margin: '0',
  };
  
  const itemPrice = {
    color: '#666',
    fontSize: '14px',
    margin: '0',
  };
  
  const addressSection = {
    padding: '0 24px',
    marginBottom: '32px',
  };
  
  const label = {
    fontSize: '11px',
    fontWeight: 'bold',
    color: '#999',
    textTransform: 'uppercase' as const,
    letterSpacing: '1px',
    marginBottom: '4px',
  };
  
  const addressText = {
    color: '#444',
    fontSize: '14px',
    lineHeight: '1.5',
    margin: '0',
  };
  
  const buttonContainer = {
    textAlign: 'center' as const,
    margin: '40px 0',
  };
  
  const attachmentText = {
    fontSize: '12px',
    color: '#999',
    fontStyle: 'italic',
  };
  
  const hr = {
    borderColor: '#eee',
    margin: '20px 0',
  };
  
  const footer = {
    textAlign: 'center' as const,
  };
  
  const footerText = {
    color: '#aaa',
    fontSize: '14px',
    lineHeight: '22px',
  };
  
  const footerSubtext = {
    color: '#ccc',
    fontSize: '12px',
    marginTop: '8px',
  };
  
  const link = {
    color: '#4A5D23', // Primera Top Brand Olive Green
    textDecoration: 'underline',
  };

  const guaranteeSection = {
    padding: '20px',
    backgroundColor: '#f9f9f9',
    borderRadius: '8px',
    margin: '20px 0',
    textAlign: 'center' as const,
  };

  const guaranteeImage = {
    maxWidth: '100%',
    height: 'auto',
    borderRadius: '4px',
    border: '1px solid #eee',
  };

  const guaranteeText = {
    fontSize: '11px',
    color: '#666',
    marginTop: '10px',
    textTransform: 'uppercase' as const,
  };
