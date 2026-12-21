
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

router.post('/register', authController.register);
router.post('/login/owner', authController.loginOwner);
router.post('/login/member', authController.loginMember);
router.post('/link-member', authenticate, authController.linkMember);
router.get('/me', authenticate, authController.me);

module.exports = router;
