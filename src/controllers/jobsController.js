const jobListingModel = require('../models/jobListingModel');

exports.listOpenJobs = async (req, res) => {
  const listings = await jobListingModel.getOpenListings();
  res.render('jobs/list', { listings, user: req.session.user });
};

exports.showJobDetails = async (req, res) => {
  const listing = await jobListingModel.getByIdWithEmployer(req.params.id);
  if (!listing) {
    return res.status(404).send('Job listing not found');
  }

  const isCandidate = req.session.user.role === 'candidate';
  res.render('jobs/show', { listing, user: req.session.user, isCandidate });
};
