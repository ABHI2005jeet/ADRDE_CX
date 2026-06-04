import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { store } from './localStore.js';

export async function seedAdminUser() {
  const email = process.env.ADMIN_EMAIL || 'abhijeet.kumar@adrde.local';
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  if (global.mongoConnected) {
    const exists = await User.findOne({ email });
    if (!exists) {
      await User.create({
        fullName: 'Abhijeet Kumar',
        employeeId: 'ADRDE-ADMIN-001',
        email,
        password: await bcrypt.hash(password, 10),
        role: 'Admin',
        department: 'Administration',
        contact: '',
      });
    }
    return;
  }

  const exists = store.findOne('users', (user) => user.email === email);
  if (!exists) {
    store.create('users', {
      fullName: 'Abhijeet Kumar',
      employeeId: 'ADRDE-ADMIN-001',
      email,
      password: await bcrypt.hash(password, 10),
      role: 'Admin',
      department: 'Administration',
      contact: '',
    });
  }
}
