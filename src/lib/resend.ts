import { Resend } from "resend";

export const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

interface OrderEmailParams {
  email: string;
  customerName: string;
  orderId: string;
  totalINR: number;
  itemsSummary: string;
}

export async function sendOrderConfirmationEmail({
  email,
  customerName,
  orderId,
  totalINR,
  itemsSummary,
}: OrderEmailParams) {
  if (!resend) {
    console.log(
      `[MOCK EMAIL] To: ${email}, Subject: Order Confirmation #${orderId.slice(-6).toUpperCase()}, Body: Hello ${customerName}, your order for ₹${totalINR} (${itemsSummary}) has been confirmed!`
    );
    return { success: true, mock: true };
  }

  try {
    const data = await resend.emails.send({
      from: "Rozana Global <orders@rozanaglobal.com>",
      to: [email],
      subject: `Order Confirmed! - Rozana Global #${orderId.slice(-6).toUpperCase()}`,
      html: `
        <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 25px; border: 1px solid #E6DFD9; background-color: #FCFBF7; color: #3C2A21;">
          <div style="text-align: center; margin-bottom: 25px;">
            <h1 style="color: #3C2A21; margin: 0; font-family: Georgia, serif; letter-spacing: 1px;">Rozana Global</h1>
            <p style="color: #D4AF37; margin: 5px 0 0 0; text-transform: uppercase; font-size: 0.8em; letter-spacing: 2px;">Premium Dry Fruits & Dates</p>
          </div>
          <h2 style="color: #3C2A21; font-weight: normal; border-bottom: 1px solid #E6DFD9; padding-bottom: 10px; font-family: Georgia, serif;">Order Confirmed!</h2>
          <p>Dear ${customerName},</p>
          <p>Thank you for shopping with us. We are pleased to confirm that we have received your order. It is now being processed by our team.</p>
          
          <div style="background-color: #F5EBE6; padding: 20px; border-radius: 4px; margin: 25px 0; border-left: 4px solid #D4AF37;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 5px 0; color: #7A6961; font-size: 0.9em; width: 120px;">Order ID</td>
                <td style="padding: 5px 0; font-weight: bold; color: #3C2A21;">#${orderId.toUpperCase()}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #7A6961; font-size: 0.9em;">Items</td>
                <td style="padding: 5px 0; color: #3C2A21;">${itemsSummary}</td>
              </tr>
              <tr>
                <td style="padding: 5px 0; color: #7A6961; font-size: 0.9em;">Total Paid</td>
                <td style="padding: 5px 0; font-weight: bold; color: #1E4620; font-size: 1.1em;">₹${totalINR.toLocaleString("en-IN")}</td>
              </tr>
            </table>
          </div>
          
          <p>If you have any questions or need to make changes, please contact our support team at **+91 6300 859 856** or reply directly to this email.</p>
          
          <div style="text-align: center; margin-top: 35px; border-top: 1px solid #E6DFD9; padding-top: 20px; font-size: 0.85em; color: #8C786E;">
            <p style="margin: 0;">Rozana Global, Guntur, AP, India</p>
            <p style="margin: 5px 0 0 0;">WhatsApp Order Support: +91 6300 859 856</p>
          </div>
        </div>
      `,
    });
    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email via Resend:", error);
    return { success: false, error };
  }
}
