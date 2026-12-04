# Patches by rana2hin (`patches_by_rana2hin/`)

Upload any unified `.patch` file directly into this folder (`patches_by_rana2hin/`) on GitHub or via `git push`.

## How the Auto-Apply Workflow Works

1. When a commit adds one or more `*.patch` files to `patches_by_rana2hin/`, the GitHub Action `.github/workflows/auto-apply-patches.yml` runs automatically.
2. Each `.patch` file is applied in alphabetical order using `git apply --3way --whitespace=fix`.
3. Successfully applied patches are automatically moved into `patches_by_rana2hin/applied/`.
4. The workflow commits all resulting changes back to the branch with `[skip ci]` so it never triggers an infinite loop.

## Manual Trigger

You can also run the workflow manually anytime from **GitHub → Actions → Auto-Apply Patches (`patches_by_rana2hin`) → Run workflow**.
