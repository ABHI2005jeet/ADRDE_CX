import PortalState from '../models/PortalState.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { store } from '../utils/localStore.js';

export const getPortalState = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const record = global.mongoConnected
    ? await PortalState.findOne({ userId })
    : store.findOne('portalStates', (item) => String(item.userId) === String(userId));

  res.json({ state: record?.state || {} });
});

export const savePortalState = asyncHandler(async (req, res) => {
  const userId = req.user._id || req.user.id;
  const existing = global.mongoConnected
    ? await PortalState.findOne({ userId })
    : store.findOne('portalStates', (item) => String(item.userId) === String(userId));
  const nextState = { ...(existing?.state || {}), ...(req.body.state || req.body || {}) };

  const record = global.mongoConnected
    ? await PortalState.findOneAndUpdate({ userId }, { state: nextState }, { upsert: true, new: true })
    : store.upsertPortalState(userId, nextState);

  req.app.get('io').to(`user:${userId}`).emit('state-updated', record.state);
  res.json({ state: record.state });
});
