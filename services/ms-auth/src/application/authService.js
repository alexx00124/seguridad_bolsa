import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";

const SESSION_TTL_DAYS = 7;
const BCRYPT_ROUNDS = 12;

export class AuthService {
	constructor(authRepository, sessionRepository) {
		this.authRepository = authRepository;
		this.sessionRepository = sessionRepository;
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

		const match = await bcrypt.compare(password, user.contraseniaIncritada);
		if (!match) {
			return { error: "INVALID_CREDENTIALS" };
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

		const user = await this.authRepository.findById(session.usuarioId);
		if (!user) {
			return { error: "USER_NOT_FOUND" };
		}

		return { user };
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
