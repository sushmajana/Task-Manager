const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { readDB, writeDB } = require('../config/db');
const { protect } = require('../middleware/auth');

router.use(protect);

// GET /api/tasks
router.get('/', (req, res) => {
  try {
    const db = readDB();
    const tasks = db.tasks
      .filter(t => t.userId === req.user._id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/tasks
router.post('/', (req, res) => {
  try {
    const { title, description, priority, dueDate } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });

    const db = readDB();
    const task = {
      _id: uuidv4(),
      userId: req.user._id,
      title: title.trim(),
      description: (description || '').trim(),
      priority: priority || 'medium',
      completed: false,
      dueDate: dueDate || null,
      createdAt: new Date().toISOString()
    };

    db.tasks.push(task);
    writeDB(db);
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/tasks/:id
router.put('/:id', (req, res) => {
  try {
    const db = readDB();
    const idx = db.tasks.findIndex(t => t._id === req.params.id && t.userId === req.user._id);
    if (idx === -1) return res.status(404).json({ message: 'Task not found' });

    const { title, description, priority, completed, dueDate } = req.body;
    const task = db.tasks[idx];
    if (title !== undefined) task.title = title.trim();
    if (description !== undefined) task.description = description.trim();
    if (priority !== undefined) task.priority = priority;
    if (completed !== undefined) task.completed = completed;
    if (dueDate !== undefined) task.dueDate = dueDate;
    task.updatedAt = new Date().toISOString();

    db.tasks[idx] = task;
    writeDB(db);
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/tasks/:id
router.delete('/:id', (req, res) => {
  try {
    const db = readDB();
    const idx = db.tasks.findIndex(t => t._id === req.params.id && t.userId === req.user._id);
    if (idx === -1) return res.status(404).json({ message: 'Task not found' });

    db.tasks.splice(idx, 1);
    writeDB(db);
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;