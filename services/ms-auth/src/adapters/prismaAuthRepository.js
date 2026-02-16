export class PrismaAuthRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async findByEmail(email) {
		return this.prisma.autenticacion.findUnique({
			where: { email },
		});
	}

	async findById(id) {
		return this.prisma.autenticacion.findUnique({
			where: { id },
		});
	}

	async create(data) {
		return this.prisma.autenticacion.create({
			data,
		});
	}
}
