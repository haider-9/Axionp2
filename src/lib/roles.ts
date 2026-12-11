export function isFullAdmin(role?: string) {
  return role === 'admin' || role === 'dev admin';
}

export function isStaff(role?: string) {
  return isFullAdmin(role) || role === 'order admin';
}
