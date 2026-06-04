const jobListingModel = require('../models/jobListingModel');
const applicationsModel = require('../models/applicationModel');

const STATUS_OPTIONS = ['open', 'paused', 'closed'];
const APPLICATION_STATUS_OPTIONS = ['applied', 'interviewing', 'offer', 'rejected', 'archived'];

const filterListingFields = (data) => {
  const fields = ['title', 'description', 'location', 'status', 'posted_date', 'application_deadline', 'link'];
  return fields.reduce((out, key) => {
    if (Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined) {
      out[key] = data[key];
    }
    return out;
  }, {});
};

exports.listListings = async (req, res) => {
  const employerId = req.session.user.id;
  const listings = await jobListingModel.getByEmployer(employerId);
  res.render('listings/list', { listings, statusOptions: STATUS_OPTIONS, user: req.session.user });
};

exports.showNewListing = (req, res) => {
  res.render('listings/new', {
    statusOptions: STATUS_OPTIONS,
    user: req.session.user,
    listing: {},
    errors: []
  });
};

exports.createListing = async (req, res) => {
  const employerId = req.session.user.id;
  const payload = filterListingFields(req.body);
  const errors = [];

  if (!payload.title) errors.push('Job title is required.');
  if (!payload.status) payload.status = 'open';
  if (!STATUS_OPTIONS.includes(payload.status)) errors.push('Status is invalid.');

  if (errors.length) {
    return res.status(400).render('listings/new', {
      statusOptions: STATUS_OPTIONS,
      user: req.session.user,
      listing: payload,
      errors
    });
  }

  await jobListingModel.create(employerId, payload);
  res.redirect('/listings');
};

exports.showEditListing = async (req, res) => {
  const employerId = req.session.user.id;
  const listing = await jobListingModel.getById(req.params.id);
  if (!listing || listing.employer_id !== employerId) {
    return res.status(404).send('Listing not found');
  }
  res.render('listings/edit', {
    listing,
    statusOptions: STATUS_OPTIONS,
    user: req.session.user,
    errors: []
  });
};

exports.updateListing = async (req, res) => {
  const employerId = req.session.user.id;
  const payload = filterListingFields(req.body);
  const errors = [];

  if (!payload.title) errors.push('Job title is required.');
  if (!payload.status) payload.status = 'open';
  if (!STATUS_OPTIONS.includes(payload.status)) errors.push('Status is invalid.');

  if (errors.length) {
    return res.status(400).render('listings/edit', {
      listing: { id: req.params.id, ...payload },
      statusOptions: STATUS_OPTIONS,
      user: req.session.user,
      errors
    });
  }

  await jobListingModel.update(req.params.id, employerId, payload);
  res.redirect('/listings');
};

exports.listApplicants = async (req, res) => {
  const employerId = req.session.user.id;
  const listing = await jobListingModel.getById(req.params.id);
  if (!listing || listing.employer_id !== employerId) {
    return res.status(404).send('Listing not found');
  }

  const applications = await applicationsModel.getByListingForEmployer(req.params.id, employerId);
  res.render('listings/applicants', {
    listing,
    applications,
    applicationStatusOptions: APPLICATION_STATUS_OPTIONS,
    user: req.session.user
  });
};

exports.updateApplicantStatus = async (req, res) => {
  const employerId = req.session.user.id;
  const { id, applicationId } = req.params;
  const { status } = req.body;

  if (!APPLICATION_STATUS_OPTIONS.includes(status)) {
    return res.status(400).send('Status is invalid.');
  }

  const application = await applicationsModel.updateStatusForEmployer(applicationId, id, employerId, status);
  if (!application) {
    return res.status(404).send('Application not found');
  }

  res.redirect(`/listings/${id}/applicants`);
};

exports.deleteListing = async (req, res) => {
  const employerId = req.session.user.id;
  await jobListingModel.remove(req.params.id, employerId);
  res.redirect('/listings');
};
