import { Router } from 'express';
import Inventory from '../models/Inventory.js';
import { createCrudController } from '../controllers/crudController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Inventory, 'inventory', { label: 'Inventory', type: 'Inventory' });

router.use(protect);
router.get('/', controller.list);
router.post('/', controller.create);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
