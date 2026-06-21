export const canModifyPost = (post, user) => {
  return user.role === 'admin' || post.author.toString() === user._id.toString();
};

export const canModifyComment = (comment, user) => {
  return user.role === 'admin' || comment.user.toString() === user._id.toString();
};
