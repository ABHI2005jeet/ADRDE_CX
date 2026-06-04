import { Router } from 'express';
import User from '../models/User.js';
import { protect, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { store } from '../utils/localStore.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

const router = Router();

router.use(protect);

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const users = global.mongoConnected ? await User.find().select('-password') : store.all('users').map(sanitizeUser);
    res.json({ data: users });
  }),
);

router.patch(
  '/:id',
  authorize('Admin', 'Para Head'),
  asyncHandler(async (req, res) => {
    const user = global.mongoConnected
      ? await User.findByIdAndUpdate(req.params.id, req.body, { new: true }).select('-password')
      : store.update('users', req.params.id, req.body);
    res.json({ data: sanitizeUser(user) });
  }),
);

export default router;
