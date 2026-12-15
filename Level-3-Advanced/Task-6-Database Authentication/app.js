const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify({ users: [], notes: [] }, null, 2));
}

function readDb() {
  return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}

function writeDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: process.env.SESSION_SECRET || 'cognifyz-task6-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24 }
  })
);

function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.redirect('/?error=' + encodeURIComponent('Please log in first.'));
  }
  next();
}

app.get('/', (req, res) => {
  const db = readDb();
  const currentUser = req.session.userId
    ? db.users.find((u) => u.id === req.session.userId) || null
    : null;
  const userNotes = currentUser
    ? db.notes.filter((n) => n.userId === currentUser.id)
    : [];

  res.render('index', {
    user: currentUser,
    notes: userNotes,
    message: req.query.message || null,
    error: req.query.error || null
  });
});

app.post('/register', async (req, res) => {
  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  if (!name || !email || password.length < 6) {
    return res.redirect(
      '/?error=' + encodeURIComponent('Name, valid email, and 6+ char password are required.')
    );
  }

  const db = readDb();
  if (db.users.some((u) => u.email === email)) {
    return res.redirect('/?error=' + encodeURIComponent('Email is already registered.'));
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now(),
    name,
    email,
    passwordHash
  };

  db.users.push(newUser);
  writeDb(db);

  req.session.userId = newUser.id;
  return res.redirect('/?message=' + encodeURIComponent('Account created and logged in!'));
});

app.post('/login', async (req, res) => {
  const email = (req.body.email || '').trim().toLowerCase();
  const password = req.body.password || '';

  const db = readDb();
  const user = db.users.find((u) => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.redirect('/?error=' + encodeURIComponent('Invalid email or password.'));
  }

  req.session.userId = user.id;
  return res.redirect('/?message=' + encodeURIComponent(`Welcome back, ${user.name}!`));
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/?message=' + encodeURIComponent('Logged out successfully.'));
  });
});

app.post('/notes', requireAuth, (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) {
    return res.redirect('/?error=' + encodeURIComponent('Note text cannot be empty.'));
  }

  const db = readDb();
  db.notes.push({
    id: Date.now(),
    userId: req.session.userId,
    text,
    createdAt: new Date().toISOString()
  });
  writeDb(db);

  return res.redirect('/?message=' + encodeURIComponent('Saved to persistent store.'));
});

app.post('/notes/:id/delete', requireAuth, (req, res) => {
  const noteId = Number(req.params.id);
  const db = readDb();
  db.notes = db.notes.filter((n) => !(n.id === noteId && n.userId === req.session.userId));
  writeDb(db);

  return res.redirect('/?message=' + encodeURIComponent('Note deleted.'));
});

app.listen(PORT, () => {
  console.log(`Task 6 server running at http://localhost:${PORT}`);
});