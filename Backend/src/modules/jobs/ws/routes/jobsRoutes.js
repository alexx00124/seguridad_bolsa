import express from 'express';
import jobsController from './jobsController.js';

const router = express.Router();


router.get('/', jobsController.getAllJobs.bind(jobsController));

router.get('/profession/:profession', jobsController.getJobsByProfession.bind(jobsController));

router.get('/stats', jobsController.getJobsStats.bind(jobsController));

router.get('/search', jobsController.searchJobs.bind(jobsController));

export default router;