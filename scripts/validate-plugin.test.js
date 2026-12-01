const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { validatePlugin } = require("./validate-plugin");

function createPlugin(files) {
  const rootDirectory = fs.mkdtempSync(path.join(os.tmpdir(), "plugin-"));
  const allFiles = {
    ".claude-plugin/plugin.json": JSON.stringify({ name: "adil", version: "1.0.0" }),
    "skills/angular/SKILL.md": "---\nname: angular\ndescription: Use when writing Angular code.\n---\n\n# Angular\n",
    "agents/reviewer.md": "---\nname: reviewer\ndescription: Reviews a diff.\nmodel: sonnet\n---\n\n# Reviewer\n",
    ...files,
  };
  for (const [relativePath, content] of Object.entries(allFiles)) {
    if (content === null) continue;
    const absolutePath = path.join(rootDirectory, relativePath);
    fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
    fs.writeFileSync(absolutePath, content);
  }
  return rootDirectory;
}

test("valid plugin returns no problem", () => {
  const rootDirectory = createPlugin({});
  assert.deepStrictEqual(validatePlugin(rootDirectory), []);
});

test("skill name differs from folder", () => {
  const rootDirectory = createPlugin({
    "skills/angular/SKILL.md": "---\nname: react\ndescription: Use when writing code.\n---\n",
  });
  const problems = validatePlugin(rootDirectory);
  assert.strictEqual(problems.length, 1);
  assert.match(problems[0], /skills[\\/]angular[\\/]SKILL\.md/);
});

test("agent with unknown model", () => {
  const rootDirectory = createPlugin({
    "agents/reviewer.md": "---\nname: reviewer\ndescription: Reviews a diff.\nmodel: gpt4\n---\n",
  });
  const problems = validatePlugin(rootDirectory);
  assert.strictEqual(problems.length, 1);
  assert.match(problems[0], /gpt4/);
});

test("agent accepts fable, inherit and full model ids", () => {
  for (const model of ["fable", "inherit", "claude-opus-5-5"]) {
    const rootDirectory = createPlugin({
      "agents/reviewer.md": `---\nname: reviewer\ndescription: Reviews a diff.\nmodel: ${model}\n---\n`,
    });
    assert.deepStrictEqual(validatePlugin(rootDirectory), [], model);
  }
});

test("missing description", () => {
  const rootDirectory = createPlugin({
    "skills/angular/SKILL.md": "---\nname: angular\n---\n",
  });
  assert.strictEqual(validatePlugin(rootDirectory).length, 1);
});

test("invalid plugin version", () => {
  const rootDirectory = createPlugin({
    ".claude-plugin/plugin.json": JSON.stringify({ name: "adil", version: "1.0" }),
  });
  const problems = validatePlugin(rootDirectory);
  assert.strictEqual(problems.length, 1);
  assert.match(problems[0], /version/);
});

test("missing skills directory", () => {
  const rootDirectory = createPlugin({ "skills/angular/SKILL.md": null });
  const problems = validatePlugin(rootDirectory);
  assert.strictEqual(problems.length, 1);
  assert.match(problems[0], /skills.*dossier absent/);
});

test("missing agents directory", () => {
  const rootDirectory = createPlugin({ "agents/reviewer.md": null });
  const problems = validatePlugin(rootDirectory);
  assert.strictEqual(problems.length, 1);
  assert.match(problems[0], /agents.*dossier absent/);
});

test("skill without frontmatter", () => {
  const rootDirectory = createPlugin({ "skills/angular/SKILL.md": "# Angular\n" });
  const problems = validatePlugin(rootDirectory);
  assert.strictEqual(problems.length, 1);
  assert.match(problems[0], /en-tête absent/);
});

test("real repository is valid", () => {
  const repositoryRoot = path.join(__dirname, "..");
  assert.deepStrictEqual(validatePlugin(repositoryRoot), []);
});
