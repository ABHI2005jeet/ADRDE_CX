import { Router } from 'express';
import { getPortalState, savePortalState } from '../controllers/stateController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getPortalState);
router.put('/', protect, savePortalState);

export default router;
