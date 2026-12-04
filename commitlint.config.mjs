/**
 * Conventional Commits, checked on every local commit (.husky/commit-msg) and on
 * every PR's commits and title in CI. release-please reads the same history to
 * pick the next version, so a malformed message would be skipped in the changelog.
 *
 * @type {import('@commitlint/types').UserConfig}
 */
const config = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Subjects often start with a component name: "feat: SectionRenderer and ...".
    "subject-case": [0],
  },
  // Dependabot bodies carry long release-note lines we don't control.
  ignores: [(message) => message.includes("Signed-off-by: dependabot[bot]")],
};

export default config;
