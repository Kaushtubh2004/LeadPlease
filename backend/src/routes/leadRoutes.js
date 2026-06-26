import { Router } from 'express';
import { createLead, listLeads } from '../controllers/leadController.js';

const router = Router();

router.post('/', createLead); // capture a new lead
router.get('/', listLeads); // list leads for the dashboard

export default router;
