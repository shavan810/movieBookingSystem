// server/utils/sendEmail.js
const nodemailer = require('nodemailer')

const sendEmail = async ({ email, subject, html, text }) => {
  // Return silently if SMTP is not configured
  if (!process.env.SMTP_EMAIL) {
    console.log(`[Email skipped – no SMTP config] To: ${email} | Subject: ${subject}`)
    return
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_EMAIL,
      pass: process.env.SMTP_PASSWORD,
    },
  })

  await transporter.sendMail({
    from: `"${process.env.FROM_NAME || 'CineBook'}" <${process.env.FROM_EMAIL || process.env.SMTP_EMAIL}>`,
    to: email,
    subject,
    html,
    text: text || html?.replace(/<[^>]+>/g, ''),
  })
}

module.exports = sendEmail
