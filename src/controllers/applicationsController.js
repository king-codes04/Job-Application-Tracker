const applicationsModel = require('../models/applicationModel');
const jobListingModel = require('../models/jobListingModel');

const STATUS_OPTIONS = ['applied', 'interviewing', 'offer', 'rejected', 'archived'];

exports.listApplications = async (req, res) => {
  const userId = req.session.user.id;
  const applications = await applicationsModel.getByUser(userId);
  res.render('applications/list', { applications, statusOptions: STATUS_OPTIONS, user: req.session.user });
};

exports.showNewApplication = async (req, res) => {
  const listingId = req.query.listingId;
  let defaults = {};

  if (listingId) {
    const listing = await jobListingModel.getByIdWithEmployer(listingId);
    if (listing) {
      defaults = {
        company: listing.employer_name || listing.company || '',
        position: listing.title || '',
        link: listing.link || '',
        job_listing_id: listing.id
      };
    }
  }

  res.render('applications/new', {
    statusOptions: STATUS_OPTIONS,
    user: req.session.user,
    application: defaults,
    errors: []
  });
};

const filterApplicationFields = (data) => {
  const fields = ['company', 'position', 'status', 'location', 'applied_date', 'link', 'notes', 'job_listing_id'];
  return fields.reduce((out, key) => {
    if (Object.prototype.hasOwnProperty.call(data, key) && data[key] !== undefined) {
      out[key] = data[key];
    }
    return out;
  }, {});
};

exports.createApplication = async (req, res) => {
  const userId = req.session.user.id;
  const payload = filterApplicationFields(req.body);
  const errors = [];

  if (!payload.company) errors.push('Company is required.');
  if (!payload.status) payload.status = 'applied';
  if (!STATUS_OPTIONS.includes(payload.status)) errors.push('Status is invalid.');

  if (errors.length) {
    return res.status(400).render('applications/new', {
      statusOptions: STATUS_OPTIONS,
      user: req.session.user,
      application: payload,
      errors
    });
  }

  await applicationsModel.create(userId, payload);
  res.redirect('/applications');
};

exports.showEditApplication = async (req, res) => {
  const userId = req.session.user.id;
  const application = await applicationsModel.getById(req.params.id);
  if (!application || application.user_id !== userId) {
    return res.status(404).send('Application not found');
  }
  res.render('applications/edit', { application, statusOptions: STATUS_OPTIONS, user: req.session.user });
};

exports.updateApplication = async (req, res) => {
  const userId = req.session.user.id;
  const payload = filterApplicationFields(req.body);
  const errors = [];

  if (!payload.company) errors.push('Company is required.');
  if (!payload.status) payload.status = 'applied';
  if (!STATUS_OPTIONS.includes(payload.status)) errors.push('Status is invalid.');

  if (errors.length) {
    return res.status(400).render('applications/edit', {
      application: { id: req.params.id, ...payload },
      statusOptions: STATUS_OPTIONS,
      user: req.session.user,
      errors
    });
  }

  await applicationsModel.update(req.params.id, userId, payload);
  res.redirect('/applications');
};

exports.deleteApplication = async (req, res) => {
  const userId = req.session.user.id;
  await applicationsModel.remove(req.params.id, userId);
  res.redirect('/applications');
};
