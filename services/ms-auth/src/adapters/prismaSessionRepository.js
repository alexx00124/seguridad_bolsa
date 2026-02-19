export class PrismaSessionRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async create(data) {
		return this.prisma.sesion.create({
			data,
		});
	}

	async findBySessionId(sessionId) {
		return this.prisma.sesion.findUnique({
			where: { sessionId },
		});
	}

	async revokeBySessionId(sessionId) {
		return this.prisma.sesion.update({
			where: { sessionId },
			data: { revocado: true },
		});
	}

	async updateActivity(sessionId) {
		return this.prisma.sesion.update({
			where: { sessionId },
			data: { ultimaActividad: new Date() },
		});
	}
}
