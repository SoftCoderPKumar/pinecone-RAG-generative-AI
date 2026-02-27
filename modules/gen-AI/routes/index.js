const express = require('express');
const router = express.Router();
const { chatBotPost, embeddingVector } = require('../controllers/index');

router.post('/chatbot', chatBotPost);
router.post('/embedding-vector', embeddingVector);
module.exports = router;