import { Router } from 'express';
import { trackOpen, trackClick } from '../controllers/trackingController.js';

const router = Router();

router.get('/open/:id', trackOpen); // email open pixel (id may end in .gif)
router.get('/click/:id', trackClick); // trackable link -> logs click -> redirects

export default router;
