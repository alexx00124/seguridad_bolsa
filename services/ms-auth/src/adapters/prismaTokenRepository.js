export class PrismaTokenRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async create({ usuarioId, tokenHash, expiraEn }) {
		return this.prisma.tokenRecuperacion.create({
			data: { usuarioId, tokenHash, expiraEn },
		});
	}

	async findByTokenHash(tokenHash) {
		return this.prisma.tokenRecuperacion.findFirst({
			where: { tokenHash, usado: false },
		});
	}

	async markAsUsed(id) {
		return this.prisma.tokenRecuperacion.update({
			where: { id },
			data: { usado: true },
		});
	}

	async deleteExpiredByUsuarioId(usuarioId) {
		return this.prisma.tokenRecuperacion.deleteMany({
			where: {
				usuarioId,
				OR: [{ usado: true }, { expiraEn: { lt: new Date() } }],
			},
		});
	}

	async deleteByUsuarioId(usuarioId) {
		return this.prisma.tokenRecuperacion.deleteMany({
			where: { usuarioId },
		});
	}
}
