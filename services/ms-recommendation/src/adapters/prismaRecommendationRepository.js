export class PrismaRecommendationRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async create(data) {
		return this.prisma.recomendacion.create({
			data,
		});
	}

	async findById(id) {
		return this.prisma.recomendacion.findUnique({
			where: { id },
		});
	}

	async listByUserId(userId) {
		return this.prisma.recomendacion.findMany({
			where: { usuarioId: userId },
			orderBy: { fechaCreacion: "desc" },
		});
	}

	async updateById(id, data) {
		return this.prisma.recomendacion.update({
			where: { id },
			data,
		});
	}

	async deleteById(id) {
		return this.prisma.recomendacion.delete({
			where: { id },
		});
	}
}
