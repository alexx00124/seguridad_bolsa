export class PrismaAuthRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	envInt(name, fallback) {
		const value = Number.parseInt(process.env[name], 10);
		return Number.isFinite(value) ? value : fallback;
	}

	async findByEmail(email) {
		return this.prisma.autenticacion.findUnique({
			where: { email },
		});
	}

	async findById(id) {
		return this.prisma.autenticacion.findUnique({
			where: { id },
		});
	}

	async create(data) {
		return this.prisma.autenticacion.create({
			data,
		});
	}

	async incrementFailedAttempts(id) {
		const MAX_ATTEMPTS = this.envInt("AUTH_MAX_FAILED_ATTEMPTS", 5);
		const LOCKOUT_MINUTES = this.envInt("AUTH_LOCKOUT_MINUTES", 15);

		const user = await this.prisma.autenticacion.update({
			where: { id },
			data: {
				intentosFallidos: { increment: 1 },
				ultimoIntentoFallido: new Date(),
			},
		});

		if (user.intentosFallidos >= MAX_ATTEMPTS) {
			const bloqueadoHasta = new Date();
			bloqueadoHasta.setMinutes(bloqueadoHasta.getMinutes() + LOCKOUT_MINUTES);

			return this.prisma.autenticacion.update({
				where: { id },
				data: { bloqueadoHasta },
			});
		}

		return user;
	}

	async resetFailedAttempts(id) {
		return this.prisma.autenticacion.update({
			where: { id },
			data: {
				intentosFallidos: 0,
				bloqueadoHasta: null,
				ultimoIntentoFallido: null,
			},
		});
	}

	async updatePassword(id, hash) {
		return this.prisma.autenticacion.update({
			where: { id },
			data: { contraseniaIncritada: hash },
		});
	}

	isLocked(user) {
		return user.bloqueadoHasta && user.bloqueadoHasta > new Date();
	}
}
