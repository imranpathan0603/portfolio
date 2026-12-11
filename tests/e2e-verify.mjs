import assert from "node:assert/strict";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3099";

async function check(path, expectedStatus = 200) {
  const res = await fetch(`${BASE}${path}`);
  assert.equal(res.status, expectedStatus, `Expected ${expectedStatus} on ${path}, got ${res.status}`);
  return res;
}

async function run() {
  // 1. Health check & GitHub discovery verification
  const healthRes = await check("/api/health", 200);
  const health = await healthRes.json();
  console.log("Health:", health);
  assert.equal(health.status, "ok");
  assert.ok(health.projectsDiscovered > 0, "Should discover public GitHub repositories");
  assert.ok(health.articlesPublished >= 4, "Should publish starter Markdown articles");
  assert.ok(health.skillsDerived > 0, "Should derive skills from repositories");

  // 2. Homepage renders retro sections and Imran's data
  const homeRes = await check("/", 200);
  const homeHtml = await homeRes.text();
  assert.ok(homeHtml.includes("IMRAN"), "Homepage should render hero name");
  assert.ok(homeHtml.includes("Software Developer") || homeHtml.includes("SOFTWARE DEVELOPER"), "Homepage should clearly show Software Developer role");
  assert.ok(homeHtml.includes("its_immmu"), "Homepage should include Instagram handle");
  assert.ok(homeHtml.includes("imran-avatar.jpg"), "Homepage should render profile photo");
  assert.ok(homeHtml.includes("HELLO!"), "Homepage should render Hello banner");
  assert.ok(homeHtml.includes("HOW I ENGINEER SOLUTIONS"), "Homepage should render About section");
  assert.ok(homeHtml.includes("TECHNICAL SKILLS"), "Homepage should render Skills section");
  assert.ok(homeHtml.includes("FEATURED PROJECTS"), "Homepage should render Featured Projects");
  assert.ok(homeHtml.includes("COMPLEX PROBLEMS"), "Homepage should render Problem Solving section");

  // 3. Projects index & case study page
  const projectsRes = await check("/projects", 200);
  const projectsHtml = await projectsRes.text();
  assert.ok(projectsHtml.includes("ALL GITHUB PROJECTS"), "Projects page should render heading");

  const detailRes = await check("/projects/whatsapp-connector", 200);
  const detailHtml = await detailRes.text();
  assert.ok(detailHtml.includes("Whatsapp Connector") || detailHtml.includes("WhatsApp Connector"), "Project detail should render");
  assert.ok(detailHtml.includes("PROBLEM STATEMENT"), "Project detail should render problem statement panel");

  // 4. Articles index, detail page, and draft filtering
  const articlesRes = await check("/articles", 200);
  const articlesHtml = await articlesRes.text();
  assert.ok(!articlesHtml.includes("Internal Draft Notes"), "Draft articles must NEVER appear publicly");
  assert.ok(articlesHtml.includes("Preventing Over-Ordering in Zoho Books"), "Published problem-solving article should appear");

  const draftRes = await fetch(`${BASE}/articles/internal-draft-notes`);
  assert.equal(draftRes.status, 404, "Draft article detail route must return 404");

  const articleDetailRes = await check("/articles/zoho-books-sales-order-po-reconciliation", 200);
  const articleDetailHtml = await articleDetailRes.text();
  assert.ok(articleDetailHtml.includes("computeRemainingQuantity"), "Article detail should render code blocks");

  // 5. Skills page
  const skillsRes = await check("/skills", 200);
  const skillsHtml = await skillsRes.text();
  assert.ok(skillsHtml.includes("TECHNICAL SKILLS"), "Skills page should render");
  assert.ok(!skillsHtml.includes("95%"), "Skills page must not fabricate proficiency percentages");

  // 6. Sync endpoint
  const syncRes = await fetch(`${BASE}/api/github/sync`, { method: "POST" });
  assert.equal(syncRes.status, 200, "Manual sync endpoint should return 200");
  const syncBody = await syncRes.json();
  assert.equal(syncBody.ok, true);

  console.log("ALL E2E VERIFICATIONS PASSED!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
