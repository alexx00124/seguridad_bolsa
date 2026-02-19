import nodemailer from "nodemailer";

export class NodemailerEmailService {
	constructor() {
		console.log("HOST:", process.env.SMTP_HOST);
		console.log("USER:", process.env.SMTP_USER);
		console.log("PASS:", process.env.SMTP_PASS);

		this.transporter = nodemailer.createTransport({
			host: process.env.SMTP_HOST,
			port: Number(process.env.SMTP_PORT) || 587,
			secure: process.env.SMTP_SECURE === "true",
			auth: {
				user: process.env.SMTP_USER,
				pass: process.env.SMTP_PASS,
			},
		});
	}

	async sendPasswordResetEmail(email, resetUrl) {
		await this.transporter.sendMail({
			from: process.env.SMTP_FROM || process.env.SMTP_USER,
			to: email,
			subject: "Recuperacion de contraseña - UDC Empleo",
			html: `
				<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
					<h2 style="color: #1e40af;">Recuperacion de contraseña</h2>
					<p>Has solicitado restablecer tu contraseña. Haz clic en el siguiente enlace:</p>
					<p style="margin: 24px 0;">
						<a href="${resetUrl}"
						   style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">
							Restablecer contraseña
						</a>
					</p>
					<p style="color: #6b7280; font-size: 14px;">
						Este enlace expira en 1 hora. Si no solicitaste este cambio, ignora este correo.
					</p>
				</div>
			`,
		});
	}
}
