# AINAN 釣り×街おこし

「釣り → 町おこし → 成長 → ボス」を軸にしたブラウザゲーム/PWAです。

## Release Candidate

- Version: `1.0.0-rc.3`（`package.json` に準拠。正式 `1.0.0` への昇格前）
- 基準画面: 390×844
- 自動QA: build / smoke / mobile E2E / visual screenshot guard / PWA readiness
- 最終リリース条件: `docs/qa/iphone-release-checklist.md` の物理iPhone QA完了、および [固定残タスク基準](docs/pipeline/REMAINING_BACKLOG_BASELINE_20261015.md) の各Done条件達成
- 横画面: QA専用試作段階。本番利用可能・全端末対応とみなさない
- 港の背景・人物分離: アート承認前の候補は本番に採用しない
- 実機QA管理: GitHub Issue #27


## 開発継続・素材再構築

- [現行仕様書](docs/PRODUCT_SPEC.md) / [現行技術設計書](docs/TECHNICAL_DESIGN.md) — 変更と同じPRで維持する全体の正本
- [文書更新ワークフロー](docs/DOCUMENTATION_WORKFLOW.md) — PRでの更新判断とCIによる記載漏れチェック
- [AI開発再開の固定入口](docs/AI-RESUME.md) — 新チャットはここから最新main / PR / CI / Issueを確認
- [素材全面再構築の親Issue #216](https://github.com/b-w-hiroki/ainan-pwa/issues/216) — 作業、優先順位、判断待ち、子Issueの進捗を集約
- 旧グラフィックとセーブは新素材の画質・動作承認まで維持。本番・横画面・実機の各ゲートは個別判定

## フェーズ1単体試作「潮目の手帖」v20

リポジトリを取得し、[試作フォルダ](prototypes/phase1/channel/) の `index.html` をブラウザで開きます。ビルドやサーバーは不要です。
港では「投げる」を長押し。双眼鏡で波紋を探し、右上の三本線で装備や手帖を開きます。「アタリ・ファイトの練習」でウキの見分け方と、引きに合わせて巻きを止める操作を試せます。魚を逃したときは同じ魚種で練習でき、回収後は前の着水点から次の狙いを決められます。ウキの赤い先が消え、竿がしなったら水面をタップ。必要に応じて「詳しい表示」をオンにします。釣り師の成長と装備で変わる衣装、4段階の港、着水のブレを試せます。

- 起動時は港と釣り師の2枚を先に読み込みます。遠景と足場を保持し、水面と竿先を別々に動かします。[軽量化の実測と遊べる版の保管手順](prototypes/phase1/channel/PERFORMANCE.md)
- [操作マニュアル](prototypes/phase1/channel/README.md) ・ [画面と挙動の仕様](prototypes/phase1/channel/SCREEN-DESIGN.md) ・ [検証記録](prototypes/phase1/channel/QA.md)
- 同じフォルダの `guide.html` で15画面とキャスト精度を比較できます。第2章で前アタリと本アタリの音を聞き比べ、第4章で灯台前からサバを狙う手順、第5章で練習と再投の流れを確認できます。試作の記録は公開版と独立しています。ガイドの画面はv14時点です。v20では港の海況から横風・沖潮を選び、観察レンズの水色の矢印で6秒後の流れを見越して狙えます。
- [遊びの広がりと実装順](prototypes/phase1/channel/EXPANSION-DESIGN.md) ・ [設計比較用の手帖](prototypes/phase1/channel/atlas/index.html) で本編の3釣り場・9魚種と新しい足場案を比較できます。v20の試遊では港の桟橋と灯台前から、アジ・サバ・マダイを狙えます。

## 起動

```bash
npm install
npm run dev
```

ブラウザで http://localhost:5173 を開く。

## ビルド・プレビュー

```bash
npm run build
npm run preview
```

## スライス

- **Slice1**: この土台（Vite + React + PWA 基盤）。常に `npm run dev` で起動可能。

## GitHub Pages で公開（サクッと動かす）

1. GitHub にリポジトリを作り、このプロジェクトを **push**（`main` または `master`）。
2. リポジトリの **Settings → Pages** で、**Build and deployment** の **Source** を **GitHub Actions** にする。
3. `main` / `master` へ push すると `.github/workflows/deploy-github-pages.yml` が走り、`dist` が公開される。
4. 数分後、**`https://<ユーザー名>.github.io/<リポジトリ名>/`** で開ける（リポジトリ名とパスが一致する）。

手元で GitHub Pages 用ビルドだけ試す場合（`<リポジトリ名>` は実際の名前に置き換え）:

```bash
VITE_BASE_PATH=/リポジトリ名/ npm run build
npm run preview
```

PowerShell なら:

```powershell
$env:VITE_BASE_PATH="/リポジトリ名"; npm run build; npm run preview
```
