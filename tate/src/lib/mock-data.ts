
export const users = [
  { id: 1, email: 'user1@example.com', role: 'user', last_seen: '2 hours ago' },
  { id: 2, email: 'admin@example.com', role: 'admin', last_seen: '5 minutes ago' },
  { id: 3, email: 'user2@example.com', role: 'user', last_seen: '1 day ago' },
];

export const spins = [
  { id: 1, user_id: 1, timestamp: '2025-11-07 10:00:00' },
  { id: 2, user_id: 3, timestamp: '2025-11-07 11:30:00' },
];

export const wins = [
  { id: 1, user_id: 2, prize: 'Grand Prize', timestamp: '2025-11-07 10:05:00' },
  { id: 2, user_id: 1, prize: 'Small Prize', timestamp: '2025-11-07 12:00:00' },
];

export const devices = [
  { id: 1, user_id: 1, device: 'Chrome on Windows', ip_address: '192.168.1.100' },
  { id: 2, user_id: 2, device: 'Safari on Mac', ip_address: '10.0.0.5' },
  { id: 3, user_id: 3, device: 'Chrome on Android', ip_address: '172.16.0.10' },
];

export const logs = [
  { id: 1, user_id: 2, action: 'Logged in', timestamp: '2025-11-07 09:55:00' },
  { id: 2, user_id: 1, action: 'Logged in', timestamp: '2025-11-07 09:58:00' },
  { id: 3, user_id: 3, action: 'Logged in', timestamp: '2025-11-07 11:29:00' },
];
