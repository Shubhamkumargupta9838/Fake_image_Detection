const users = [];
const detections = [];

const nowIso = () => new Date().toISOString();
const makeId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

const publicUser = (user) => {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

module.exports = {
  users,
  detections,
  makeId,
  nowIso,
  publicUser,
};
