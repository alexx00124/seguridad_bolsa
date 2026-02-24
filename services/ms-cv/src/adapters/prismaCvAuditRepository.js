export class PrismaCvAuditRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async createEvent(event) {
		return this.prisma.hojaDeVidaAuditoria.create({
			data: event,
		});
	}
}
