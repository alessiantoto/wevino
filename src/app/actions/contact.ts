"use server";

import { Resend } from 'resend';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { rateLimiters, getClientIpFromHeaders, checkRateLimit } from '@/lib/ratelimit';
import { headers } from 'next/headers';
import { formatSenderAddress, getWeVinoFullConfig } from '@/lib/wevino-settings';

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendContactMessage(formData: {
  name: string;
  email: string;
  subject: string;
  message: string;
}) {
  try {
    const headersList = await headers();
    const ip = getClientIpFromHeaders(headersList);
    const { allowed } = await checkRateLimit(rateLimiters.contact, ip, 'contact');
    if (!allowed) {
      return { success: false, error: "Too many messages sent. Please try again later." };
    }

    const escapeHtml = (unsafe: string) => {
      return unsafe
           .replace(/&/g, "&amp;")
           .replace(/</g, "&lt;")
           .replace(/>/g, "&gt;")
           .replace(/"/g, "&quot;")
           .replace(/'/g, "&#039;");
    };

    const cleanEmail = (formData.email || '').trim().toLowerCase().slice(0, 150);
    if (!cleanEmail || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(cleanEmail)) {
      return { success: false, error: "Invalid email address." };
    }

    const rawName = (formData.name || '').trim().slice(0, 100);
    const rawSubject = (formData.subject || '').trim().slice(0, 150);
    const rawMessage = (formData.message || '').trim().slice(0, 3000);
    if (!rawName || !rawSubject || !rawMessage) {
      return { success: false, error: "All fields are required." };
    }

    const name = escapeHtml(rawName);
    const email = escapeHtml(cleanEmail);
    const subject = escapeHtml(rawSubject);
    const message = escapeHtml(rawMessage);
    
    console.log(`📨 [CONTACT ACTION] New message from ${rawName} (${cleanEmail}) with subject: ${rawSubject}`);

    if (!process.env.RESEND_API_KEY) {
      console.error("❌ [CONTACT ACTION] Missing RESEND_API_KEY!");
      return { success: false, error: "Configuration Error" };
    }

    const biz = await getWeVinoFullConfig();

    const response = await resend.emails.send({
      from: formatSenderAddress(biz, 'Contact'),
      to: [biz.notificationEmail],
      reply_to: cleanEmail,
      subject: `[Contact Form] ${rawSubject} - ${rawName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; rounded: 12px; background: #ffffff;">
          <h2 style="color: #000000; font-size: 24px; font-weight: 800; border-bottom: 2px solid #eaeaea; padding-bottom: 10px; text-transform: uppercase;">
            New Contact Message
          </h2>
          <table style="width: 100%; margin-top: 20px; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #666666; width: 120px;">Customer Name:</td>
              <td style="padding: 8px 0; color: #000000;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #666666;">Customer Email:</td>
              <td style="padding: 8px 0; color: #000000;">
                <a href="mailto:${email}" style="color: #000000; text-decoration: underline;">${email}</a>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #666666;">Subject:</td>
              <td style="padding: 8px 0; color: #000000; font-weight: bold;">${subject}</td>
            </tr>
          </table>
          <div style="margin-top: 30px; padding: 20px; background: #f9f9f9; border-radius: 8px; border: 1px solid #eeeeee;">
            <p style="margin: 0; font-weight: bold; color: #666666; margin-bottom: 10px; font-size: 11px; text-transform: uppercase; tracking: 0.1em;">Message:</p>
            <p style="margin: 0; color: #333333; line-height: 1.6; white-space: pre-wrap;">${message}</p>
          </div>
          <div style="margin-top: 30px; border-top: 1px solid #eaeaea; padding-top: 20px; text-align: center;">
            <a href="mailto:${email}" style="display: inline-block; background: #000000; color: #ffffff; text-decoration: none; padding: 12px 30px; font-weight: bold; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; border-radius: 8px;">
              Reply to Customer
            </a>
          </div>
        </div>
      `
    });

    if (response.error) {
      console.error("❌ [CONTACT ACTION] Resend Error:", response.error);
      return { success: false, error: response.error.message || "Failed to send email." };
    }

    // Save clean unescaped text to database so it renders properly in the Admin Panel
    const { error: dbError } = await supabaseAdmin.from('contact_messages').insert([{
      name: rawName,
      email: cleanEmail,
      message: `[Subject: ${rawSubject}]\n\n${rawMessage}`
    }]);
    
    if (dbError) {
      console.error("❌ [CONTACT ACTION] Supabase Error:", dbError);
      // We still return success since the email was sent, but we log the error.
    }

    console.log(`✅ [CONTACT ACTION] Email successfully delivered to ${biz.notificationEmail}.`);
    return { success: true };
  } catch (error: any) {
    console.error("❌ [CONTACT ACTION] Exception:", error.message || error);
    return { success: false, error: error.message || "Unknown error occurred." };
  }
}
