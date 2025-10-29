const Report = require('../models/Report');
const Song = require('../models/Song');

const reportController = {
  /**
   * REPORT
   */
  postReport: async (req, res) => {
    try {
      const { songId } = req.params;
      const { reason } = req.body;
      const reporterId = req.session.user.id;

      const song = await Song.findById(songId);
      if (!song) {
        req.flash('error_msg', 'Song not found.');
        return res.redirect('/songs');
      }

      const existingReport = await Report.findOne({ song: songId, reporter: reporterId });
      if (existingReport) {
        req.flash('info_msg', 'You have already reported this song.');
        return res.redirect(`/songs/${songId}`);
      }

      const newReport = new Report({
        song: songId,
        reporter: reporterId,
        reason: reason
      });

      await newReport.save();
      req.flash('success_msg', 'Thank you for your report. Our admin team will review it shortly.');
      res.redirect(`/songs/${songId}`);

    } catch (error) {
      console.error('Error creating report:', error);
      req.flash('error_msg', 'Could not submit report. Please try again.');
      res.redirect(req.get('referer') || '/songs');
    }
  }
};

module.exports = reportController;
