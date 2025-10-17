import sendgrid from '@sendgrid/mail';
import dotenv from 'dotenv';

dotenv.config();

const apiKey = process.env.SENDGRID_API_KEY;

if (!apiKey) {
  throw new Error('SENDGRID_API_KEY environment variable is required');
}

sendgrid.setApiKey(apiKey);

export const emailConfig = {
  fromEmail: process.env.SENDGRID_FROM_EMAIL || 'noreply@duotify.com',
  fromName: process.env.SENDGRID_FROM_NAME || 'Duotify Membership',
};

export default sendgrid;
