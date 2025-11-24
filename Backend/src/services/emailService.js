import nodemailer from 'nodemailer';

class EmailService {
    constructor() {
        this.transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT),
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASSWORD
            }
        });
    }

    async sendPasswordResetEmail(email, resetToken) {
        try {
            const resetUrl = `${process.env.FRONTEND_URLS}/reset-password?token=${resetToken}`;
            
            const mailOptions = {
                from: `"Bolsa de Empleo" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: '🔐 Recuperación de Contraseña - Bolsa de Empleo',
                html: `
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="utf-8">
                        <style>
                            .container {
                                max-width: 600px;
                                margin: 0 auto;
                                font-family: Arial, sans-serif;
                                line-height: 1.6;
                                color: #333;
                            }
                            .header {
                                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                                color: white;
                                padding: 20px;
                                text-align: center;
                                border-radius: 10px 10px 0 0;
                            }
                            .content {
                                padding: 30px;
                                background: #f9f9f9;
                            }
                            .button {
                                display: inline-block;
                                background: #667eea;
                                color: white;
                                padding: 12px 30px;
                                text-decoration: none;
                                border-radius: 5px;
                                margin: 20px 0;
                                font-weight: bold;
                            }
                            .footer {
                                background: #333;
                                color: white;
                                padding: 20px;
                                text-align: center;
                                border-radius: 0 0 10px 10px;
                                font-size: 12px;
                            }
                            .warning {
                                background: #fff3cd;
                                border: 1px solid #ffeaa7;
                                padding: 15px;
                                border-radius: 5px;
                                margin: 20px 0;
                            }
                        </style>
                    </head>
                    <body>
                        <div class="container">
                            <div class="header">
                                <h1>🔐 Recuperación de Contraseña</h1>
                            </div>
                            
                            <div class="content">
                                <h2>¡Hola!</h2>
                                <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en <strong>Bolsa de Empleo</strong>.</p>
                                
                                <p>Si fuiste tú quien solicitó este cambio, haz clic en el siguiente botón para crear una nueva contraseña:</p>
                                
                                <div style="text-align: center;">
                                    <a href="${resetUrl}" class="button">Restablecer Contraseña</a>
                                </div>
                                
                                <div class="warning">
                                    <strong>⚠️ Importante:</strong>
                                    <ul>
                                        <li>Este enlace expirará en <strong>1 hora</strong></li>
                                        <li>Solo puedes usar este enlace una vez</li>
                                        <li>Si no solicitaste este cambio, ignora este email</li>
                                    </ul>
                                </div>
                                
                                <p>Si el botón no funciona, copia y pega este enlace en tu navegador:</p>
                                <p style="word-break: break-all; background: #f0f0f0; padding: 10px; border-radius: 5px;">
                                    ${resetUrl}
                                </p>
                            </div>
                            
                            <div class="footer">
                                <p>Este es un email automático, por favor no respondas.</p>
                                <p>© 2025 Bolsa de Empleo - Todos los derechos reservados</p>
                            </div>
                        </div>
                    </body>
                    </html>
                `,
                text: `
                    Recuperación de Contraseña - Bolsa de Empleo
                    
                    Hola,
                    
                    Recibimos una solicitud para restablecer la contraseña de tu cuenta.
                    
                    Para crear una nueva contraseña, visita este enlace:
                    ${resetUrl}
                    
                    Este enlace expirará en 1 hora y solo puede usarse una vez.
                    
                    Si no solicitaste este cambio, ignora este email.
                    
                    Saludos,
                    Equipo de Bolsa de Empleo
                `
            };

            const result = await this.transporter.sendMail(mailOptions);
            return { success: true, messageId: result.messageId };
            
        } catch (error) {
            throw new Error(`Error enviando email: ${error.message}`);
        }
    }

    async verifyConnection() {
        try {
            await this.transporter.verify();
            return true;
        } catch (error) {
            console.error('❌ Error en conexión SMTP:', error);
            return false;
        }
    }
}

export const emailService = new EmailService();