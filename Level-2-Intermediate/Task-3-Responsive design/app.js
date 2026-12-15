const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));

const features = [
  {
    title: 'Responsive Grid',
    badge: 'Bootstrap 5',
    desc: 'Adapts cleanly from mobile phones to tablets and wide desktop monitors.'
  },
  {
    title: 'Smooth Transitions',
    badge: 'CSS3',
    desc: 'Card elevations, hover states, and button feedback with hardware-friendly transitions.'
  },
  {
    title: 'Keyframe Motion',
    badge: 'Animations',
    desc: 'Subtle entrance motion and floating accents that bring the layout to life.'
  }
];

app.get('/', (req, res) => {
  res.render('index', { features, subscribedEmail: null });
});

app.post('/subscribe', (req, res) => {
  const email = (req.body.email || '').trim();
  res.render('index', { features, subscribedEmail: email || null });
});

app.listen(PORT, () => {
  console.log(`Task 3 server running at http://localhost:${PORT}`);
});