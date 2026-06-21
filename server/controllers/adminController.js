import Category from '../models/Category.js';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalPosts, totalComments, totalCategories, mostViewedPosts, recentComments] = await Promise.all([
    User.countDocuments(),
    Post.countDocuments(),
    Comment.countDocuments(),
    Category.countDocuments(),
    Post.find().sort('-views').limit(5).select('title slug views status').populate('author', 'name username'),
    Comment.find().sort('-createdAt').limit(8).populate('user', 'name username').populate('post', 'title slug')
  ]);

  res.json({
    totals: { users: totalUsers, posts: totalPosts, comments: totalComments, categories: totalCategories },
    mostViewedPosts,
    recentComments
  });
});
