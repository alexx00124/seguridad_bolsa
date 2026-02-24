import bcrypt from "bcrypt";
import { randomUUID, randomBytes, createHash } from "node:crypto";

const envInt = (name, fallback) => {
	const value = Number.parseInt(process.env[name], 10);
	return Number.isFinite(value) ? value : fallback;
};

const SESSION_TTL_DAYS = envInt("AUTH_SESSION_TTL_DAYS", 7);
const BCRYPT_ROUNDS = envInt("AUTH_BCRYPT_ROUNDS", 12);
const MAX_FAILED_ATTEMPTS = envInt("AUTH_MAX_FAILED_ATTEMPTS", 5);
const LOCKOUT_MINUTES = envInt("AUTH_LOCKOUT_MINUTES", 15);
const RESET_TOKEN_TTL_MS = envInt("AUTH_RESET_TOKEN_TTL_MS", 60 * 60 * 1000);
const INACTIVITY_TIMEOUT_MS = envInt(
	"AUTH_INACTIVITY_TIMEOUT_MS",
	30 * 60 * 1000,
);

export class AuthService {
	constructor(
		authRepository,
		sessionRepository,
		tokenRepository,
		emailService,
		loginAuditRepository = null,
	) {
		this.authRepository = authRepository;
		this.sessionRepository = sessionRepository;
		this.tokenRepository = tokenRepository;
		this.emailService = emailService;
		this.loginAuditRepository = loginAuditRepository;
	}

	async register(payload) {
	try {
		const existing = await this.authRepository.findByEmail(payload.email);
		if (existing) {
			return { error: "EMAIL_ALREADY_EXISTS" };
		}

		const passwordHash = await bcrypt.hash(payload.password, BCRYPT_ROUNDS);

		const user = await this.authRepository.create({
			email: payload.email,
			contraseniaIncritada: passwordHash,
			rol: payload.rol,
			tipoDocumento: payload.tipoDocumento,
			numeroDocumento: payload.numeroDocumento,
			primerNombre: payload.primerNombre?.trim(),
			segundoNombre: payload.segundoNombre?.trim() || null,
			primerApellido: payload.primerApellido?.trim(),
			segundoApellido: payload.segundoApellido?.trim() || null,
			subtipoEstudiante: payload.subtipoEstudiante ?? null,
			aceptoTerminosEn: payload.aceptoTerminos ? new Date() : null,
		});

		const session = await this.createSession(user.id);
		return { user, sessionId: session.sessionId };

	} catch (error) {
		console.error("REGISTER ERROR:", error);

		if (error.code === "P2002") {
			return { error: "DOCUMENT_ALREADY_EXISTS" };
		}

		return { error: "INTERNAL_ERROR" };
	}
}
	async login({ email, password, ip, userAgent }) {
		const user = await this.authRepository.findByEmail(email);
		if (!user) {
			await this.recordLoginAttempt({
				usuarioId: null,
				email,
				resultado: "FALLIDO",
				ip,
				userAgent,
			});
			return { error: "INVALID_CREDENTIALS" };
		}

		if (this.authRepository.isLocked(user)) {
			const minutesRemaining = Math.ceil(
				(user.bloqueadoHasta - new Date()) / 1000 / 60
			);
			await this.recordLoginAttempt({
				usuarioId: user.id,
				email,
				resultado: "FALLIDO",
				ip,
				userAgent,
			});
			return {
				error: "ACCOUNT_LOCKED",
				details: {
					minutesRemaining,
					blockedUntil: user.bloqueadoHasta.toISOString(),
				},
			};
		}

		const match = await bcrypt.compare(password, user.contraseniaIncritada);
		if (!match) {
			const updated = await this.authRepository.incrementFailedAttempts(user.id);
			if (this.authRepository.isLocked(updated)) {
				const minutesRemaining = updated.bloqueadoHasta
					? Math.ceil((updated.bloqueadoHasta - new Date()) / 1000 / 60)
					: LOCKOUT_MINUTES;
				await this.recordLoginAttempt({
					usuarioId: user.id,
					email,
					resultado: "FALLIDO",
					ip,
					userAgent,
				});
				return {
					error: "ACCOUNT_LOCKED",
					details: {
						minutesRemaining,
						blockedUntil: updated.bloqueadoHasta?.toISOString(),
					},
				};
			}
			await this.recordLoginAttempt({
				usuarioId: user.id,
				email,
				resultado: "FALLIDO",
				ip,
				userAgent,
			});
			return {
				error: "INVALID_CREDENTIALS",
				details: {
					attemptsRemaining: Math.max(
						MAX_FAILED_ATTEMPTS - updated.intentosFallidos,
						0,
					),
				},
			};
		}

		if (user.intentosFallidos > 0) {
			await this.authRepository.resetFailedAttempts(user.id);
		}

		const session = await this.createSession(user.id);
		await this.recordLoginAttempt({
			usuarioId: user.id,
			email,
			resultado: "EXITOSO",
			ip,
			userAgent,
		});
		return { user, sessionId: session.sessionId };
	}

