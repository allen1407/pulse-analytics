const express = require('express');
const asyncHandler = require('../utils/asyncHandler');
const { listPages } = require('../controllers/pagesController');

const router = express.Router();

router.get('/', asyncHandler(listPages));

module.exports = router;
