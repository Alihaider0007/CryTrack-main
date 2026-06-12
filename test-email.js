// Test Email Configuration
require('dotenv').config();
const nodemailer = require('nodemailer');

console.log('🧪 Testing Email Configuration...\n');

console.log('Environment Variables:');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? '***exists***' : '❌ MISSING');
console.log('');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

console.log('📧 Verifying email transporter...\n');

transporter.verify(function (error, success) {
    if (error) {
        console.error('❌ Email Configuration Error:');
        console.error(error);
        console.log('\n📋 Troubleshooting Steps:');
        console.log('1. Make sure 2-Factor Authentication is enabled on your Gmail account');
        console.log('2. Generate an App Password: https://myaccount.google.com/apppasswords');
        console.log('3. Update EMAIL_PASSWORD in .env with the 16-character app password');
        console.log('4. Make sure there are no extra spaces in the .env file');
        process.exit(1);
    } else {
        console.log('✅ Email server is ready to send messages!');
        console.log('✅ Configuration is correct!');
        process.exit(0);
    }
});