	async logout(sessionId) {
		await this.sessionRepository.revokeBySessionId(sessionId);
		return { ok: true };
	}

	async me(sessionId) {
		const session = await this.sessionRepository.findBySessionId(sessionId);
		if (!session) {
			return { error: "SESSION_NOT_FOUND" };
		}

		if (session.revocado || session.expiraEn < new Date()) {
			return { error: "SESSION_EXPIRED" };
		}

		const inactivityTime = Date.now() - session.ultimaActividad.getTime();
		if (inactivityTime > INACTIVITY_TIMEOUT_MS) {
			await this.sessionRepository.revokeBySessionId(sessionId);
			return { error: "SESSION_INACTIVE" };
		}

		await this.sessionRepository.updateActivity(sessionId);

		const user = await this.authRepository.findById(session.usuarioId);
		if (!user) {
			return { error: "USER_NOT_FOUND" };
		}

		return { user };
	}

	async keepAlive(sessionId) {
		const session = await this.sessionRepository.findBySessionId(sessionId);
		if (!session) {
			return { error: "SESSION_NOT_FOUND" };
		}

		if (session.revocado || session.expiraEn < new Date()) {
			return { error: "SESSION_EXPIRED" };
		}

		const inactivityTime = Date.now() - session.ultimaActividad.getTime();
		if (inactivityTime > INACTIVITY_TIMEOUT_MS) {
			await this.sessionRepository.revokeBySessionId(sessionId);
			return { error: "SESSION_INACTIVE" };
		}

		await this.sessionRepository.updateActivity(sessionId);
		return { ok: true, expiraEn: session.expiraEn };
	}

	async forgotPassword(email) {
		const user = await this.authRepository.findByEmail(email);
		if (!user) {
			return { ok: true };
		}

		await this.tokenRepository.deleteByUsuarioId(user.id);

		const rawToken = randomBytes(32).toString("hex");
		const tokenHash = createHash("sha256").update(rawToken).digest("hex");
		const expiraEn = new Date(Date.now() + RESET_TOKEN_TTL_MS);

		await this.tokenRepository.create({
			usuarioId: user.id,
			tokenHash,
			expiraEn,
		});

		const frontendUrl = process.env.FRONTEND_URL || "http://localhost:5173";
		const resetUrl = `${frontendUrl}/reset-password?token=${rawToken}`;

		try {
			await this.emailService.sendPasswordResetEmail(email, resetUrl);
		} catch (err) {
			console.error("Error enviando email de recuperacion:", err);
		}

		return { ok: true };
	}

	async resetPassword({ token, password }) {
		const tokenHash = createHash("sha256").update(token).digest("hex");
		const record = await this.tokenRepository.findByTokenHash(tokenHash);

		if (!record || record.usado || record.expiraEn < new Date()) {
			return { error: "INVALID_RESET_TOKEN" };
		}

		const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
		await this.authRepository.updatePassword(record.usuarioId, passwordHash);
		await this.tokenRepository.markAsUsed(record.id);
		await this.tokenRepository.deleteByUsuarioId(record.usuarioId);
		await this.sessionRepository.revokeByUsuarioId(record.usuarioId);

		return { ok: true };
	}

	async introspect(sessionId) {
		return this.me(sessionId);
	}

	async createSession(userId) {
		const sessionId = randomUUID();
		const expiraEn = new Date();
		expiraEn.setDate(expiraEn.getDate() + SESSION_TTL_DAYS);

		return this.sessionRepository.create({
			usuarioId: userId,
			sessionId,
			expiraEn,
		});
	}

	async recordLoginAttempt({ usuarioId, email, resultado, ip, userAgent }) {
		if (!this.loginAuditRepository?.create) {
			return;
		}
		try {
			await this.loginAuditRepository.create({
				usuarioId,
				email,
				resultado,
				ip: ip || null,
				userAgent: userAgent || null,
			});
		} catch (error) {
			console.error("LOGIN AUDIT ERROR:", error);
		}
	}
}
