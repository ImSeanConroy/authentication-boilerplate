import { isValidUsername } from "../../src/lib/auth/username.js";

describe("isValidUsername", () => {
  it.each(["sean", "sean_c", "sean.conroy", "Sean2001", "2fast"])("accepts %s", (username) => {
    expect(isValidUsername(username)).toBe(true);
  });

  it.each([
    ["a leading underscore", "_sean"],
    ["a leading dot", ".sean"],
    ["a space", "sean c"],
    ["a hyphen", "sean-c"],
    ["an @ sign", "@sean"],
    ["a reserved name", "admin"],
    ["a reserved name in another case", "Support"],
  ])("rejects %s", (_label, username) => {
    expect(isValidUsername(username)).toBe(false);
  });
});
