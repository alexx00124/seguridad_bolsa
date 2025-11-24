/*
El archivo controller.js implementa un controlador encargado de procesar currículums en formato PDF mediante inteligencia artificial.
*/

import { prisma } from '../../../../config/database.js';
import { GoogleDriveService } from '../../../services/googleDriveService.js';
import CurriculumProcessorService from './service.js';

/**
 * Procesa el PDF de curriculum del usuario con IA
 * @param {Object} req - Request object
 * @param {Object} res - Response object
 */
export const processCurriculumPDF = async (req, res) => {
    try {
        // Verificar que el usuario tenga un PDF subido
        const perfil = await prisma.usuarioPerfil.findUnique({
            where: { usuarioId: req.user.id }
        });

        if (!perfil || !perfil.hojaDeVida) {
            return res.status(404).json({
                success: false,
                error: 'No se encontró un curriculum PDF para procesar. Sube primero tu curriculum en formato PDF.'
            });
        }

        // Verificar si es una URL externa o un archivo de Google Drive
        if (perfil.hojaDeVida.startsWith('https://')) {
            return res.status(400).json({
                success: false,
                error: 'El curriculum está almacenado como URL externa. Solo se pueden procesar archivos PDF subidos al sistema.'
            });
        }

        // Obtener el archivo PDF desde Google Drive
        let pdfBuffer;
        try {
            // Obtiene un stream del archivo PDF desde Google Drive
            const stream = await GoogleDriveService.getFileStream(req, req.user.id, perfil.hojaDeVida);
            
            // Convertir stream a buffer
            const chunks = []; // Inicializa un array para acumular los fragmentos del stream
            for await (const chunk of stream) { // Itera sobre cada fragmento del stream y lo añade al array chunks
                chunks.push(chunk);
            }
            pdfBuffer = Buffer.concat(chunks);  // Combina todos los fragmentos en un único buffer binario
            
        } catch (driveError) {
            console.error('Error obteniendo archivo de Google Drive:', driveError);
            
            if (driveError?.response?.status === 403) {
                return res.status(400).json({
                    success: false,
                    error: 'Permisos insuficientes en Google Drive. Vuelve a vincular tu cuenta visitando /api/auth/google/drive/url.'
                });
            }
            
            return res.status(500).json({
                success: false,
                error: 'No se pudo acceder al archivo PDF. Intenta subir el archivo nuevamente.'
            });
        }

        // Verificar que el buffer no esté vacío
        if (!pdfBuffer || pdfBuffer.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'El archivo PDF está vacío o corrupto.'
            });
        }

        // Procesar el PDF con IA
        let processResult;
        try {
            processResult = await CurriculumProcessorService.processPDF(pdfBuffer);
        } catch (aiError) {
            console.error('Error procesando con IA:', aiError);
            
            return res.status(500).json({
                success: false,
                error: 'Error al procesar el curriculum con IA. Verifica que el PDF contenga texto legible.',
                details: aiError.message
            });
        }

        // Verificar si se extrajo información útil
        const extractedData = processResult.extractedData;
        const hasUsefulData = Object.values(extractedData).some(value => value !== null && value !== '');

        if (!hasUsefulData) {
            return res.status(400).json({
                success: false,
                error: 'No se pudo extraer información útil del PDF. Verifica que el documento contenga texto legible y esté en español.',
                extractedData: extractedData
            });
        }

        // Guardar o actualizar los datos extraídos en la base de datos
        let curriculum;
        try {
            // Verificar si ya existe un currículum
            const existingCurriculum = await prisma.curriculum.findUnique({
                where: { usuarioId: req.user.id }
            });

            if (existingCurriculum) {
                // Actualizar currículum existente con los datos de IA
                curriculum = await prisma.curriculum.update({
                    where: { usuarioId: req.user.id },
                    data: {
                        primerNombre: extractedData.primerNombre || existingCurriculum.primerNombre,
                        segundoNombre: extractedData.segundoNombre || existingCurriculum.segundoNombre,
                        primerApellido: extractedData.primerApellido || existingCurriculum.primerApellido,
                        segundoApellido: extractedData.segundoApellido || existingCurriculum.segundoApellido,
                        tipoDocumento: extractedData.tipoDocumento || existingCurriculum.tipoDocumento,
                        numeroDocumento: extractedData.numeroDocumento || existingCurriculum.numeroDocumento,
                        correoElectronico: extractedData.correoElectronico || existingCurriculum.correoElectronico,
                        fullName: extractedData.fullName || existingCurriculum.fullName,
                        phone: extractedData.phone || existingCurriculum.phone,
                        portfolio: extractedData.portfolio || existingCurriculum.portfolio,
                        professionalProfile: extractedData.professionalProfile || existingCurriculum.professionalProfile,
                        technicalSkills: extractedData.technicalSkills || existingCurriculum.technicalSkills,
                        softSkills: extractedData.softSkills || existingCurriculum.softSkills,
                        experiences: extractedData.experiences || existingCurriculum.experiences,
                        educations: extractedData.educations || existingCurriculum.educations,
                        projects: extractedData.projects || existingCurriculum.projects
                    }
                });
            } else {
                // Crear nuevo currículum con los datos de IA
                curriculum = await prisma.curriculum.create({
                    data: {
                        usuarioId: req.user.id,
                        primerNombre: extractedData.primerNombre,
                        segundoNombre: extractedData.segundoNombre,
                        primerApellido: extractedData.primerApellido,
                        segundoApellido: extractedData.segundoApellido,
                        tipoDocumento: extractedData.tipoDocumento,
                        numeroDocumento: extractedData.numeroDocumento,
                        correoElectronico: extractedData.correoElectronico,
                        fullName: extractedData.fullName,
                        phone: extractedData.phone,
                        portfolio: extractedData.portfolio,
                        professionalProfile: extractedData.professionalProfile,
                        technicalSkills: extractedData.technicalSkills,
                        softSkills: extractedData.softSkills,
                        experiences: extractedData.experiences,
                        educations: extractedData.educations,
                        projects: extractedData.projects
                    }
                });
            }
        } catch (dbError) {
            console.error('Error guardando curriculum en base de datos:', dbError);
            // Aún devolvemos los datos extraídos aunque no se hayan guardado
        }

        // Respuesta exitosa
        res.json({
            success: true,
            message: 'Curriculum procesado exitosamente con IA',
            extractedData: extractedData,
            curriculum: curriculum || null,
            saved: !!curriculum,
            metadata: {
                originalTextLength: processResult.originalTextLength,
                fieldsExtracted: Object.keys(extractedData).filter(key => extractedData[key] !== null).length,
                totalFields: Object.keys(extractedData).length,
                processingDate: new Date().toISOString()
            }
        });

    } catch (error) {
        console.error('Error en processCurriculumPDF:', error);
        res.status(500).json({
            success: false,
            error: 'Error interno del servidor al procesar el curriculum',
            details: error.message
        });
    }
};

export const CurriculumProcessorController = {
    processPDF: processCurriculumPDF
};