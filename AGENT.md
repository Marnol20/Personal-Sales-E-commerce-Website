# Antigravity Development Performance Rules

## 1. Codebase Inspection
- Inspect only files relevant to the requested task.
- Do not scan the entire project unnecessarily.
- Avoid repeatedly reading unchanged files.
- Exclude generated folders such as node_modules, dist, build, and coverage unless required.

## 2. Implementation
- Make focused modifications.
- Preserve existing functionality and architecture.
- Reuse existing components, utilities, and API services.
- Avoid unnecessary refactoring.
- Do not rewrite entire files for minor changes.

## 3. Agent Efficiency
- Use minimal reasoning for straightforward tasks.
- Reserve deeper reasoning for complex problems.
- Avoid unnecessary planning and repeated analysis.
- Execute relevant tests only.
- Do not repeat successful commands unnecessarily.

## 4. Reporting
After implementation, report:
- Completed tasks.
- Modified files.
- Errors encountered.
- Tests performed.
- Remaining tasks.

## 5. Quality
Prioritize fast execution without sacrificing correctness, security, maintainability, or existing functionality.