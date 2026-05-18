const Comment = require('../models/Comment');
const Post = require('../models/Post');

// ─── Get Comments for a Post ───────────────────────────────────────────────
exports.getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ post: req.params.postId, parentId: null })
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: comments });
  } catch (error) {
    next(error);
  }
};

// ─── Add Comment ───────────────────────────────────────────────────────────
exports.addComment = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const comment = await Comment.create({
      post: post._id,
      author: req.user._id,
      content: req.body.content,
      parentId: req.body.parentId || null,
    });

    post.comments.push(comment._id);
    await post.save();

    await comment.populate('author', 'username profileImage');
    res.status(201).json({ success: true, message: 'Comment added', data: comment });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Comment ────────────────────────────────────────────────────────
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    // Remove from post's comments array
    await Post.findByIdAndUpdate(comment.post, { $pull: { comments: comment._id } });
    await comment.deleteOne();

    res.json({ success: true, message: 'Comment deleted' });
  } catch (error) {
    next(error);
  }
};
