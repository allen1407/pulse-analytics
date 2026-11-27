const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { getHeatmap } = require('../controllers/heatmapController');

const router = express.Router();

router.get('/', asyncHandler(getHeatmap));

module.exports = router;
