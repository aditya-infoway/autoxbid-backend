import nodemailer from "nodemailer";

export const sendEmail = async (to: string, subject: string, otp: string) => {
  console.log(
    "SMTP CONFIG:",
    process.env.SMTP_HOST,
    process.env.SMTP_PORT,
    !!process.env.SMTP_PASS,
  );
  // 1. Create Transporter
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  // 2. Beautiful HTML Template
  const htmlTemplate = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f8fafc; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 40px auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
        .header { background-color: #4f46e5; padding: 24px; text-align: center; }
        .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px; }
        .content { padding: 32px 24px; text-align: center; color: #334155; }
        .content p { font-size: 16px; line-height: 1.6; margin-bottom: 16px; }
        .otp-box { background-color: #f1f5f9; border: 2px dashed #cbd5e1; border-radius: 8px; padding: 16px; margin: 24px 0; }
        .otp-code { font-size: 32px; font-weight: 800; color: #4f46e5; letter-spacing: 8px; margin: 0; }
        .footer { background-color: #f8fafc; padding: 16px; text-align: center; font-size: 12px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>AutoBid</h1>
        </div>
        <div class="content">
          <p>Hello,</p>
          <p>You requested to log in to your AutoBid account. Use the following One-Time Password (OTP) to complete your login:</p>
          
          <div class="otp-box">
            <p class="otp-code">${otp}</p>
          </div>
          
          <p>This code is valid for <strong>5 minutes</strong>. If you did not request this, please ignore this email.</p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} AutoBid. All rights reserved.
        </div>
      </div>
    </body>
    </html>
  `;

  // 3. Send Mail
  const info = await transporter.sendMail({
    from: `"AutoBid Support" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html: htmlTemplate,
    text: `Your AutoBid verification code is ${otp}. It is valid for 5 minutes. If you did not request this, please ignore this email.`,
  });
};
