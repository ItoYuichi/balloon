# CLAUDE.md

## ブランチ運用

- 作業は `master` から作成した作業ブランチで行う。
- 作業ブランチを `master` に取り込むときは `git merge --no-ff` でマージコミットを作る（早送りマージにしない）。
- `master` への push は、そのたびに利用者の了承を得てから行う。`master` への push で GitHub Pages に公開される（`WebContent/` に変更がある場合）。
