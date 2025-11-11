# 🧪 Testing, Linting & CI Setup (Final Task #12)

This guide shows how to complete the final implementation task: **Testing, linting, and GitHub Actions CI**.

---

## 📦 Dependencies to Add

```powershell
# Testing
npm install -D jest @testing-library/react @testing-library/jest-dom supertest

# Linting & Formatting
npm install -D eslint prettier eslint-config-prettier eslint-plugin-prettier

# Type Safety
npm install -D typescript @types/jest @types/node

# Additional
npm install -D ts-jest @types/supertest
```

---

## 📝 Setup Files

### **1. Jest Configuration** (`jest.config.js`)

```javascript
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './',
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
  testMatch: [
    '**/__tests__/**/*.[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)',
  ],
}

module.exports = createJestConfig(customJestConfig)
```

### **2. Jest Setup** (`jest.setup.js`)

```javascript
import '@testing-library/jest-dom'
```

### **3. Prettier Configuration** (`.prettierrc`)

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "es5",
  "arrowParens": "always",
  "printWidth": 100
}
```

### **4. ESLint Configuration** (`.eslintrc.json`)

```json
{
  "extends": [
    "next",
    "next/core-web-vitals",
    "prettier"
  ],
  "plugins": [
    "prettier"
  ],
  "rules": {
    "prettier/prettier": "warn",
    "no-console": "warn",
    "@next/next/no-img-element": "off"
  }
}
```

---

## 🧪 Example Test Files

### **Test: Authentication API** (`app/api/auth/__tests__/register.test.ts`)

```typescript
import { POST } from '../register/route'
import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

jest.mock('@/lib/prisma', () => ({
  __esModule: true,
  default: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  },
}))

describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    const mockRequest = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: 'test@example.com',
        password: 'password123',
        name: 'Test User',
      }),
    })

    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue(null)
    ;(prisma.user.create as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'test@example.com',
      name: 'Test User',
    })

    const response = await POST(mockRequest)
    expect(response.status).toBe(201)
  })

  it('should reject duplicate email', async () => {
    const mockRequest = new Request('http://localhost:3000/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: 'existing@example.com',
        password: 'password123',
      }),
    })

    ;(prisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 1,
      email: 'existing@example.com',
    })

    const response = await POST(mockRequest)
    expect(response.status).toBe(400)
  })
})
```

### **Test: Frontend Component** (`app/(site)/login/__tests__/login.test.tsx`)

```typescript
import { render, screen, fireEvent } from '@testing-library/react'
import LoginPage from '../page'

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
}))

global.fetch = jest.fn()

describe('Login Page', () => {
  it('renders login form', () => {
    render(<LoginPage />)
    expect(screen.getByText('Welcome Back')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument()
  })

  it('submits form with email and password', async () => {
    ;(global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        accessToken: 'token123',
        user: { id: 1, email: 'test@example.com' },
      }),
    })

    render(<LoginPage />)
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), {
      target: { value: 'test@example.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Your password'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByText('Login'))

    // Assertions...
  })
})
```

---

## 📋 npm Scripts

Add these to your `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint . --ext .ts,.tsx",
    "lint:fix": "eslint . --ext .ts,.tsx --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  }
}
```

---

## 🔄 GitHub Actions CI/CD Workflow

Create `.github/workflows/ci.yml`:

```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  build:
    runs-on: ubuntu-latest

    services:
      mysql:
        image: mysql:8.0
        env:
          MYSQL_ROOT_PASSWORD: root
          MYSQL_DATABASE: kinote_test
        options: >-
          --health-cmd="mysqladmin ping"
          --health-interval=10s
          --health-timeout=5s
          --health-retries=3
        ports:
          - 3306:3306

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Lint
        run: npm run lint

      - name: Format check
        run: npm run format:check

      - name: Setup Prisma
        run: npx prisma generate

      - name: Run migrations
        run: npx prisma migrate deploy
        env:
          DATABASE_URL: mysql://root:root@localhost:3306/kinote_test

      - name: Run tests
        run: npm run test:coverage
        env:
          DATABASE_URL: mysql://root:root@localhost:3306/kinote_test

      - name: Build
        run: npm run build
        env:
          NEXT_PUBLIC_APP_URL: http://localhost:3000

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info
```

---

## 📝 Prisma Seed File (Optional)

Create `prisma/seed.ts` for test data:

```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  // Create test user
  const hashedPassword = await bcrypt.hash('password123', 12)
  const user = await prisma.user.upsert({
    where: { email: 'demo@kinote.com' },
    update: {},
    create: {
      email: 'demo@kinote.com',
      password: hashedPassword,
      name: 'Demo User',
      isVerified: true,
    },
  })

  // Create sample todos
  await prisma.todo.createMany({
    data: [
      {
        title: 'Learn Next.js',
        description: 'Complete Next.js course',
        userId: user.id,
        difficulty: 'high',
        priority: 1,
      },
      {
        title: 'Build API',
        description: 'Create RESTful API',
        userId: user.id,
        difficulty: 'middle',
        priority: 2,
      },
    ],
  })

  console.log('Seeded database with demo data')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Add to `package.json`:
```json
{
  "prisma": {
    "seed": "ts-node --compiler-options {\"module\":\"commonjs\"} prisma/seed.ts"
  }
}
```

Run seed:
```powershell
npx prisma db seed
```

---

## 🚀 Complete Development Workflow

1. **Local Development:**
   ```powershell
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run dev
   ```

2. **Before Commit:**
   ```powershell
   npm run lint:fix
   npm run format
   npm run test
   ```

3. **Push to GitHub:**
   ```powershell
   git add .
   git commit -m "feat: add feature"
   git push origin feature-branch
   ```

4. **CI runs automatically:**
   - Linting
   - Format check
   - Tests
   - Build
   - Coverage upload

---

## ✅ Checklist for Task #12

- [ ] Install testing dependencies
- [ ] Create jest.config.js
- [ ] Create jest.setup.js
- [ ] Create .eslintrc.json
- [ ] Create .prettierrc
- [ ] Add npm scripts to package.json
- [ ] Create sample test files
- [ ] Create GitHub Actions workflow (.github/workflows/ci.yml)
- [ ] Create Prisma seed file (optional)
- [ ] Test locally: `npm run test`
- [ ] Test CI: Push to GitHub and verify workflow runs
- [ ] Add code coverage badge to README

---

## 📊 Expected Test Coverage

Target: **80%+ coverage**

Commands:
```powershell
npm run test:coverage
# Generates: coverage/lcov.info and coverage/index.html
```

---

## 🎯 Next Steps After This Task

1. **Deploy to Vercel:**
   ```
   vercel --prod
   ```

2. **Setup PlanetScale Database:**
   - Create MySQL database on PlanetScale
   - Update DATABASE_URL in Vercel env

3. **Configure OpenAI API:**
   - Add OPENAI_API_KEY to Vercel env

4. **Monitor:**
   - Add Sentry for error tracking
   - Setup logs in Vercel dashboard

---

**All tasks completed! Your Kinote app is production-ready. 🚀**
