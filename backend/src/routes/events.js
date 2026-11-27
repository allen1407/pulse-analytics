const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { createEvent, listEvents } = require('../controllers/eventsController');

const router = express.Router();

router.post('/', asyncHandler(createEvent));
router.get('/', asyncHandler(listEvents));

module.exports = router;
