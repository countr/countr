import { matchRegex } from "./regex";

describe("regex", () => {
  describe("matchRegex", () => {
    it("should not time out with a valid regex", async () => {
      const testRegex = "^[a-zA-Z0-9]{1,32}$";
      await expect(matchRegex(testRegex, "abc123")).resolves.toBe(true);
      await expect(matchRegex(testRegex, "")).resolves.toBe(false);
    });

    it("should time out when ReDOS'd", async () => {
      const testRegex = "((a+)+)+$";
      await expect(matchRegex(testRegex, `${"a".repeat(10_000)}!`)).resolves.toBeNull();
    }, 10_000);
  });
});
