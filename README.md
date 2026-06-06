# Similar Figures Maths Lab

A Form 3 Edexcel-style maths learning website for the lesson topic **Similar Figures**.

Students can read notes, play level-based quizzes, and submit answers. Attempts are saved to MySQL. A teacher can view student results from the Teacher View using `ADMIN_PIN`.

## Run Locally

```bash
npm install
npm run dev
```

The Vite app runs at `http://localhost:5173`. This is useful for checking the student interface, but it does not run the `/api/*` database routes.

For database-backed API testing, deploy to Vercel or run with Vercel CLI so `/api/*` routes are available:

```bash
npx vercel dev
```

## MySQL Setup

Create a MySQL database and run:

```sql
SOURCE schema.sql;
```

Then set these environment variables locally and in Vercel:

```text
MYSQL_HOST
MYSQL_PORT
MYSQL_DATABASE
MYSQL_USER
MYSQL_PASSWORD
ADMIN_PIN
```

## Deploy on Vercel

1. Push this project to GitHub.
2. Import it in Vercel as a Vite project.
3. Add the environment variables above.
4. Deploy.

Use an external MySQL provider because Vercel hosts the app and API routes, but does not provide a built-in MySQL database on the free tier.
