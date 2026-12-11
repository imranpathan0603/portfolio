# Easy Publishing & GitHub CMS Guide

Both GitHub repositories are connected:
- **Portfolio App:** `https://github.com/imranpathan0603/portfolio`
- **Content CMS Repo:** `https://github.com/imranpathan0603/portfolio-content`

---

## 1. Fastest Way to Publish a New Blog or Test Case

### Option A — 1-Command CLI + Auto-Push (Recommended)
1. Generate a Markdown file directly inside `C:\Users\ThinkBook\Desktop\portfolio-content`:
   ```powershell
   cd C:\Users\ThinkBook\Desktop\Portfolio
   npm run new:article -- --type "Test Case" --title "Zoho Webhook Replay Guard" --tags "Node.js,Security,Testing"
   ```
   *(Or run `npm run new:article` with no flags for interactive prompts.)*

2. Edit the generated `.md` file, then commit, push to GitHub, and trigger portfolio sync in one command:
   ```powershell
   npm run publish:content -- "Add Zoho webhook test case"
   ```

### Option B — Directly in GitHub Browser (Zero Terminal)
1. Open `https://github.com/imranpathan0603/portfolio-content`
2. Open `blogs/`, `problem-solving/`, `test-cases/`, or `guides/`
3. Click **Add file → Create new file**
4. Copy from `_templates/blog.md` or `_templates/test-case.md`, set `status: "published"`, and commit to `main`.

> **Drafts Stay Hidden:** Any file with `status: "draft"` in frontmatter is excluded from `/articles` and returns HTTP `404` on `/articles/<slug>`.

---

## 2. Optional GitHub Token (Recommended for Production)
Unauthenticated GitHub API requests are limited to `60/hour` per IP. Add a read-only Personal Access Token in `.env.local` (or Vercel/Netlify environment variables) for `5,000/hour`:
```env
GITHUB_TOKEN=your_github_pat_here
GITHUB_CONTENT_REPO=imranpathan0603/portfolio-content
```

---

## 3. Customizing Your Profile Photo
Your profile photo lives at `public/images/imran-avatar.jpg`. Replace that file with any photo from your Instagram (`@its_immmu`) and push to update it.
