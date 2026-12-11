# Easy Publishing & GitHub Setup Guide

## 1. Why I Couldn't Create Remote GitHub Repos Automatically
`gh` (GitHub CLI) is not installed on this machine and no `GITHUB_TOKEN` is saved in `.env.local`, so I prepared **both Git repositories locally with clean initial commits**:

1. **Main Portfolio Repo:** `C:\Users\ThinkBook\Desktop\Portfolio`
2. **Separate Content Repo (Blogs & Test Cases):** `C:\Users\ThinkBook\Desktop\portfolio-content`

---

## 2. One-Time Push to Your GitHub (`imranpathan0603`)

Create two empty public repositories on GitHub (`https://github.com/new`):
- `portfolio` (or `imran-retro-portfolio`)
- `portfolio-content`

Then run:

```powershell
# 1. Push the portfolio codebase
cd C:\Users\ThinkBook\Desktop\Portfolio
git remote add origin https://github.com/imranpathan0603/portfolio.git
git branch -M main
git push -u origin main

# 2. Push the separate blogs & test cases content repository
cd C:\Users\ThinkBook\Desktop\portfolio-content
git remote add origin https://github.com/imranpathan0603/portfolio-content.git
git branch -M main
git push -u origin main
```

Finally, in `C:\Users\ThinkBook\Desktop\Portfolio\.env.local`:
```env
GITHUB_USERNAME=imranpathan0603
GITHUB_CONTENT_REPO=imranpathan0603/portfolio-content
GITHUB_CONTENT_BRANCH=main
```

---

## 3. Easiest Ways to Push a New Blog or Test Case

### Option A — 1-Command Generator (Local)
```powershell
cd C:\Users\ThinkBook\Desktop\Portfolio
npm run new:article -- --type "Test Case" --title "Zoho Webhook Replay Guard" --tags "Node.js,Security,Testing"
```
Or interactive mode:
```powershell
npm run new:article
```
*(You can also pass `--dir "C:\Users\ThinkBook\Desktop\portfolio-content\test-cases"` to generate directly inside your content repo, then `git add . && git commit -m "Add test case" && git push`.)*

### Option B — Zero-Terminal (Right Inside GitHub Browser!)
1. Open `https://github.com/imranpathan0603/portfolio-content`
2. Open `blogs/` or `test-cases/` or `problem-solving/`
3. Click **Add file → Create new file**
4. Copy from `_templates/blog.md` or `_templates/test-case.md`, set `status: "published"`, and click **Commit changes**!

---

## 4. Customizing Your Profile Photo
Instagram (`https://www.instagram.com/its_immmu/`) blocks automated scraping, so your portfolio currently uses your GitHub profile photo saved locally at:
`C:\Users\ThinkBook\Desktop\Portfolio\public\images\imran-avatar.jpg`

To use a specific photo from your Instagram, simply save that image as `C:\Users\ThinkBook\Desktop\Portfolio\public\images\imran-avatar.jpg` (overwriting the file).
