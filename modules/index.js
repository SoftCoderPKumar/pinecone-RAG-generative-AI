'use strict';

const express = require('express');
const router = express.Router();

const authRouter = require('./auth/routes');
const userRouter = require('./user/routes');
const genAIRouter = require('./gen-AI/routes');

router.use('/auth', authRouter);
router.use('/user', userRouter);
router.use('/genai', genAIRouter);

module.exports = router;