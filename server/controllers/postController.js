import { body } from 'express-validator';
import Category from '../models/Category.js';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import { canModifyPost } from '../middleware/ownershipMiddleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { buildPostFilter, getPagination } from '../utils/apiFeatures.js';
import { sanitizeRichText, sanitizeStringArray, sanitizeText } from '../utils/sanitize.js';

export const postRules = [
  body('title')
    .trim()
    .notEmpty()
    .isLength({ min: 3, max: 180 })
    .withMessage('Title must be between 3 and 180 characters'),
  body('content')
    .isString()
    .withMessage('Content is required')
    .custom((value) => {
      const plainText = value.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();
      return plainText.length >= 10;
    })
    .withMessage('Content must be at least 10 characters long'),
  body('excerpt').optional({ values: 'falsy' }).trim().isLength({ max: 300 }),
  body('featuredImage')
    .optional({ values: 'falsy' })
    .custom((value) => {
      if (typeof value !== 'string' || value.length > 2000) {
        return false;
      }

      return /^(https?:\/\/|\/|data:image\/|blob:)/i.test(value);
    })
    .withMessage('Featured image must be a valid URL or image path'),
  body('category').isMongoId(),
  body('tags').optional().isArray(),
  body('tags.*').optional().trim().isLength({ min: 1, max: 40 }),
  body('status').optional().isIn(['draft', 'published'])
];

const populatePost = (query) => query
  .populate('author', 'name username profileImage bio')
  .populate('category', 'name description');

export const getPosts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = buildPostFilter(req.query, req.user);
  const sort = req.query.sort === 'popular' ? '-views -publishedAt' : '-publishedAt -createdAt';

  const [posts, total] = await Promise.all([
    populatePost(Post.find(filter).sort(sort).skip(skip).limit(limit)),
    Post.countDocuments(filter)
  ]);

  res.json({
    posts,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit)
    }
  });
});

export const getPost = asyncHandler(async (req, res) => {
  const post = await populatePost(Post.findOne({
    $or: [{ slug: req.params.identifier }, { _id: req.params.identifier.match(/^[a-f\d]{24}$/i) ? req.params.identifier : null }]
  }));

  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  const canView = post.status === 'published'
    || (req.user && (req.user.role === 'admin' || post.author._id.toString() === req.user._id.toString()));

  if (!canView) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (post.status === 'published') {
    await Post.updateOne({ _id: post._id }, { $inc: { views: 1 } });
    post.views += 1;
  }

  res.json(post);
});

export const createPost = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.body.category);
  if (!category) {
    res.status(400);
    throw new Error('Category does not exist');
  }

  const post = await Post.create({
    title: sanitizeText(req.body.title),
    content: sanitizeRichText(req.body.content),
    excerpt: sanitizeText(req.body.excerpt || ''),
    featuredImage: req.body.featuredImage || '',
    category: req.body.category,
    status: req.body.status || 'draft',
    tags: sanitizeStringArray(req.body.tags || []),
    author: req.user._id
  });

  res.status(201).json(await populatePost(Post.findById(post._id)));
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (!canModifyPost(post, req.user)) {
    res.status(403);
    throw new Error('You can only modify your own posts');
  }

  if (req.body.category) {
    const category = await Category.findById(req.body.category);
    if (!category) {
      res.status(400);
      throw new Error('Category does not exist');
    }
  }

  if (req.body.title !== undefined) post.title = sanitizeText(req.body.title);
  if (req.body.content !== undefined) post.content = sanitizeRichText(req.body.content);
  if (req.body.excerpt !== undefined) post.excerpt = sanitizeText(req.body.excerpt);
  if (req.body.featuredImage !== undefined) post.featuredImage = req.body.featuredImage;
  if (req.body.category !== undefined) post.category = req.body.category;
  if (req.body.tags !== undefined) post.tags = sanitizeStringArray(req.body.tags);
  if (req.body.status !== undefined) post.status = req.body.status;

  await post.save();
  res.json(await populatePost(Post.findById(post._id)));
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404);
    throw new Error('Post not found');
  }

  if (!canModifyPost(post, req.user)) {
    res.status(403);
    throw new Error('You can only delete your own posts');
  }

  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    post.deleteOne()
  ]);

  res.json({ message: 'Post deleted successfully' });
});
