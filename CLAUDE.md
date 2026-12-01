# CLAUDE.md

## ブランチ運用

- 作業は `master` から作成した作業ブランチで行う。
- `master` へは直接 push もマージもしない。作業ブランチを push し、`master` 向けのプルリクエストを作成する。
- プルリクエストの取り込みは、利用者が GitHub 上で「Create a merge commit」（`--no-ff` 相当）で行う。Claude はプルリクエストをマージしない。
- `master` に取り込まれると GitHub Pages に公開される（`WebContent/` に変更がある場合）。
