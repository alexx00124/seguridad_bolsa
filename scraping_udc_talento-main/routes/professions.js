import express from "express";
import {
  getAllowedProfessions,
  searchProfessions,
  createProfession,
  deleteProfession,
  clearScrapedLinks
} from "../db/professionService.js";

import {
  getJobsByProfession,
  deleteJobById,
  getLiveJobs
} from "../db/jobService.js";

const router = express.Router();

router.get("/professions", async (req, res) => {
  try {
    const professions = await getAllowedProfessions();
    res.json({ professions });
  } catch (error) {
    console.error("❌ Error al obtener profesiones:", error.message);
    res.status(500).json({ error: "Error interno al consultar profesiones" });
  }
});

router.post("/professions/search", async (req, res) => {
  const { search } = req.body;
  if (!search || search.trim().length < 2) {
    return res.status(400).json({ error: "Debes ingresar al menos 2 caracteres para buscar" });
  }

  try {
    const results = await searchProfessions(search.trim());
    res.json({ results: results.map((p) => p.name) });
  } catch (error) {
    console.error("❌ Error en búsqueda:", error.message);
    res.status(500).json({ error: "Error interno al buscar profesiones" });
  }
});

// Crear una profesión
router.post("/professions", async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: "Nombre inválido para la profesión" });
  }

  try {
    const created = await createProfession(name.trim());
    res.json({ created });
  } catch (error) {
    console.error("❌ Error al crear profesión:", error.message);
    res.status(500).json({ error: "Error interno al crear profesión" });
  }
});

// Eliminar una profesión
router.delete("/professions/:name", async (req, res) => {
  const { name } = req.params;
  try {
    const deleted = await deleteProfession(name.trim());
    res.json({ deleted });
  } catch (error) {
    console.error("❌ Error al eliminar profesión:", error.message);
    res.status(500).json({ error: "Error interno al eliminar profesión" });
  }
});

// Limpiar tabla de links scrapeados
router.delete("/scraped-links", async (req, res) => {
  try {
    const count = await clearScrapedLinks();
    res.json({ cleared: count });
  } catch (error) {
    console.error("❌ Error al limpiar links:", error.message);
    res.status(500).json({ error: "Error interno al limpiar links" });
  }
});

// Ver todos los trabajos de una profesión
router.get("/jobs/:profession", async (req, res) => {
  try {
    const jobs = await getJobsByProfession(req.params.profession);
    res.json({ jobs });
  } catch (err) {
    res.status(500).json({ error: "Error al obtener trabajos" });
  }
});

// Eliminar un trabajo por ID
router.delete("/jobs/:profession/:id", async (req, res) => {
  try {
    const deleted = await deleteJobById(req.params.profession, req.params.id);
    res.json({ deleted });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar trabajo" });
  }
});

export default router;