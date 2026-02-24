import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export class AuthRepository {

	async findByEmail(email) {
		return prisma.autenticacion.findUnique({
			where: { email }
		});
	}

	async findById(id) {
		return prisma.autenticacion.findUnique({
			where: { id }
		});
	}

	async create(data) {
		return prisma.autenticacion.create({
			data: {
				email: data.email,
				contrasenia_incritada: data.contraseniaIncritada,
				rol: data.rol,
				tipo_documento: data.tipoDocumento,
				numero_documento: data.numeroDocumento,
				subtipo_estudiante: data.subtipoEstudiante,
				primer_nombre: data.primerNombre,
				segundo_nombre: data.segundoNombre,
				primer_apellido: data.primerApellido,
				segundo_apellido: data.segundoApellido,
			}
		});
	}

	async updatePassword(id, hash) {
		return prisma.autenticacion.update({
			where: { id },
			data: { contrasenia_incritada: hash },
		});
	}

}