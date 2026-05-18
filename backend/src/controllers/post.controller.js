const Post = require('../models/Post');

// ─── Get All Posts (with search, filter, pagination) ──────────────────────
exports.getPosts = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, category, tag, author } = req.query;
    const query = { status: 'published' };

    if (search) {
      query.$text = { $search: search };
    }
    if (category) query.category = { $regex: category, $options: 'i' };
    if (tag) query.tags = tag.toLowerCase();
    if (author) query.author = author;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Post.countDocuments(query);

    const posts = await Post.find(query)
      .populate('author', 'username profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Get Single Post by Slug ───────────────────────────────────────────────
exports.getPost = async (req, res, next) => {
  try {
    const post = await Post.findOneAndUpdate(
      { slug: req.params.slug, status: 'published' },
      { $inc: { views: 1 } },
      { new: true }
    )
      .populate('author', 'username profileImage bio')
      .populate({ path: 'comments', populate: { path: 'author', select: 'username profileImage' } });

    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    res.json({ success: true, data: post });
  } catch (error) {
    next(error);
  }
};

// ─── Create Post ───────────────────────────────────────────────────────────
exports.createPost = async (req, res, next) => {
  try {
    const { title, content, coverImage, category, tags, status } = req.body;
    const post = await Post.create({
      title,
      content,
      coverImage,
      category,
      tags: tags ? tags.map((t) => t.toLowerCase().trim()) : [],
      status,
      author: req.user._id,
    });

    await post.populate('author', 'username profileImage');
    res.status(201).json({ success: true, message: 'Post created successfully', data: post });
  } catch (error) {
    next(error);
  }
};

// ─── Update Post ───────────────────────────────────────────────────────────
exports.updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    // Only owner or admin can update
    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { title, content, coverImage, category, tags, status } = req.body;
    if (title) post.title = title;
    if (content) post.content = content;
    if (coverImage !== undefined) post.coverImage = coverImage;
    if (category) post.category = category;
    if (tags) post.tags = tags.map((t) => t.toLowerCase().trim());
    if (status) post.status = status;

    await post.save();
    await post.populate('author', 'username profileImage');
    res.json({ success: true, message: 'Post updated successfully', data: post });
  } catch (error) {
    next(error);
  }
};

// ─── Delete Post ───────────────────────────────────────────────────────────
exports.deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await post.deleteOne();
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ─── Toggle Like ───────────────────────────────────────────────────────────
exports.toggleLike = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found' });

    const userId = req.user._id.toString();
    const liked = post.likes.map((id) => id.toString()).includes(userId);

    if (liked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
    }
    await post.save();

    res.json({ success: true, liked: !liked, likesCount: post.likes.length });
  } catch (error) {
    next(error);
  }
};
