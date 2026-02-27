'use strict';
const express = require('express');
const router = express.Router();
const modules = require('../modules');

router.use('/', modules);


module.exports = router;