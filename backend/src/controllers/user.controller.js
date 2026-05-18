const User = require('../models/User');
const Post = require('../models/Post');

// ─── Get Public Profile ────────────────────────────────────────────────────
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findOne({ username: req.params.username }).select('-password -refreshTokens');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const posts = await Post.find({ author: user._id, status: 'published' })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ success: true, data: { user, posts } });
  } catch (error) {
    next(error);
  }
};

// ─── Update Profile ────────────────────────────────────────────────────────
exports.updateProfile = async (req, res, next) => {
  try {
    const { username, bio, profileImage } = req.body;
    const user = req.user;

    if (username) user.username = username;
    if (bio !== undefined) user.bio = bio;
    if (profileImage !== undefined) user.profileImage = profileImage;

    await user.save();
    res.json({ success: true, message: 'Profile updated', user });
  } catch (error) {
    next(error);
  }
};

// ─── Toggle Bookmark ───────────────────────────────────────────────────────
exports.toggleBookmark = async (req, res, next) => {
  try {
    const user = req.user;
    const postId = req.params.postId;

    const saved = user.savedPosts.map((id) => id.toString()).includes(postId);
    if (saved) {
      user.savedPosts = user.savedPosts.filter((id) => id.toString() !== postId);
    } else {
      user.savedPosts.push(postId);
    }
    await user.save();

    res.json({ success: true, saved: !saved, savedCount: user.savedPosts.length });
  } catch (error) {
    next(error);
  }
};

// ─── Get Saved Posts ───────────────────────────────────────────────────────
exports.getSavedPosts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedPosts',
      populate: { path: 'author', select: 'username profileImage' },
    });
    res.json({ success: true, data: user.savedPosts });
  } catch (error) {
    next(error);
  }
};
