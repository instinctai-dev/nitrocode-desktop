import { describe, expect, test } from "bun:test"
import { formatSkills, sourceOf } from "../../src/nitro/skills-report"
import { syncSkillsDir } from "../../src/nitro/sync"

const where = { config: "/c/opencode", cache: "/ca/opencode", home: "/h" }

describe("skills report", () => {
  test("names where a skill came from", () => {
    expect(sourceOf(`${syncSkillsDir(where.cache)}/a/SKILL.md`, where)).toBe("synced")
    expect(sourceOf("/c/opencode/skills/a/SKILL.md", where)).toBe("config")
    expect(sourceOf("/h/.claude/skills/a/SKILL.md", where)).toBe("compat")
    expect(sourceOf("/work/.opencode/skills/a/SKILL.md", where)).toBe("project")
    expect(sourceOf("skill://browser", where)).toBe("built-in")
  })

  test("lists skills sorted with the sync state, and says when it never ran", () => {
    const skills = [
      { name: "zed", path: "/c/opencode/skills/zed/SKILL.md" },
      { name: "alpha", path: `${syncSkillsDir(where.cache)}/alpha/SKILL.md` },
    ]
    const never = formatSkills(skills, where, undefined)
    expect(never.indexOf("alpha")).toBeLessThan(never.indexOf("zed"))
    expect(never).toContain("2 skills loaded")
    expect(never).toContain("never ran")
    const state = {
      repo: "o/r",
      branch: "main",
      sha: "abcdef1234",
      syncedAt: "t",
      skills: ["alpha"],
      skipped: ["mine"],
    }
    const out = formatSkills(skills, where, state)
    expect(out).toContain("o/r@main abcdef12, 1 skills")
    expect(out).toContain("Kept yours over the repo copy: mine")
  })
})
