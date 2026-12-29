// Brings back commits that no branch can reach, without calling git.
// Usage: node rescue.mjs [repo]
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const repo = process.argv[2] ?? ".";
const git = path.join(repo, ".git");
const objects = path.join(git, "objects");

// An object is "type size\0" and then its content, packed with zlib.
function readObject(hash) {
  const file = path.join(objects, hash.slice(0, 2), hash.slice(2));
  const data = zlib.inflateSync(fs.readFileSync(file));
  const end = data.indexOf(0);
  const [type] = data.toString("utf8", 0, end).split(" ");
  return { type, content: data.subarray(end + 1) };
}

function readCommit(hash) {
  const text = readObject(hash).content.toString();
  const [header, message] = text.split("\n\n");
  const fields = header.split("\n").map((line) => line.split(" "));
  const all = (name) => fields.filter(([key]) => key === name).map((f) => f[1]);
  return { hash, message, tree: all("tree")[0], parents: all("parent") };
}

// A tree is a list of "mode name\0", each one followed by a raw 20-byte hash.
function readTree(hash) {
  let { content } = readObject(hash);
  const entries = [];
  while (content.length > 0) {
    const space = content.indexOf(" ");
    const end = content.indexOf(0);
    entries.push({
      isFolder: content.toString("utf8", 0, space) === "40000",
      name: content.toString("utf8", space + 1, end),
      hash: content.toString("hex", end + 1, end + 21),
    });
    content = content.subarray(end + 21);
  }
  return entries;
}

function restore(tree, folder) {
  fs.mkdirSync(folder, { recursive: true });
  for (const { isFolder, name, hash } of readTree(tree)) {
    const target = path.join(folder, name);
    if (isFolder) restore(hash, target);
    else fs.writeFileSync(target, readObject(hash).content);
  }
}

// HEAD says which file is the branch, and that file says which commit.
const head = fs.readFileSync(path.join(git, "HEAD"), "utf8");
const branch = path.join(git, head.replace("ref: ", "").trim());
const current = fs.readFileSync(branch, "utf8").trim();

const commits = fs
  .readdirSync(objects, { recursive: true })
  .map((file) => file.replace(path.sep, ""))
  .filter((hash) => hash.length === 40 && readObject(hash).type === "commit")
  .map(readCommit);

// The lost tip is the commit that nobody points at: no child and no branch.
const parents = new Set(commits.flatMap((commit) => commit.parents));
const tip = commits.find(({ hash }) => hash !== current && !parents.has(hash));
if (!tip) {
  console.log("No lost commits found. Nothing changed.");
  process.exit(1);
}

let commit = tip;
while (commit && commit.hash !== current) {
  console.log(`found  ${commit.hash.slice(0, 7)}  ${commit.message.trim()}`);
  commit = commits.find(({ hash }) => hash === commit.parents[0]);
}

restore(tip.tree, repo);
fs.writeFileSync(branch, `${tip.hash}\n`);
console.log(`main → ${tip.hash.slice(0, 7)}  (${tip.hash.length + 1} bytes)`);
