export class PrismaCvRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async findByUserId(userId) {
		return this.prisma.hojaDeVida.findFirst({
			where: { usuarioId: userId },
		});
	}

	async create(data) {
		return this.prisma.hojaDeVida.create({
			data,
		});
	}

	async updateByUserId(userId, data) {
		return this.prisma.hojaDeVida.update({
			where: { usuarioId: userId },
			data,
		});
	}

	async deleteByUserId(userId) {
		return this.prisma.hojaDeVida.delete({
			where: { usuarioId: userId },
		});
	}
}
