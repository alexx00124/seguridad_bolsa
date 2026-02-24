export class PrismaCvAttachmentRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async findByUserId(userId) {
		return this.prisma.hojaDeVidaAdjunto.findMany({
			where: {
				eliminadoEn: null,
				hojaDeVida: { usuarioId: userId },
			},
			orderBy: { creadoEn: "desc" },
		});
	}

	async findByIdForUser(userId, attachmentId) {
		return this.prisma.hojaDeVidaAdjunto.findFirst({
			where: {
				id: attachmentId,
				eliminadoEn: null,
				hojaDeVida: { usuarioId: userId },
			},
		});
	}

	async create(data) {
		return this.prisma.hojaDeVidaAdjunto.create({ data });
	}

	async markDeleted(attachmentId) {
		return this.prisma.hojaDeVidaAdjunto.update({
			where: { id: attachmentId },
			data: {
				eliminadoEn: new Date(),
				estado: "ELIMINADO",
			},
		});
	}
}
