export class PrismaCvAnalysisRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async createPending(data) {
		return this.prisma.hojaDeVidaAnalisis.create({
			data: {
				usuarioId: data.usuarioId,
				hojaDeVidaId: data.hojaDeVidaId,
				fuente: data.fuente,
				estado: "PROCESANDO",
			},
		});
	}

	async findByIdForUser(userId, analysisId) {
		return this.prisma.hojaDeVidaAnalisis.findFirst({
			where: {
				id: analysisId,
				usuarioId: userId,
			},
			orderBy: { creadoEn: "desc" },
		});
	}

	async findLatestByUserAndSource(userId, source) {
		const where = {
			usuarioId: userId,
		};
		if (source) {
			where.fuente = source;
		}
		return this.prisma.hojaDeVidaAnalisis.findFirst({
			where,
			orderBy: [{ creadoEn: "desc" }, { id: "desc" }],
		});
	}

	async countByUserIdBetween(userId, startAt, endAt) {
		return this.prisma.hojaDeVidaAnalisis.count({
			where: {
				usuarioId: userId,
				creadoEn: {
					gte: startAt,
					lt: endAt,
				},
			},
		});
	}

	async listByUser(userId, options = {}) {
		const page = Math.max(Number(options.page || 1), 1);
		const limit = Math.min(Math.max(Number(options.limit || 10), 1), 50);
		const skip = (page - 1) * limit;
		const where = { usuarioId: userId };
		if (options.source) {
			where.fuente = options.source;
		}
		const [items, total] = await this.prisma.$transaction([
			this.prisma.hojaDeVidaAnalisis.findMany({
				where,
				orderBy: [{ creadoEn: "desc" }, { id: "desc" }],
				skip,
				take: limit,
			}),
			this.prisma.hojaDeVidaAnalisis.count({ where }),
		]);
		return {
			items,
			total,
			page,
			limit,
		};
	}

	async markCompleted(analysisId, data) {
		return this.prisma.hojaDeVidaAnalisis.update({
			where: { id: analysisId },
			data: {
				estado: "COMPLETADO",
				puntajeCompletitud: data.puntajeCompletitud,
				puntajeCalidad: data.puntajeCalidad,
				resumen: data.resumen,
				extraccion: data.extraccion,
				secciones: data.secciones,
				ats: data.ats,
				finalizadoEn: new Date(),
				errorCode: null,
				errorDetalle: null,
			},
		});
	}

	async markFailed(analysisId, data) {
		return this.prisma.hojaDeVidaAnalisis.update({
			where: { id: analysisId },
			data: {
				estado: "FALLIDO",
				errorCode: data.errorCode,
				errorDetalle: data.errorDetalle || null,
				finalizadoEn: new Date(),
			},
		});
	}
}
