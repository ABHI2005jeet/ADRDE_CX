export function sanitizeUser(user) {
  if (!user) return null;
  const raw = user.toObject ? user.toObject() : user;
  const { password, resetToken, resetTokenExpires, ...safe } = raw;
  return {
    ...safe,
    id: raw._id || raw.id,
    name: raw.fullName || raw.name,
    employeeId: raw.employeeId,
    email: raw.email,
    department: raw.department || '',
    contact: raw.contact || '',
  };
}
