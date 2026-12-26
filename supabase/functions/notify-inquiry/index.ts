// Supabase Edge Function: notify-inquiry
// Deploy with: supabase functions deploy notify-inquiry
// Required secret: supabase secrets set RESEND_API_KEY=re_xxxxxxxxx
// Optional secret: supabase secrets set FROM_EMAIL="Cebu Plumbing <onboarding@resend.dev>"

const ALLOWED_ORIGINS = new Set([
  'https://cebuplumbing.vercel.app',
  'https://cebu-hiq-store.vercel.app',
  'http://localhost:5173',
]);

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin)
    ? origin
    : 'https://cebuplumbing.vercel.app';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
}

function escapeHtml(value: unknown) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const RECIPIENT_EMAIL = 'cebuplumbingservicesandsupply@gmail.com';
const EMAIL_SUBJECT = 'New Customer Inquiry - Cebu Plumbing Services and Supplies';

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const fromEmail =
      Deno.env.get('FROM_EMAIL') ||
      'Cebu Plumbing Website <onboarding@resend.dev>';

    if (!resendApiKey) {
      return new Response(
        JSON.stringify({
          sent: false,
          error: 'RESEND_API_KEY secret is not configured in Supabase Edge Functions.',
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const body = await req.json();
    const { id, customer_name, contact, message, created_at, product_name } = body;

    if (!id || !customer_name || !contact || !message) {
      return new Response(
        JSON.stringify({ sent: false, error: 'Missing required inquiry fields.' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const submittedAt = created_at
      ? new Date(created_at).toLocaleString('en-PH', {
          timeZone: 'Asia/Manila',
          dateStyle: 'medium',
          timeStyle: 'short',
        })
      : new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' });

    const safeId = escapeHtml(id);
    const safeName = escapeHtml(customer_name);
    const safeContact = escapeHtml(contact);
    const safeMessage = escapeHtml(message);
    const safeProduct = product_name ? escapeHtml(product_name) : '';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #0f213a;">
        <div style="background: #0a1628; color: #ffffff; padding: 20px 24px; border-radius: 10px 10px 0 0;">
          <h2 style="margin: 0; font-size: 18px;">New Customer Inquiry</h2>
          <p style="margin: 4px 0 0; font-size: 13px; color: #7dd3fc;">Cebu Plumbing Water Treatment Supply and Services</p>
        </div>
        <div style="border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 10px 10px; background: #ffffff;">
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; width: 160px;"><strong>Inquiry ID:</strong></td>
              <td style="padding: 8px 0; font-family: monospace;">${safeId}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;"><strong>Date &amp; Time:</strong></td>
              <td style="padding: 8px 0;">${escapeHtml(submittedAt)}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;"><strong>Customer Name:</strong></td>
              <td style="padding: 8px 0;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;"><strong>Contact Info:</strong></td>
              <td style="padding: 8px 0;">${safeContact}</td>
            </tr>
            ${
              safeProduct
                ? `<tr>
                    <td style="padding: 8px 0; color: #64748b;"><strong>Product / Topic:</strong></td>
                    <td style="padding: 8px 0;">${safeProduct}</td>
                  </tr>`
                : ''
            }
          </table>
          <div style="margin-top: 16px; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
            <p style="margin: 0 0 6px; font-size: 12px; color: #64748b; text-transform: uppercase;"><strong>Inquiry Message</strong></p>
            <p style="margin: 0; white-space: pre-wrap; line-height: 1.5;">${safeMessage}</p>
          </div>
        </div>
      </div>
    `;

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `inquiry-${id}`,
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [RECIPIENT_EMAIL],
        subject: EMAIL_SUBJECT,
        html: htmlContent,
      }),
    });

    const resendData = await resendRes.json();

    if (!resendRes.ok) {
      return new Response(
        JSON.stringify({
          sent: false,
          error: resendData?.message || 'Resend API failed to send email.',
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ sent: true, emailId: resendData?.id || null }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ sent: false, error: err?.message || 'Unexpected error' }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
