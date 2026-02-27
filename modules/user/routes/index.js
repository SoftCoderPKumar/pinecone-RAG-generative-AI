const express = require('express');
const router = express.Router();
const { userGet } = require('../controllers/profile.js');

router.get('/profile', userGet);

module.exports = router;