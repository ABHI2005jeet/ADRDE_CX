import { Router } from 'express';
import Letter from '../models/Letter.js';
import { createCrudController } from '../controllers/crudController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Letter, 'letters', { label: 'Letter', type: 'Letter', withUser: true });

router.use(protect);
router.get('/', controller.list);
router.post('/', controller.create);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
