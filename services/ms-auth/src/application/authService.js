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
		const existing = await this.authRepository.findByEmail(payload.email);
		if (existing) {
			return { error: "EMAIL_ALREADY_EXISTS" };
		}

		const passwordHash = await bcrypt.hash(payload.password, BCRYPT_ROUNDS);
		const primerNombre = payload.primerNombre?.trim();
		const segundoNombre = payload.segundoNombre?.trim() || null;
		const primerApellido = payload.primerApellido?.trim();
		const segundoApellido = payload.segundoApellido?.trim() || null;

		const user = await this.authRepository.create({
			email: payload.email,
			contraseniaIncritada: passwordHash,
			rol: payload.rol,
			tipoDocumento: payload.tipoDocumento,
			numeroDocumento: payload.numeroDocumento,
			primerNombre,
			segundoNombre,
			primerApellido,
			segundoApellido,
			subtipoEstudiante: payload.subtipoEstudiante ?? null,
		});

		const session = await this.createSession(user.id);
		return { user, sessionId: session.sessionId };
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
