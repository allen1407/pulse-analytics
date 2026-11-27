const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { getOverview, getPageAnalytics } = require('../controllers/analyticsController');

const router = express.Router();

router.get('/overview', asyncHandler(getOverview));
router.get('/pages', asyncHandler(getPageAnalytics));

module.exports = router;
