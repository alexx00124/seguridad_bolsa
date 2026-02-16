export class PrismaMatchingRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async create(data) {
		return this.prisma.analisisCoincidencia.create({
			data,
		});
	}

	async findById(id) {
		return this.prisma.analisisCoincidencia.findUnique({
			where: { id },
		});
	}

	async listByUserId(userId) {
		return this.prisma.analisisCoincidencia.findMany({
			where: { usuarioId: userId },
			orderBy: { id: "desc" },
		});
	}

	async deleteById(id) {
		return this.prisma.analisisCoincidencia.delete({
			where: { id },
		});
	}
}
