import { Router } from 'express';
import Message from '../models/Message.js';
import { createCrudController } from '../controllers/crudController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const controller = createCrudController(Message, 'messages', { label: 'Message', type: 'Message', withUser: true });

router.use(protect);
router.get('/', controller.list);
router.post('/', controller.create);
router.patch('/:id', controller.update);
router.delete('/:id', controller.remove);

export default router;
