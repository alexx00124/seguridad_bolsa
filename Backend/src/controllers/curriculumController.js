import { prisma } from '../../config/database.js';


export const getCurriculum = async (req, res) => {  // Funcion exportada para obtener el curriculum del usuario
    try {
        const curriculum = await prisma.curriculum.findUnique({ //Busca el curriculum asociada al ID del usuario
            where: { usuarioId: req.user.id }
        });

        if (!curriculum) {      // Verifica si existe el curriculum si no responde con error
            return res.status(404).json({ error: 'Currículum no encontrado' });
        }

        res.json({  //Devuelve el curriculum encontrado
            success: true,
            curriculum
        });
    } catch (error) {
        console.error('Error al obtener currículum:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};


export const createOrUpdateCurriculum = async (req, res) => {
    try {
        const { // Recibe datos especificos del front 
            primerNombre,
            segundoNombre,
            primerApellido,
            segundoApellido,
            tipoDocumento,
            numeroDocumento,
            correoElectronico,
            fullName,
            phone,
            portfolio,
            professionalProfile,
            technicalSkills,
            softSkills,
            experiences,
            educations,
            projects
        } = req.body;

        // Verificar si ya existe un currículum
        const existingCurriculum = await prisma.curriculum.findUnique({
            where: { usuarioId: req.user.id }
        });

        let curriculum;
        if (existingCurriculum) {
            // Actualizar currículum existente
            curriculum = await prisma.curriculum.update({
                where: { usuarioId: req.user.id },
                data: {
                    primerNombre,
                    segundoNombre,
                    primerApellido,
                    segundoApellido,
                    tipoDocumento,
                    numeroDocumento,
                    correoElectronico,
                    fullName,
                    phone,
                    portfolio,
                    professionalProfile,
                    technicalSkills,
                    softSkills,
                    experiences,
                    educations,
                    projects
                }
            });
        } else {
            // Crear nuevo currículum
            curriculum = await prisma.curriculum.create({
                data: {
                    usuarioId: req.user.id,
                    primerNombre,
                    segundoNombre,
                    primerApellido,
                    segundoApellido,
                    tipoDocumento,
                    numeroDocumento,
                    correoElectronico,
                    fullName,
                    phone,
                    portfolio,
                    professionalProfile,
                    technicalSkills,
                    softSkills,
                    experiences,
                    educations,
                    projects
                }
            });
        }

        res.json({
            success: true,
            message: existingCurriculum ? 'Currículum actualizado exitosamente' : 'Currículum creado exitosamente',
            curriculum
        });
    } catch (error) {
        console.error('Error al crear/actualizar currículum:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};


export const deleteCurriculum = async (req, res) => {
    try {
        const curriculum = await prisma.curriculum.findUnique({ //Consulta por medio del ID
            where: { usuarioId: req.user.id }
        });

        if (!curriculum) {  // Respuesta en caso de que no exista
            return res.status(404).json({ error: 'Currículum no encontrado' });
        }

        await prisma.curriculum.delete({    // Elimina el curriculum cuyo ID coincida
            where: { usuarioId: req.user.id }
        });

        res.json({
            success: true,
            message: 'Currículum eliminado exitosamente'
        });
    } catch (error) {
        console.error('Error al eliminar currículum:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};


export const getPublicCurricula = async (req, res) => { // Funcion exportada que permitira obtener curriculums publicos y paginacion
    try {
        const page = parseInt(req.query.page) || 1; // Numero de la pagina
        const limit = parseInt(req.query.limit) || 10;  // Cuantos resultados por pagina
        const search = req.query.search || '';  // Texto libre para buscar
        const skills = req.query.skills || '';  // Filtrar por habilidades
        const skip = (page - 1) * limit;    // Cantidad de registros a omitir

        let where = {};
        
        if (search || skills) {
            where.OR = [];  //Si el usuario busca algo, el filtro será un OR (cualquier campo coincide)
            
            if (search) {   // Busca coincidencias
                where.OR.push(
                    { fullName: { contains: search, mode: 'insensitive' } },
                    { professionalProfile: { contains: search, mode: 'insensitive' } },
                    { technicalSkills: { contains: search, mode: 'insensitive' } },
                    { softSkills: { contains: search, mode: 'insensitive' } }
                );
            }
            
            if (skills) {   // Filtro por habilidades
                where.OR.push(
                    { technicalSkills: { contains: skills, mode: 'insensitive' } }
                );
            }
        }

        const [curricula, total] = await Promise.all([
            prisma.curriculum.findMany({
                where,
                skip,
                take: limit,
                select: {
                    id: true,
                    fullName: true,
                    professionalProfile: true,
                    technicalSkills: true,
                    softSkills: true,
                    experiences: true,
                    educations: true,
                    portfolio: true,
                    createdAt: true,
                    updatedAt: true
                },
                orderBy: { updatedAt: 'desc' }
            }),
            prisma.curriculum.count({ where })
        ]);

        res.json({
            success: true,
            curricula,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Error al obtener currículums públicos:', error);
        res.status(500).json({ error: 'Error interno del servidor' });
    }
};