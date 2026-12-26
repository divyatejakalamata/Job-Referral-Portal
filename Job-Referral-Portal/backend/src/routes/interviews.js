const router = require('express').Router();
const db = require('../db');
const { authenticate, allowRoles } = require('../middleware/auth');

router.get('/mine', authenticate, async (req, res, next) => {
  try {
    let result;
    if (req.user.role === 'candidate') {
      result = await db.query(
        'SELECT i.id,i.scheduled_at,i.meeting_link,i.notes,j.title AS job_title FROM interview_schedules i JOIN applications a ON a.id=i.application_id JOIN jobs j ON j.id=a.job_id WHERE a.candidate_id=$1 ORDER BY i.scheduled_at',
        [req.user.id]
      );
    } else if (req.user.role === 'recruiter') {
      result = await db.query(
        'SELECT i.id,i.scheduled_at,i.meeting_link,i.notes,j.title AS job_title FROM interview_schedules i JOIN applications a ON a.id=i.application_id JOIN jobs j ON j.id=a.job_id WHERE j.recruiter_id=$1 ORDER BY i.scheduled_at',
        [req.user.id]
      );
    } else {
      return res.status(403).json({ message: 'Not allowed' });
    }
    res.json(result.rows);
  } catch (err) { next(err); }
});

router.post('/', authenticate, allowRoles('recruiter'), async (req, res, next) => {
  try {
    const { application_id, scheduled_at, meeting_link, notes } = req.body;
    if (!application_id || !scheduled_at) return res.status(400).json({ message: 'Application and interview date are required' });
    const owned = await db.query(
      'SELECT a.id FROM applications a JOIN jobs j ON j.id=a.job_id WHERE a.id=$1 AND j.recruiter_id=$2',
      [application_id,req.user.id]
    );
    if (!owned.rowCount) return res.status(404).json({ message: 'Application not found' });
    const result = await db.query(
      'INSERT INTO interview_schedules (application_id,scheduled_at,meeting_link,notes) VALUES ($1,$2,$3,$4) RETURNING *',
      [application_id,scheduled_at,meeting_link || null,notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

module.exports = router;
