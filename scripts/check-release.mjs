// Fails when the places that carry the server's name and version disagree: package.json and
// package-lock.json (npm), server.json (the MCP Registry) and src/index.ts (what the server reports).
// With a tag name as the first argument (v0.1.0), the tag must match too.
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const server = JSON.parse(readFileSync("server.json", "utf8"));
const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
const source = readFileSync("src/index.ts", "utf8");
const reported = /new McpServer\(\{[^}]*version:\s*"([^"]+)"/.exec(source)?.[1];
const npm = server.packages.find((p) => p.registryType === "npm");
const tag = process.argv[2];

const problems = [];
if (pkg.mcpName !== server.name) problems.push(`mcpName ${pkg.mcpName} is not server.json name ${server.name}`);
if (npm?.identifier !== pkg.name) problems.push(`server.json npm identifier ${npm?.identifier} is not package name ${pkg.name}`);
if (server.version !== pkg.version) problems.push(`server.json version ${server.version} is not package version ${pkg.version}`);
if (npm?.version !== pkg.version) problems.push(`server.json npm version ${npm?.version} is not package version ${pkg.version}`);
if (lock.version !== pkg.version || lock.packages?.[""]?.version !== pkg.version) problems.push(`package-lock.json version is not package version ${pkg.version}; run npm install`);
if (reported !== pkg.version) problems.push(`src/index.ts reports ${reported}, package version is ${pkg.version}`);
if (server.description.length > 100) problems.push(`server.json description is ${server.description.length} characters; the Registry allows 100`);
if (tag && tag !== `v${pkg.version}`) problems.push(`tag ${tag} is not v${pkg.version}`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${pkg.name} ${pkg.version} (${server.name}): package.json, package-lock.json, server.json and src/index.ts agree`);
