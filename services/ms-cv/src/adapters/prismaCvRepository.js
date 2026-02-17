export class PrismaCvRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async findByUserId(userId) {
		return this.prisma.hojaDeVida.findFirst({
			where: { usuarioId: userId, eliminadoEn: null },
		});
	}

	async findByUserIdIncludingDeleted(userId) {
		return this.prisma.hojaDeVida.findUnique({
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

	async updateEstadoByUserId(userId, estado) {
		return this.prisma.hojaDeVida.update({
			where: { usuarioId: userId },
			data: { estado },
		});
	}

	async updateVisibilidadByUserId(userId, visibleEmpresas) {
		return this.prisma.hojaDeVida.update({
			where: { usuarioId: userId },
			data: { visibleEmpresas },
		});
	}

	async softDeleteByUserId(userId) {
		return this.prisma.hojaDeVida.update({
			where: { usuarioId: userId },
			data: {
				eliminadoEn: new Date(),
				activa: false,
				visibleEmpresas: false,
			},
		});
	}

	async restoreByUserId(userId, data) {
		return this.prisma.hojaDeVida.update({
			where: { usuarioId: userId },
			data: {
				...data,
				eliminadoEn: null,
				activa: true,
			},
		});
	}
}
