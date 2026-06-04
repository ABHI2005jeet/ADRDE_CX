import Document from '../models/Document.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { store } from '../utils/localStore.js';

export const listDocuments = asyncHandler(async (_req, res) => {
  const data = global.mongoConnected ? await Document.find().sort({ createdAt: -1 }) : store.all('documents');
  res.json({ data });
});

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error('File is required');
  }

  const input = {
    fileName: req.file.filename,
    originalName: req.file.originalname,
    url: `/uploads/${req.file.filename}`,
    uploader: req.user?._id || req.user?.id,
    department: req.body.department || req.user?.department || '',
    meeting: req.body.meeting || undefined,
    documentType: req.body.documentType || req.file.mimetype,
    approvalStatus: 'Pending',
  };

  const document = global.mongoConnected ? await Document.create(input) : store.create('documents', input);
  req.app.get('io').emit('notification', {
    title: 'Document uploaded',
    message: `${input.originalName} uploaded by ${req.user?.fullName || req.user?.name || 'user'}.`,
    type: 'Document',
  });
  res.status(201).json({ data: document });
});
