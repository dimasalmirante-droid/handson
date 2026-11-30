import { describe, expect, it } from "vitest";
import { displayName, initials } from "../initials";

describe("initials", () => {
  it("uses first name and surname", () => {
    expect(initials({ first: "amina", last: "Macuácua" }, "amina@example.com")).toBe("AM");
  });

  it("uses only the first name when there is no surname", () => {
    expect(initials({ first: "Amina", last: null }, "amina@example.com")).toBe("A");
  });

  it("falls back to the email when no name is known", () => {
    expect(initials(null, "student@example.com")).toBe("S");
    expect(initials({ first: "  ", last: "" }, "student@example.com")).toBe("S");
  });

  it("is never empty", () => {
    expect(initials(null, "")).toBe("?");
  });
});

describe("displayName", () => {
  it("joins the known parts", () => {
    expect(displayName({ first: "Amina", last: "Macuácua" })).toBe("Amina Macuácua");
    expect(displayName({ first: "Amina", last: null })).toBe("Amina");
  });

  it("is null when nothing is known", () => {
    expect(displayName(null)).toBeNull();
    expect(displayName({ first: " ", last: "" })).toBeNull();
  });
});
