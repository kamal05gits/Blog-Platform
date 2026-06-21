export const getPagination = (query) => {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 50);
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const buildPostFilter = (query, viewer) => {
  const filter = {};

  if (query.category) filter.category = query.category;
  if (query.tag) filter.tags = query.tag;
  if (query.author) filter.author = query.author;
  if (query.status) filter.status = query.status;

  if (query.search) {
    filter.$text = { $search: query.search };
  }

  const canViewAll = viewer && ['admin', 'author'].includes(viewer.role);
  if (!canViewAll || query.public === 'true') {
    filter.status = 'published';
    filter.publishedAt = { $lte: new Date() };
  }

  return filter;
};
