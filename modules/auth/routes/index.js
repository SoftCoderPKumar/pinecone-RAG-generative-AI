'use strict';

const express = require('express');
const router = express.Router();

const { loginGet, loginPost } = require('../controllers/login.js');
const { singUpGet, signUpPost } = require('../controllers/signup.js');


router.get('/login', loginGet);
router.post('/login', loginPost);

router.get('/singup', singUpGet);
router.post('/singup', signUpPost);

module.exports = router;