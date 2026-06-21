import { body } from 'express-validator';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { getPagination } from '../utils/apiFeatures.js';
import { sanitizeText } from '../utils/sanitize.js';

export const updateUserRules = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }),
  body('username').optional().trim().isLength({ min: 3, max: 40 }).matches(/^[a-zA-Z0-9_]+$/),
  body('email').optional().isEmail().normalizeEmail(),
  body('role').optional().isIn(['admin', 'author', 'user']),
  body('profileImage').optional({ values: 'falsy' }).isURL(),
  body('bio').optional({ values: 'falsy' }).isLength({ max: 500 })
];

export const getUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [users, total] = await Promise.all([
    User.find().select('-password').sort('-createdAt').skip(skip).limit(limit),
    User.countDocuments()
  ]);

  res.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const [posts, comments] = await Promise.all([
    Post.find({ author: user._id }).sort('-createdAt').populate('category', 'name'),
    Comment.find({ user: user._id }).sort('-createdAt').populate('post', 'title slug')
  ]);

  res.json({ user, posts, comments });
});

export const getAuthorProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username }).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('Author not found');
  }

  const posts = await Post.find({
    author: user._id,
    status: 'published',
    publishedAt: { $lte: new Date() }
  }).sort('-publishedAt').populate('category', 'name');

  res.json({ user, posts });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const allowed = ['name', 'username', 'email', 'role', 'profileImage', 'bio'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      user[field] = ['email', 'role', 'profileImage'].includes(field) ? req.body[field] : sanitizeText(req.body[field]);
    }
  });

  await user.save();
  res.json(user);
});
