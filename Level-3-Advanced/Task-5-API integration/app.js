const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

let tasks = [
  { id: 1, title: 'Build REST API routes', priority: 'High', completed: false },
  { id: 2, title: 'Connect front-end fetch CRUD', priority: 'Medium', completed: true }
];
let nextId = 3;

app.get('/', (req, res) => {
  res.render('index', { initialTasks: tasks });
});

// READ all
app.get('/api/tasks', (req, res) => {
  res.json({ ok: true, tasks });
});

// CREATE
app.post('/api/tasks', (req, res) => {
  const title = (req.body.title || '').trim();
  const priority = req.body.priority || 'Medium';

  if (!title) {
    return res.status(400).json({ ok: false, error: 'Task title is required.' });
  }

  const created = { id: nextId++, title, priority, completed: false };
  tasks.push(created);
  return res.status(201).json({ ok: true, task: created, tasks });
});

// UPDATE
app.put('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const existing = tasks.find((t) => t.id === id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Task not found.' });
  }

  if (typeof req.body.title === 'string' && req.body.title.trim()) {
    existing.title = req.body.title.trim();
  }
  if (typeof req.body.priority === 'string') {
    existing.priority = req.body.priority;
  }
  if (typeof req.body.completed === 'boolean') {
    existing.completed = req.body.completed;
  }

  return res.json({ ok: true, task: existing, tasks });
});

// DELETE
app.delete('/api/tasks/:id', (req, res) => {
  const id = Number(req.params.id);
  const beforeCount = tasks.length;
  tasks = tasks.filter((t) => t.id !== id);

  if (tasks.length === beforeCount) {
    return res.status(404).json({ ok: false, error: 'Task not found.' });
  }

  return res.json({ ok: true, deletedId: id, tasks });
});

app.listen(PORT, () => {
  console.log(`Task 5 server running at http://localhost:${PORT}`);
});