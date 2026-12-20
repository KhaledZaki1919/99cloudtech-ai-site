// OpenAPI 3.1 description of the blog API (served at /api/v1/openapi.json).
'use strict';
const lang = (l) => ({
  type: 'object',
  description: l === 'en' ? 'English version (required).' : 'Arabic version (optional). Published at /ar/<slug>/.',
  properties: {
    title: {type: 'string', maxLength: 200, description: 'Article title.'},
    desc: {type: 'string', maxLength: 320, description: 'Short summary used as the page meta description.'},
    alt: {type: 'string', maxLength: 200, description: 'Alt text of the cover image.'},
    html: {type: 'string', description: 'Article body as HTML. Allowed: p, h2, h3, h4, strong, em, ul, ol, li, blockquote, a[href], img[src,alt], table, thead, tbody, tr, th, td, code, pre, hr, br. Any other tag or attribute is removed.'},
    markdown: {type: 'string', description: 'Alternative to html: the body as Markdown. Send either html or markdown.'}
  },
  required: l === 'en' ? ['title'] : []
});

// Lets tools like ChatGPT/Claude actions or Postman understand the API. Update it if you add an API endpoint.
module.exports = req => {
  const proto = req.socket.encrypted || (process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https') ? 'https' : 'http';
  const base = `${proto}://${req.headers.host}`;
  return {
    openapi: '3.1.0',
    info: {title: '99CloudTech Blog API', version: '1.0.0',
      description: 'Blog posts of 99cloudtech.com. Posts created or changed here are drafts; they are published from the dashboard. Upload images with POST /media and use the returned path in the post.'},
    servers: [{url: base + '/api/v1'}],
    components: {
      securitySchemes: {bearer: {type: 'http', scheme: 'bearer', description: 'API key created in the dashboard (API keys page). Also accepted in the X-API-Key header.'}},
      schemas: {
        PostInput: {type: 'object', properties: {
          slug: {type: 'string', pattern: '^[a-z0-9]+(-[a-z0-9]+)*$', description: 'URL name in English, e.g. "what-is-colocation". Generated from the English title when omitted. Cannot be changed later.'},
          cover: {type: 'string', description: 'Cover image path returned by POST /media, e.g. "/img/blog/server-room-a1b2c3.jpg".'},
          en: lang('en'), ar: lang('ar')}, required: ['en']},
        PostSummary: {type: 'object', properties: {slug: {type: 'string'}, status: {type: 'string', enum: ['draft', 'published']}, title: {type: 'string'}, title_ar: {type: 'string'}, cover: {type: 'string'}, created: {type: 'string'}, updated: {type: 'string'}, published: {type: ['string', 'null']}, url: {type: ['string', 'null']}, url_ar: {type: ['string', 'null']}}},
        Error: {type: 'object', properties: {error: {type: 'string'}}}
      }
    },
    security: [{bearer: []}],
    paths: {
      '/posts': {
        get: {operationId: 'listPosts', summary: 'List all posts, drafts and published, newest change first.', responses: {200: {description: 'Posts', content: {'application/json': {schema: {type: 'object', properties: {posts: {type: 'array', items: {$ref: '#/components/schemas/PostSummary'}}}}}}}}},
        post: {operationId: 'createDraft', summary: 'Create a post as a draft.', requestBody: {required: true, content: {'application/json': {schema: {$ref: '#/components/schemas/PostInput'}}}},
          responses: {201: {description: 'Draft created', content: {'application/json': {schema: {$ref: '#/components/schemas/PostSummary'}}}}, 400: {description: 'Invalid input', content: {'application/json': {schema: {$ref: '#/components/schemas/Error'}}}}, 401: {description: 'Missing or invalid API key'}, 429: {description: 'More than 60 requests a minute'}}}
      },
      '/posts/{slug}': {
        parameters: [{name: 'slug', in: 'path', required: true, schema: {type: 'string'}}],
        get: {operationId: 'getPost', summary: 'Read one post with its full content.', responses: {200: {description: 'Post'}, 404: {description: 'Not found'}}},
        put: {operationId: 'updateDraft', summary: 'Change a draft. Send only the fields to change; slug cannot change. Published posts cannot be changed here.', requestBody: {required: true, content: {'application/json': {schema: {$ref: '#/components/schemas/PostInput'}}}},
          responses: {200: {description: 'Updated', content: {'application/json': {schema: {$ref: '#/components/schemas/PostSummary'}}}}, 400: {description: 'Invalid input'}, 404: {description: 'Not found'}, 409: {description: 'Post is already published'}}},
        patch: {operationId: 'patchDraft', summary: 'Same as PUT.', requestBody: {required: true, content: {'application/json': {schema: {$ref: '#/components/schemas/PostInput'}}}},
          responses: {200: {description: 'Updated', content: {'application/json': {schema: {$ref: '#/components/schemas/PostSummary'}}}}, 400: {description: 'Invalid input'}, 404: {description: 'Not found'}, 409: {description: 'Post is already published'}}}
      },
      '/media': {
        post: {operationId: 'uploadImage', summary: 'Upload an image (JPG, PNG, WEBP or GIF, max 8 MB) from a public https URL or as base64. Returns the path to use in "cover" or in <img src>.',
          requestBody: {required: true, content: {'application/json': {schema: {type: 'object', properties: {url: {type: 'string', description: 'Public https image URL'}, data_base64: {type: 'string', description: 'Image bytes as base64 (instead of url)'}, filename: {type: 'string'}}}}}},
          responses: {201: {description: 'Stored', content: {'application/json': {schema: {type: 'object', properties: {path: {type: 'string'}, file: {type: 'string'}}}}}}, 400: {description: 'Rejected'}}}
      }
    }
  };
};
