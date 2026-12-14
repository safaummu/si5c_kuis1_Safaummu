
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '../data');
const filePath = path.join(dataDir, 'users.json');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

if (!fs.existsSync(filePath)) {
  fs.writeFileSync(filePath, '[]');
}

const readUsers = () => {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const saveUsers = (users) => {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
};

const findByEmail = (email) => {
  if (!email) return null;

  return readUsers().find(
    user => user.email === email.toLowerCase()
  ) || null;
};

const findById = (id) => {
  return readUsers().find(user => user.id === id) || null;
};

const create = (data) => {
  const users = readUsers();

  const user = {
    id: Date.now().toString(),
    nama: data.nama,
    email: data.email.toLowerCase(),
    passwordHash: bcrypt.hashSync(data.password, 10),
    alamat: data.alamat || {},
    role: 'user'
  };

  users.push(user);
  saveUsers(users);

  return publicUser(user);
};

const verifyPassword = (user, password) => {
  return bcrypt.compareSync(password, user.passwordHash);
};

const publicUser = (user) => {
  const { passwordHash, ...data } = user;
  return data;
};

const seedAdmin = () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return;

  if (findByEmail(email)) return;

  const users = readUsers();

  users.push({
    id: Date.now().toString(),
    nama: process.env.ADMIN_NAME || 'Administrator',
    email: email.toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    alamat: {},
    role: 'admin'
  });

  saveUsers(users);
};

module.exports = {
  findByEmail,
  findById,
  create,
  verifyPassword,
  publicUser,
  seedAdmin
};
