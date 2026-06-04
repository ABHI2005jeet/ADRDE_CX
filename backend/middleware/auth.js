import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { store } from '../utils/localStore.js';

export async function protect(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    res.status(401);
    return next(new Error('Authentication token missing'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-adrde-secret');
    const user = global.mongoConnected
      ? await User.findById(decoded.id).select('-password')
      : store.findById('users', decoded.id);

    if (!user) {
      res.status(401);
      return next(new Error('User not found'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    next(new Error('Invalid or expired token'));
  }
}

export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      res.status(403);
      return next(new Error('Insufficient permissions'));
    }
    next();
  };
}
