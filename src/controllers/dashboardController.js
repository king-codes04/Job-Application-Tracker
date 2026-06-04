const applicationsModel = require('../models/applicationModel');
const jobListingModel = require('../models/jobListingModel');

exports.showDashboard = async (req, res) => {
  const role = req.session.user.role;
  if (role === 'employer') {
    const counts = await jobListingModel.getSummaryByEmployer(req.session.user.id);
    return res.render('dashboard/employer', { user: req.session.user, counts });
  }

  const counts = await applicationsModel.getSummaryByUser(req.session.user.id);
  return res.render('dashboard/candidate', { user: req.session.user, counts });
};
