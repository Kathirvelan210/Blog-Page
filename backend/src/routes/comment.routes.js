const express = require('express');
const router = express.Router();
const commentController = require('../controllers/comment.controller');
const { verifyToken } = require('../middleware/auth');

router.get('/post/:postId', commentController.getComments);
router.post('/post/:postId', verifyToken, commentController.addComment);
router.delete('/:id', verifyToken, commentController.deleteComment);

module.exports = router;
