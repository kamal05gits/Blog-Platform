import { body } from 'express-validator';
import Category from '../models/Category.js';
import Post from '../models/Post.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sanitizeText } from '../utils/sanitize.js';

export const categoryRules = [
  body('name').trim().isLength({ min: 2, max: 80 }),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 300 })
];

export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name');
  res.json(categories);
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create({
    name: sanitizeText(req.body.name),
    description: sanitizeText(req.body.description || '')
  });
  res.status(201).json(category);
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, {
    name: sanitizeText(req.body.name),
    description: sanitizeText(req.body.description || '')
  }, {
    new: true,
    runValidators: true
  });

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  res.json(category);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Post.exists({ category: req.params.id });
  if (inUse) {
    res.status(400);
    throw new Error('Cannot delete a category that has posts');
  }

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  res.json({ message: 'Category deleted successfully' });
});
