const express = require('express');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const path = require('path');
const { csrfProtection } = require('./middleware/csrf');

const routes = require('./routes');
const authRoutes = require('./routes/auth');
const applicationsRoutes = require('./routes/applications');
const listingsRoutes = require('./routes/listings');
const dashboardRoutes = require('./routes/dashboard');
const jobsRoutes = require('./routes/jobs');

const app = express();
const sessionSecret = process.env.SESSION_SECRET;

if (!sessionSecret) {
  throw new Error('SESSION_SECRET must be set.');
}

app.use(helmet());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production'
  }
}));
app.use(csrfProtection);

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.get('/auth/login.html', (req, res) => res.redirect('/auth/login'));
app.get('/auth/candidate-register.html', (req, res) => res.redirect('/auth/register/candidate'));
app.get('/auth/employer-register.html', (req, res) => res.redirect('/auth/register/employer'));
app.get('/dashboard/candidate.html', (req, res) => res.redirect('/dashboard'));
app.get('/dashboard/employer.html', (req, res) => res.redirect('/dashboard'));

app.use(express.static(path.join(__dirname, 'public')));

app.use('/', routes);
app.use('/auth', authRoutes);
app.use('/applications', applicationsRoutes);
app.use('/listings', listingsRoutes);
app.use('/jobs', jobsRoutes);
app.use('/dashboard', dashboardRoutes);

app.use((req, res) => res.status(404).send('Not Found'));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Something went wrong.');
});

module.exports = app;
