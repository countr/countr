import { execFileSync } from "child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { ModuleKind, ScriptTarget, transpileModule } from "typescript";

describe("legacy imports", () => {
  it("loads resolved paths and built-in modules using Node's dynamic loader", () => {
    const directory = mkdtempSync(join(tmpdir(), "countr import #%-"));

    const output = (() => {
      try {
        const source = readFileSync(join(__dirname, "import.ts"), "utf8");
        const compiled = transpileModule(source, {
          compilerOptions: { module: ModuleKind.NodeNext, target: ScriptTarget.ESNext },
          fileName: "import.cts",
        }).outputText;
        const utility = join(directory, "import.cjs");
        const commonjs = join(directory, "command #%.cjs");
        const esm = join(directory, "command #%.mjs");
        writeFileSync(utility, compiled);
        writeFileSync(commonjs, "module.exports = { default: { name: 'commonjs' } };");
        writeFileSync(esm, "export default { name: 'esm' };");

        return execFileSync(process.execPath, ["-e", `
        const assert = require("node:assert/strict");
        const { legacyImport, legacyImportDefault } = require(process.argv[1]);
        (async () => {
          assert.deepEqual(await legacyImportDefault(process.argv[2]), { name: "commonjs" });
          assert.deepEqual(await legacyImportDefault(process.argv[3]), { name: "esm" });
          assert.equal(typeof (await legacyImport("node:path")).join, "function");
          assert.equal(typeof (await legacyImport("path")).join, "function");
          await assert.rejects(legacyImportDefault(process.argv[2] + ".missing"), { code: "MODULE_NOT_FOUND" });
        })().catch(error => { console.error(error); process.exitCode = 1; });
        `, utility, commonjs, esm], { encoding: "utf8", stdio: "pipe" });
      } finally {
        rmSync(directory, { recursive: true, force: true });
      }
    })();

    expect(output).toBe("");
  });
});
