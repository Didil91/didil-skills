const fs = require("fs");
const path = require("path");

const MODEL_ALIASES = ["haiku", "sonnet", "opus", "fable", "inherit"];
const VERSION_FORMAT = /^\d+\.\d+\.\d+$/;

function validatePlugin(rootDirectory) {
  return [
    ...validateSkills(rootDirectory),
    ...validateAgents(rootDirectory),
    ...validateVersion(rootDirectory),
  ];
}

function validateSkills(rootDirectory) {
  const skillsDirectory = path.join(rootDirectory, "skills");
  if (!fs.existsSync(skillsDirectory)) return ["skills/ : dossier absent"];
  const problems = [];
  for (const skillName of fs.readdirSync(skillsDirectory)) {
    const skillFile = path.join("skills", skillName, "SKILL.md");
    const absoluteSkillFile = path.join(rootDirectory, skillFile);
    if (!fs.existsSync(absoluteSkillFile)) {
      problems.push(`${skillFile} : fichier absent`);
      continue;
    }
    const frontmatter = readFrontmatter(absoluteSkillFile);
    problems.push(...validateNameAndDescription(skillFile, frontmatter, skillName));
  }
  return problems;
}

function validateAgents(rootDirectory) {
  const agentsDirectory = path.join(rootDirectory, "agents");
  if (!fs.existsSync(agentsDirectory)) return ["agents/ : dossier absent"];
  const problems = [];
  for (const fileName of fs.readdirSync(agentsDirectory).filter((name) => name.endsWith(".md"))) {
    const agentFile = path.join("agents", fileName);
    const frontmatter = readFrontmatter(path.join(rootDirectory, agentFile));
    const agentName = path.basename(fileName, ".md");
    problems.push(...validateNameAndDescription(agentFile, frontmatter, agentName));
    if (frontmatter?.model !== undefined && !isKnownModel(frontmatter.model)) {
      problems.push(`${agentFile} : modèle inconnu « ${frontmatter.model} »`);
    }
  }
  return problems;
}

function validateVersion(rootDirectory) {
  const manifestFile = path.join(".claude-plugin", "plugin.json");
  const manifest = JSON.parse(fs.readFileSync(path.join(rootDirectory, manifestFile), "utf8"));
  if (VERSION_FORMAT.test(manifest.version ?? "")) return [];
  return [`${manifestFile} : version « ${manifest.version} » au mauvais format (attendu x.y.z)`];
}

function validateNameAndDescription(file, frontmatter, expectedName) {
  if (frontmatter === null) return [`${file} : en-tête absent (bloc --- avec name et description)`];
  const problems = [];
  if (frontmatter.name !== expectedName) {
    problems.push(`${file} : name « ${frontmatter.name} » différent de « ${expectedName} »`);
  }
  if (!frontmatter.description) {
    problems.push(`${file} : description absente`);
  }
  return problems;
}

function isKnownModel(model) {
  return MODEL_ALIASES.includes(model) || model.startsWith("claude-");
}

function readFrontmatter(absoluteFile) {
  const content = fs.readFileSync(absoluteFile, "utf8").replace(/\r\n/g, "\n");
  const match = content.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const frontmatter = {};
  for (const line of match[1].split("\n")) {
    const separatorIndex = line.indexOf(":");
    if (separatorIndex <= 0 || /^\s/.test(line)) continue;
    frontmatter[line.slice(0, separatorIndex).trim()] = line.slice(separatorIndex + 1).trim();
  }
  return frontmatter;
}

module.exports = { validatePlugin };

if (require.main === module) {
  const repositoryRoot = path.join(__dirname, "..");
  const problems = validatePlugin(repositoryRoot);
  for (const problem of problems) console.log(problem);
  process.exitCode = problems.length === 0 ? 0 : 1;
}
