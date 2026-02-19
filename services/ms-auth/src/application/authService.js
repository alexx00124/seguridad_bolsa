import bcrypt from "bcrypt";
import { randomUUID, randomBytes, createHash } from "node:crypto";

const SESSION_TTL_DAYS = 7;
const BCRYPT_ROUNDS = 12;
const MAX_FAILED_ATTEMPTS = 5;
const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000;

export class AuthService {
	constructor(authRepository, sessionRepository, tokenRepository, emailService) {
		this.authRepository = authRepository;
		this.sessionRepository = sessionRepository;
		this.tokenRepository = tokenRepository;
		this.emailService = emailService;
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
	async login({ email, password }) {
		const user = await this.authRepository.findByEmail(email);
		if (!user) {
			return { error: "INVALID_CREDENTIALS" };
		}

		if (this.authRepository.isLocked(user)) {
			const minutesRemaining = Math.ceil(
				(user.bloqueadoHasta - new Date()) / 1000 / 60
			);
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
				return {
					error: "ACCOUNT_LOCKED",
					details: {
						minutesRemaining: 15,
						blockedUntil: updated.bloqueadoHasta.toISOString(),
					},
				};
			}
			return {
				error: "INVALID_CREDENTIALS",
				details: {
					attemptsRemaining: MAX_FAILED_ATTEMPTS - updated.intentosFallidos,
				},
			};
		}

		if (user.intentosFallidos > 0) {
			await this.authRepository.resetFailedAttempts(user.id);
		}

		const session = await this.createSession(user.id);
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

		await this.tokenRepository.deleteExpiredByUsuarioId(user.id);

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

		return { ok: true };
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
}
