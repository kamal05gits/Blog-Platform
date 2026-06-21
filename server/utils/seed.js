import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import Category from '../models/Category.js';
import Comment from '../models/Comment.js';
import Post from '../models/Post.js';
import User from '../models/User.js';

dotenv.config();

const run = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany(),
    Category.deleteMany(),
    Post.deleteMany(),
    Comment.deleteMany()
  ]);

  const [admin, author, reader] = await User.create([
    {
      name: 'Admin User',
      username: 'admin',
      email: 'admin@example.com',
      password: 'AdminPass123',
      role: 'admin',
      bio: 'Platform administrator.'
    },
    {
      name: 'Avery Stone',
      username: 'avery',
      email: 'avery@example.com',
      password: 'AuthorPass123',
      role: 'author',
      bio: 'Writes about engineering culture and resilient systems.'
    },
    {
      name: 'Reader User',
      username: 'reader',
      email: 'reader@example.com',
      password: 'ReaderPass123',
      role: 'user'
    }
  ]);

  const [engineering, product] = await Category.create([
    { name: 'Engineering', description: 'Architecture, delivery, and technical practices.' },
    { name: 'Product', description: 'Customer thinking and product strategy.' }
  ]);

  const posts = await Post.create([
    {
      title: 'Designing a Blog Platform That Can Grow',
      content: `<p>Production blog systems need clear content ownership, moderated discussion, and fast discovery.</p><p><img src="https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80" alt="Team reviewing a dashboard" /></p><p>This starter post demonstrates published content, category filtering, tags, and view tracking.</p>`,
      excerpt: 'A practical walkthrough of the platform foundations.',
      featuredImage: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
      category: engineering._id,
      tags: ['architecture', 'nodejs', 'react'],
      author: author._id,
      status: 'published'
    },
    {
      title: 'How Product Teams Turn Feedback Into Better Releases',
      content: `<p>Good feedback loops help teams understand what customers value and what should change next.</p><p><img src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80" alt="Product planning session" /></p><p>When priorities are visible, execution becomes much more predictable.</p>`,
      excerpt: 'A look at how better feedback loops accelerate product decisions.',
      featuredImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=80',
      category: product._id,
      tags: ['product', 'feedback', 'strategy'],
      author: author._id,
      status: 'published'
    },
    {
      title: 'Draft: Editorial Calendar Notes',
      content: '<p>This draft is visible to its author and admins only.</p>',
      excerpt: 'A draft example for author workflows.',
      category: product._id,
      tags: ['planning'],
      author: author._id,
      status: 'draft'
    }
  ]);

  const [post] = posts;

  await Comment.create({
    post: post._id,
    user: reader._id,
    content: 'This is a useful baseline for a production blog.'
  });

  console.log('Seed complete');
  console.log('Admin: admin@example.com / AdminPass123');
  console.log('Author: avery@example.com / AuthorPass123');
  console.log('Reader: reader@example.com / ReaderPass123');
  process.exit(0);
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
