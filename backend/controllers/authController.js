import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { signToken } from '../utils/jwt.js';
import { store } from '../utils/localStore.js';
import { sanitizeUser } from '../utils/sanitizeUser.js';

function findLocalUser(identifier) {
  return store.findOne(
    'users',
    (user) =>
      user.email?.toLowerCase() === identifier?.toLowerCase() ||
      user.employeeId?.toLowerCase() === identifier?.toLowerCase(),
  );
}

async function findUser(identifier) {
  if (global.mongoConnected) {
    return User.findOne({
      $or: [{ email: identifier?.toLowerCase() }, { employeeId: identifier }],
    });
  }
  return findLocalUser(identifier);
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, employeeId, email, password, role, department = '', contact = '' } = req.body;
  if (!fullName || !employeeId || !email || !password || !role) {
    res.status(400);
    throw new Error('Full name, employee ID, email, password, and role are required');
  }
  if (role === 'Admin' && process.env.ALLOW_ADMIN_REGISTRATION !== 'true') {
    res.status(403);
    throw new Error('Admin registration is restricted. Use the predefined admin account.');
  }

  const existing = await findUser(email) || await findUser(employeeId);
  if (existing) {
    res.status(409);
    throw new Error('User with this email or employee ID already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const input = { fullName, employeeId, email, password: hashedPassword, role, department, contact };
  const user = global.mongoConnected ? await User.create(input) : store.create('users', input);
  const safeUser = sanitizeUser(user);

  res.status(201).json({ token: signToken(safeUser.id), user: safeUser });
});

export const login = asyncHandler(async (req, res) => {
  const { identifier, employeeId, email, password } = req.body;
  const loginId = identifier || employeeId || email;
  const user = await findUser(loginId);

  if (!user || !(await bcrypt.compare(password || '', user.password))) {
    res.status(401);
    throw new Error('Invalid login credentials');
  }

  const safeUser = sanitizeUser(user);
  req.app.get('io').emit('notification', {
    title: 'User logged in',
    message: `${safeUser.name} logged in.`,
    type: 'User',
  });
  res.json({ token: signToken(safeUser.id), user: safeUser });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['fullName', 'department', 'contact', 'profileImage'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const id = req.user._id || req.user.id;
  const user = global.mongoConnected
    ? await User.findByIdAndUpdate(id, updates, { new: true }).select('-password')
    : store.update('users', id, updates);

  res.json({ user: sanitizeUser(user) });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { identifier, email, employeeId } = req.body;
  const user = await findUser(identifier || email || employeeId);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const resetToken = crypto.randomBytes(24).toString('hex');
  const resetTokenExpires = new Date(Date.now() + 1000 * 60 * 20).toISOString();
  const id = user._id || user.id;
  if (global.mongoConnected) {
    await User.findByIdAndUpdate(id, { resetToken, resetTokenExpires });
  } else {
    store.update('users', id, { resetToken, resetTokenExpires });
  }

  res.json({
    message: 'Password reset token generated. Email delivery can be connected later.',
    resetToken,
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken, password } = req.body;
  const user = global.mongoConnected
    ? await User.findOne({ resetToken })
    : store.findOne('users', (item) => item.resetToken === resetToken);

  if (!user || new Date(user.resetTokenExpires).getTime() < Date.now()) {
    res.status(400);
    throw new Error('Invalid or expired reset token');
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const id = user._id || user.id;
  const updates = { password: hashedPassword, resetToken: '', resetTokenExpires: null };
  if (global.mongoConnected) await User.findByIdAndUpdate(id, updates);
  else store.update('users', id, updates);

  res.json({ message: 'Password reset successful' });
});
