const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const postController = require('../controllers/post.controller');
const { verifyToken } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  next();
};

// Public routes
router.get('/', postController.getPosts);
router.get('/:slug', postController.getPost);

// Protected routes
router.post('/', verifyToken, [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('content').notEmpty().withMessage('Content is required'),
  validate,
], postController.createPost);

router.put('/:id', verifyToken, postController.updatePost);
router.delete('/:id', verifyToken, postController.deletePost);
router.put('/:id/like', verifyToken, postController.toggleLike);

module.exports = router;
