const buildWhere = (filters) => {
	const where = {};

	if (filters.search) {
		where.OR = [
			{ titulo: { contains: filters.search, mode: "insensitive" } },
			{ descripcion: { contains: filters.search, mode: "insensitive" } },
			{ empresa: { contains: filters.search, mode: "insensitive" } },
		];
	}
	if (filters.empresa) {
		where.empresa = { contains: filters.empresa, mode: "insensitive" };
	}
	if (filters.ubicacion) {
		where.ubicacion = { contains: filters.ubicacion, mode: "insensitive" };
	}
	if (filters.modalidad) {
		where.modalidad = filters.modalidad;
	}
	if (filters.fuente) {
		where.fuente = { contains: filters.fuente, mode: "insensitive" };
	}
	if (filters.activo !== undefined) {
		where.activo = filters.activo;
	}
	if (filters.salarioMin !== null || filters.salarioMax !== null) {
		where.AND = [];
		if (filters.salarioMin !== null) {
			where.AND.push({ salarioMin: { gte: filters.salarioMin } });
		}
		if (filters.salarioMax !== null) {
			where.AND.push({ salarioMax: { lte: filters.salarioMax } });
		}
		if (!where.AND.length) {
			delete where.AND;
		}
	}

	return where;
};

export class PrismaJobRepository {
	constructor(prisma) {
		this.prisma = prisma;
	}

	async list(filters, pagination) {
		const where = buildWhere(filters);
		const [items, total] = await Promise.all([
			this.prisma.trabajo.findMany({
				where,
				skip: pagination.skip,
				take: pagination.take,
				orderBy: { fechaCreacion: pagination.sortOrder },
			}),
			this.prisma.trabajo.count({ where }),
		]);

		return { items, total };
	}

	async findById(id) {
		return this.prisma.trabajo.findUnique({
			where: { id },
		});
	}

	async create(data) {
		return this.prisma.trabajo.create({
			data,
		});
	}

	async updateById(id, data) {
		return this.prisma.trabajo.update({
			where: { id },
			data,
		});
	}

	async deleteById(id) {
		return this.prisma.trabajo.delete({
			where: { id },
		});
	}
}
