// Lance tous les tests : BASE_URL=https://… node tests/e2e/run.cjs [filtre]
const fs = require("node:fs");
const path = require("node:path");
const { run } = require("./harness.cjs");
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith(".test.cjs")).sort()) {
  console.log(`\n${f}`);
  require(path.join(__dirname, f));
}
run(process.argv[2] || "").then(ko => process.exit(ko ? 1 : 0));
