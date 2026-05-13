const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// POST /api/auth/register - Register new user
router.post('/register', userController.register);

// POST /api/auth/login - Login user
router.post('/login', userController.login);

module.exports = router;