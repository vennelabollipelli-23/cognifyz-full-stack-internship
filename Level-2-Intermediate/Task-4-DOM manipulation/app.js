const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const registeredUsers = [];

app.get('/', (req, res) => {
  res.render('index', { users: registeredUsers });
});

app.post('/api/register', (req, res) => {
  const { username, email, password, confirmPassword, role } = req.body;
  const errors = [];

  if (!username || username.trim().length < 3) {
    errors.push('Username must be at least 3 characters.');
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.push('Please enter a valid email address.');
  }
  const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
  if (!password || !strongPasswordRegex.test(password)) {
    errors.push(
      'Password must be 8+ chars with uppercase, lowercase, number, and special character.'
    );
  }
  if (password !== confirmPassword) {
    errors.push('Passwords do not match.');
  }

  if (errors.length > 0) {
    return res.status(400).json({ ok: false, errors });
  }

  const newUser = {
    id: registeredUsers.length + 1,
    username: username.trim(),
    email: email.trim(),
    role: role || 'Full-Stack Intern'
  };
  registeredUsers.push(newUser);

  return res.status(201).json({ ok: true, user: newUser, users: registeredUsers });
});

app.listen(PORT, () => {
  console.log(`Task 4 server running at http://localhost:${PORT}`);
});