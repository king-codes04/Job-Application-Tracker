const bcrypt = require('bcrypt');
const userModel = require('../models/userModel');

const SALT_ROUNDS = 12;

exports.showCandidateRegister = (req, res) => {
  res.render('auth/candidateRegister', { errors: [], formData: {} });
};

exports.showEmployerRegister = (req, res) => {
  res.render('auth/employerRegister', { errors: [], formData: {} });
};

exports.showLogin = (req, res) => {
  res.render('auth/login', { errors: [], formData: {} });
};

exports.registerCandidate = async (req, res) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) errors.push('Email is required.');
  if (!password) errors.push('Password is required.');
  if (errors.length) {
    return res.status(400).render('auth/candidateRegister', { errors, formData: { email } });
  }

  const existingUser = await userModel.findByEmail(email);
  if (existingUser) {
    return res.status(409).render('auth/candidateRegister', {
      errors: ['An account with that email already exists.'],
      formData: { email }
    });
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.createUser(email, hashedPassword, 'candidate');
  req.session.user = { id: user.id, email: user.email, role: user.role };
  res.redirect('/dashboard');
};

exports.registerEmployer = async (req, res) => {
  const { email, password, companyName } = req.body;
  const errors = [];

  if (!email) errors.push('Email is required.');
  if (!password) errors.push('Password is required.');
  if (!companyName) errors.push('Company name is required.');
  if (errors.length) {
    return res.status(400).render('auth/employerRegister', { errors, formData: { email, companyName } });
  }

  const existingUser = await userModel.findByEmail(email);
  if (existingUser) {
    return res.status(409).render('auth/employerRegister', {
      errors: ['An account with that email already exists.'],
      formData: { email, companyName }
    });
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await userModel.createUser(email, hashedPassword, 'employer', companyName);
  req.session.user = { id: user.id, email: user.email, role: user.role, companyName: user.company_name };
  res.redirect('/dashboard');
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) errors.push('Email is required.');
  if (!password) errors.push('Password is required.');
  if (errors.length) {
    return res.status(400).render('auth/login', { errors, formData: { email } });
  }

  const user = await userModel.findByEmail(email);
  if (!user) {
    return res.status(401).render('auth/login', { errors: ['Invalid email or password.'], formData: { email } });
  }

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) {
    return res.status(401).render('auth/login', { errors: ['Invalid email or password.'], formData: { email } });
  }

  req.session.user = { id: user.id, email: user.email, role: user.role, companyName: user.company_name };
  res.redirect('/dashboard');
};

exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send('Logout failed.');
    }
    res.redirect('/');
  });
};
