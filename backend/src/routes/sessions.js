const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { listSessions, getSessionDetail } = require('../controllers/sessionsController');

const router = express.Router();

router.get('/', asyncHandler(listSessions));
router.get('/:sessionId', asyncHandler(getSessionDetail));

module.exports = router;
