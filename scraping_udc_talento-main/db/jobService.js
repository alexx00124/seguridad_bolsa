import { PrismaClient } from "@prisma/client";
import * as dotenv from "dotenv";
dotenv.config();

const prisma = new PrismaClient();

// 📄 Ver todos los trabajos de una profesión
export async function getJobsByProfession(profession) {
  try {
    return await prisma.job.findMany({
      where: {
        queryUsed: profession
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  } catch (error) {
    console.error("❌ Error obteniendo trabajos por profesión:", error);
    throw error;
  }
}

// 🗑️ Eliminar un trabajo por ID
export async function deleteJobById(profession, id) {
  try {
    const result = await prisma.job.delete({
      where: {
        id: parseInt(id),
        queryUsed: profession
      }
    });
    return !!result;
  } catch (error) {
    console.error("❌ Error eliminando trabajo:", error);
    return false;
  }
}

// 🔄 Ver trabajos en vivo (sin procesar por IA)
export async function getLiveJobs(profession) {
  try {
    return await prisma.job.findMany({
      where: {
        queryUsed: profession,
        procesadoIA: false
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 20
    });
  } catch (error) {
    console.error("❌ Error obteniendo trabajos en vivo:", error);
    throw error;
  }
}

// 💾 Insertar un nuevo trabajo
export async function insertJob(jobData, searchQuery) {
  try {
    const relevantKeywords = [
      ...searchQuery.toLowerCase().split(/\s+/),
      "contenido",
      "digital", 
      "redes sociales",
      "community",
      "manager",
      "marketing",
      "social media",
      "influencer",
      "content creator",
    ];

    const titleWords = jobData.title.toLowerCase();
    const descWords = jobData.description.toLowerCase();

    const relevanceScore = relevantKeywords.reduce((score, keyword) => {
      if (titleWords.includes(keyword)) score += 3;
      if (descWords.includes(keyword)) score += 1;
      if (titleWords.split(keyword).length > 2) score += 2;
      return score;
    }, 0);

    if (relevanceScore >= 1) {
      const normalizedJob = {
        title: jobData.title || "No disponible",
        company: jobData.company || "No disponible",
        description: jobData.description || "No disponible",
        location: jobData.location || "No disponible",
        salary: jobData.salary || "No especificado",
        vacancies: jobData.vacancies || "No especificado",
        url: jobData.url,
        source: jobData.source,
        queryUsed: jobData.queryUsed || searchQuery,
        createdAt: new Date(),
        descripcionIA: "Campo por modificar por IA",
        procesadoIA: false,
        
        // Campos de metadata
        rawTitle: jobData.title,
        rawSalary: jobData.salary,
        rawLocation: jobData.location,
        fechaScrap: new Date(),
        relevanceScore: relevanceScore,
        searchKeywords: JSON.stringify(relevantKeywords)
      };

      const result = await prisma.job.create({
        data: normalizedJob
      });

      return result;
    }
    
    return null;
  } catch (error) {
    console.error("❌ Error insertando trabajo:", error);
    throw error;
  }
}

// 📊 Obtener todas las profesiones (queries únicas)
export async function getCollections() {
  try {
    const professions = await prisma.job.groupBy({
      by: ['queryUsed'],
      _count: {
        queryUsed: true
      }
    });
    
    return professions.map(p => ({
      name: p.queryUsed,
      count: p._count.queryUsed
    }));
  } catch (error) {
    console.error("❌ Error obteniendo colecciones:", error);
    throw error;
  }
}