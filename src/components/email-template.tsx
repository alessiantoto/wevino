import * as React from 'react';

interface EmailTemplateProps {
  orderId: string;
  customerName: string;
  totalAmount: string;
  items: any[];
}

export const EmailTemplate: React.FC<Readonly<EmailTemplateProps>> = ({
  orderId,
  customerName,
  totalAmount,
  items,
}) => (
  <div style={{ fontFamily: 'Arial, sans-serif', color: '#1a1a1a', lineHeight: '1.6' }}>
    <h1 style={{ color: '#000' }}>Confirmare Comandă #{orderId}</h1>
    <p>Bună, <strong>{customerName}</strong>,</p>
    <p>Mulțumim pentru comandă! Am atașat factura proformă acestui email.</p>

    <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '12px', margin: '20px 0' }}>
      <h3 style={{ marginTop: 0 }}>Sumar Comandă:</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {items.map((item, index) => (
          <li key={index} style={{ marginBottom: '8px' }}>
            {item.name} x {item.quantity} - {item.price} RON
          </li>
        ))}
      </ul>
      <p style={{ borderTop: '1px solid #ddd', paddingTop: '10px', fontWeight: 'bold' }}>
        Total: {totalAmount} RON
      </p>
    </div>

    <p style={{ fontSize: '12px', color: '#666' }}>
      Dacă ai întrebări, ne poți contacta oricând la office@primeratop.ro
    </p>
    <p>Cu drag,<br />Echipa Primera Top</p>
  </div>
);
