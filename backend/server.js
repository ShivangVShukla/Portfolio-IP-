// ===== server.js =====
require('dotenv').config(); // Load .env ASAP

const express = require('express');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();

// Middleware
app.use(bodyParser.json());
// in production, set origin to your frontend URL instead of '*'
app.use(cors({ origin: '*' }));

const PORT = process.env.PORT || 5000;

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS // Gmail App Password
  }
});

// Optional: verify transporter at startup
transporter.verify((err, success) => {
  if (err) {
    console.error('Mail transporter verification failed:', err);
  } else {
    console.log('Mail transporter verified: ready to send messages');
  }
});

// === Contact form endpoint ===
app.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Missing name, email, or message' });
    }

    const mailOptions = {
      from: process.env.GMAIL_USER,
      replyTo: email,
      to: process.env.GMAIL_USER,
      subject: `Portfolio Contact Form from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\nMessage:\n${message}`
    };

    await transporter.sendMail(mailOptions);

    // clean response back to frontend
    res.json({ success: true, message: 'Your message has been sent successfully.' });
  } catch (err) {
    console.error('Error sending contact form email:', err);
    res.status(500).json({ success: false, message: 'Error sending message. Please try again later.' });
  }
});

// === Resume download endpoint ===
app.post('/resume-download', async (req, res) => {
  try {
    const { visitorEmail } = req.body || {};

    const mailOptions = {
      from: process.env.GMAIL_USER,
      replyTo: visitorEmail || undefined,
      to: process.env.GMAIL_USER,
      subject: 'Resume downloaded from portfolio',
      text: visitorEmail
        ? `Someone with email ${visitorEmail} downloaded your resume.`
        : 'Someone downloaded your resume (no email captured).'
    };

    await transporter.sendMail(mailOptions);

    // clean response to frontend
    res.json({ success: true, message: 'Resume download recorded and email notification sent.' });
  } catch (err) {
    console.error('Error sending download alert:', err);
    res.status(500).json({ success: false, message: 'Error sending download alert. Please try again later.' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
