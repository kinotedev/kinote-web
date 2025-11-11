export const swaggerConfig = {
  openapi: '3.0.0',
  info: {
    title: 'Kinote API Documentation',
    version: '1.0.0',
    description: 'REST API for Kinote - To-Do, Calendar, Activity Streak & AI Career Coach',
    contact: {
      name: 'Kinote Team',
    },
  },
  servers: [
    {
      url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      description: 'API Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/api/auth/register': {
      post: {
        summary: 'Register a new user',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string', minLength: 8 },
                  name: { type: 'string' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          201: { description: 'User registered successfully' },
          400: { description: 'Invalid input' },
        },
      },
    },
    '/api/auth/login': {
      post: {
        summary: 'Login user',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', format: 'email' },
                  password: { type: 'string' },
                },
                required: ['email', 'password'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Login successful, returns accessToken' },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/api/todo/create': {
      post: {
        summary: 'Create a new todo',
        tags: ['Todo'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  deadline: { type: 'string', format: 'date-time' },
                  priority: { type: 'number', enum: [1, 2, 3, 4, 5] },
                  category: { type: 'string' },
                  difficulty: { type: 'string', enum: ['low', 'middle', 'high'] },
                },
                required: ['title'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Todo created' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/todo/list': {
      get: {
        summary: 'Get user todos with pagination and filters',
        tags: ['Todo'],
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'number', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'number', default: 10 } },
          { name: 'search', in: 'query', schema: { type: 'string' } },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'difficulty', in: 'query', schema: { type: 'string' } },
          { name: 'status', in: 'query', schema: { type: 'string' } },
          { name: 'sortBy', in: 'query', schema: { type: 'string', default: 'createdAt' } },
          { name: 'order', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
        ],
        responses: {
          200: { description: 'Todos list with pagination' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/streak/create': {
      post: {
        summary: 'Create a new streak/activity',
        tags: ['Streak'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  date: { type: 'string', format: 'date-time' },
                  minutes: { type: 'number', minimum: 1 },
                  proofUrl: { type: 'string' },
                },
                required: ['date', 'minutes'],
              },
            },
          },
        },
        responses: {
          201: { description: 'Streak created' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/ai/analyze': {
      post: {
        summary: 'Analyze streaks and generate career path recommendations',
        tags: ['AI'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  streakIds: { type: 'array', items: { type: 'number' } },
                  goal: { type: 'string', enum: ['career', 'contest', 'course'] },
                },
                required: ['streakIds', 'goal'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Analysis and recommendations generated' },
          401: { description: 'Unauthorized' },
          503: { description: 'OpenAI API error' },
        },
      },
    },
  },
}
