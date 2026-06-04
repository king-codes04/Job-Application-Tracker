exports.requireEmployer = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'employer') {
    return next();
  }
  return res.status(403).send('Employer access required');
};

exports.requireCandidate = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'candidate') {
    return next();
  }
  return res.status(403).send('Candidate access required');
};
