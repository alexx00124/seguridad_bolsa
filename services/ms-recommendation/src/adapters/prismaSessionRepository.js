export class PrismaSessionRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async findBySessionId(sessionId) {
		return this.prisma.sesion.findUnique({
			where: { sessionId },
		});
	}
}
