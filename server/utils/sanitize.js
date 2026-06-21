import sanitizeHtml from 'sanitize-html';

const richTextOptions = {
  allowedTags: [
    'p', 'br', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote',
    'h2', 'h3', 'ul', 'ol', 'li', 'a', 'code', 'pre', 'img'
  ],
  allowedAttributes: {
    a: ['href', 'name', 'target', 'rel'],
    img: ['src', 'alt', 'title', 'loading']
  },
  allowedSchemes: ['http', 'https', 'mailto', 'data'],
  transformTags: {
    a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' })
  }
};

export const sanitizeText = (value) => {
  if (typeof value !== 'string') return value;
  return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} }).trim();
};

export const sanitizeRichText = (value) => {
  if (typeof value !== 'string') return value;
  return sanitizeHtml(value, richTextOptions).trim();
};

export const sanitizeStringArray = (values = []) => {
  return values.map((value) => sanitizeText(value)).filter(Boolean);
};
