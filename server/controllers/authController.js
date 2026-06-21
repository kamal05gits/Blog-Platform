import { body } from 'express-validator';
import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateToken } from '../utils/generateToken.js';
import { sanitizeText } from '../utils/sanitize.js';

const userResponse = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  role: user.role,
  profileImage: user.profileImage,
  bio: user.bio,
  createdAt: user.createdAt
});

export const registerRules = [
  body('name').trim().isLength({ min: 2, max: 80 }),
  body('username').trim().isLength({ min: 3, max: 40 }).matches(/^[a-zA-Z0-9_]+$/),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').optional().isIn(['author', 'user'])
];

export const loginRules = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
];

export const updateProfileRules = [
  body('name').optional().trim().isLength({ min: 2, max: 80 }),
  body('username').optional().trim().isLength({ min: 3, max: 40 }).matches(/^[a-zA-Z0-9_]+$/),
  body('profileImage').optional({ values: 'falsy' }).isURL(),
  body('bio').optional({ values: 'falsy' }).isLength({ max: 500 })
];

export const changePasswordRules = [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 })
];

export const register = asyncHandler(async (req, res) => {
  const { name, username, email, password, role = 'user' } = req.body;
  const user = await User.create({
    name: sanitizeText(name),
    username: sanitizeText(username),
    email,
    password,
    role
  });
  res.status(201).json({ user: userResponse(user), token: generateToken(user._id) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({ user: userResponse(user), token: generateToken(user._id) });
});

export const getProfile = asyncHandler(async (req, res) => {
  const [posts, comments] = await Promise.all([
    Post.find({ author: req.user._id }).sort('-createdAt').populate('category', 'name'),
    Comment.find({ user: req.user._id }).sort('-createdAt').populate('post', 'title slug')
  ]);

  res.json({ user: userResponse(req.user), posts, comments });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ['name', 'username', 'profileImage', 'bio'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) {
      req.user[field] = ['profileImage'].includes(field) ? req.body[field] : sanitizeText(req.body[field]);
    }
  });

  const updated = await req.user.save();
  res.json({ user: userResponse(updated) });
});

export const changePassword = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const matches = await user.matchPassword(req.body.currentPassword);

  if (!matches) {
    res.status(400);
    throw new Error('Current password is incorrect');
  }

  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
});
