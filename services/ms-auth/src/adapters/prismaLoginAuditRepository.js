export class PrismaLoginAuditRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async create(data) {
		return this.prisma.intentoLogin.create({
			data,
		});
	}
}
