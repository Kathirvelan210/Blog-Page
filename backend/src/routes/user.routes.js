const express = require('express');
const router = express.Router();
const userController = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth');

router.get('/:username', userController.getProfile);
router.put('/profile', verifyToken, userController.updateProfile);
router.put('/save/:postId', verifyToken, userController.toggleBookmark);
router.get('/saved', verifyToken, userController.getSavedPosts);

module.exports = router;
