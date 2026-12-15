const express = require('express');
const authenticateToken = require('../middleware/auth');
const { loadMission, getAttemptHistory, createAttempt } = require('../controllers/missionController');

const router = express.Router();

router.use(authenticateToken);
router.param('missionId', loadMission);
router.get('/:missionId/tentativas', getAttemptHistory);
router.post('/:missionId/tentativas', createAttempt);

module.exports = router;
