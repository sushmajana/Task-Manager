const jwt = require('jsonwebtoken');
const { readDB } = require('../config/db');

const protect = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ message: 'Not authorized, no token' });

  try {
    const token = auth.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'taskflow_secret_key');
    const db = readDB();
    const user = db.users.find(u => u._id === decoded.id);
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = { _id: user._id, name: user.name, email: user.email };
    next();
  } catch {
    res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

module.exports = { protect };