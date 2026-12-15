const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

// Temporary in-memory storage for validated submissions
const submissions = [];

app.get('/', (req, res) => {
  res.render('index', { errors: [], formData: {} });
});

app.post('/submit', (req, res) => {
  const { name, email, age } = req.body;
  const errors = [];

  // Server-side validation
  if (!name || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long.');
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailPattern.test(email)) {
    errors.push('Please enter a valid email address.');
  }
  const parsedAge = Number(age);
  if (!age || isNaN(parsedAge) || parsedAge < 18 || parsedAge > 100) {
    errors.push('Age must be a number between 18 and 100.');
  }

  if (errors.length > 0) {
    return res.status(400).render('index', {
      errors,
      formData: { name, email, age }
    });
  }

  const entry = { name: name.trim(), email: email.trim(), age: parsedAge };
  submissions.push(entry);

  res.render('success', { entry, totalSubmissions: submissions.length });
});

app.listen(PORT, () => {
  console.log(`Task 2 server running at http://localhost:${PORT}`);
});