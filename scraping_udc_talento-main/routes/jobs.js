import express from "express";
import {
  getJobsByProfession,
  deleteJobById,
  getLiveJobs
} from "../db/jobService.js";

const router = express.Router();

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

// Ver trabajos en vivo (no procesados por IA)
router.get("/jobs/live/:profession", async (req, res) => {
  try {
    const liveJobs = await getLiveJobs(req.params.profession);
    res.json({ liveJobs });
  } catch (err) {
    res.status(500).json({ error: "Error al obtener trabajos en vivo" });
  }
});

export default router;