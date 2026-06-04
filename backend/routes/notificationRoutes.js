import { Router } from 'express';
import Notification from '../models/Notification.js';
import { createCrudController } from '../controllers/crudController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Notification, 'notifications', { label: 'Notification', type: 'Notification' });

router.use(protect);
router.get('/', controller.list);
router.post('/', controller.create);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
