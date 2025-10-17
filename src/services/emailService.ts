import sendgrid, { emailConfig } from '../config/email';
import logger from '../config/logger';

export const sendVerificationCode = async (
  email: string,
  name: string,
  code: string
): Promise<void> => {
  try {
    const msg = {
      to: email,
      from: {
        email: emailConfig.fromEmail,
        name: emailConfig.fromName,
      },
      subject: 'Duotify 會員註冊驗證碼',
      text: `親愛的 ${name}，\n\n您的驗證碼是：${code}\n\n此驗證碼將在 5 分鐘後過期。\n\n如果您沒有註冊 Duotify 帳號，請忽略此郵件。\n\nDuotify 團隊`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Duotify 會員註冊驗證</h2>
          <p>親愛的 ${name}，</p>
          <p>感謝您註冊 Duotify 帳號。請使用以下驗證碼完成註冊：</p>
          <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
            <h1 style="color: #333; letter-spacing: 5px; margin: 0;">${code}</h1>
          </div>
          <p><strong>此驗證碼將在 5 分鐘後過期。</strong></p>
          <p>如果您沒有註冊 Duotify 帳號，請忽略此郵件。</p>
          <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;" />
          <p style="color: #666; font-size: 12px;">Duotify 團隊</p>
        </div>
      `,
    };

    await sendgrid.send(msg);
    logger.info('Verification code email sent', { email, code });
  } catch (error) {
    logger.error('Failed to send verification email', { email, error });
    throw new Error('Failed to send verification email');
  }
};
