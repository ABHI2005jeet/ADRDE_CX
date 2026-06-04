export const portalRoles = [
  'Admin',
  'Para Head',
  'Scientist',
  'Technical Engineer / Officer',
  'Staff',
  'Intern',
  'Contractual Worker',
];

export const profileByRole = {
  Admin: {
    name: 'Abhijeet Kumar',
    employeeId: 'ADRDE-ADMIN-001',
    department: 'Administration',
    email: 'abhijeet.kumar@adrde.local',
    phone: '',
  },
  'Para Head': {
    name: 'Group Captain S. Mehra',
    employeeId: 'ADRDE-PH-014',
    department: 'Aerodynamic Systems',
    email: 'parahead@adrde.local',
    phone: '+91-562-240-0144',
  },
  Scientist: {
    name: 'Dr. Ananya Rao',
    employeeId: 'ADRDE-SCI-001',
    department: 'Systems Research',
    email: 'scientist@adrde.local',
    phone: '+91-562-240-0101',
  },
  'Technical Engineer / Officer': {
    name: 'Rohan Verma',
    employeeId: 'ADRDE-TE-246',
    department: 'Instrumentation',
    email: 'engineer@adrde.local',
    phone: '+91-562-240-0246',
  },
  Staff: {
    name: 'Kavita Sharma',
    employeeId: 'ADRDE-STF-088',
    department: 'Technical Coordination',
    email: 'staff@adrde.local',
    phone: '+91-562-240-0188',
  },
  Intern: {
    name: 'Nisha Kapoor',
    employeeId: 'ADRDE-INT-032',
    department: 'Documentation Cell',
    email: 'intern@adrde.local',
    phone: '+91-562-240-0132',
  },
  'Contractual Worker': {
    name: 'Amit Singh',
    employeeId: 'ADRDE-CW-071',
    department: 'Facility Support',
    email: 'contract@adrde.local',
    phone: '+91-562-240-0171',
  },
};

export function fakeLogin({ displayName, employeeId, username, role }) {
  const profile = profileByRole[role] || profileByRole.Scientist;
  return {
    ...profile,
    name: displayName?.trim() || username?.trim() || profile.name,
    employeeId: employeeId?.trim() || username?.trim() || profile.employeeId,
    role,
  };
}

export function buildRoleProfile(role, employeeId, displayName) {
  const profile = profileByRole[role] || profileByRole.Scientist;
  return {
    ...profile,
    name: displayName || profile.name,
    employeeId: employeeId || profile.employeeId,
    role,
  };
}
