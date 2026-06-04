import { asyncHandler } from '../utils/asyncHandler.js';
import { store } from '../utils/localStore.js';

export function createCrudController(Model, collection, options = {}) {
  return {
    list: asyncHandler(async (_req, res) => {
      const data = global.mongoConnected ? await Model.find().sort({ createdAt: -1 }) : store.all(collection);
      res.json({ data });
    }),
    create: asyncHandler(async (req, res) => {
      const input = options.withUser ? { ...req.body, createdBy: req.user?._id || req.user?.id } : req.body;
      const item = global.mongoConnected ? await Model.create(input) : store.create(collection, input);
      req.app.get('io').emit('notification', {
        title: `${options.label || collection} updated`,
        message: `${options.label || collection} record created.`,
        type: options.type || 'Update',
      });
      res.status(201).json({ data: item });
    }),
    update: asyncHandler(async (req, res) => {
      const item = global.mongoConnected
        ? await Model.findByIdAndUpdate(req.params.id, req.body, { new: true })
        : store.update(collection, req.params.id, req.body);
      res.json({ data: item });
    }),
    remove: asyncHandler(async (req, res) => {
      if (global.mongoConnected) await Model.findByIdAndDelete(req.params.id);
      else store.remove(collection, req.params.id);
      res.json({ message: 'Deleted' });
    }),
  };
}
