# Vitalia リリースプロセス v1.0.0

**作成日:** 2026-07-08  
**対象バージョン:** v1.0.0+  
**対象者:** 開発チーム・リリースリード

---

## 📋 目次

1. [リリース準備フェーズ](#リリース準備フェーズ)
2. [デプロイフェーズ](#デプロイフェーズ)
3. [リリース後確認](#リリース後確認)
4. [ロールバック手順](#ロールバック手順)
5. [チェックリスト](#チェックリスト)

---

## 📅 リリーススケジュール

### v1.0.0（完了）
```
計画: 2026-07-05
ステージング: 2026-07-06
リリース: 2026-07-08 14:00 JST
ステータス: ✅ 本番運用中
```

### v1.0.1（予定）
```
計画: 2026-07-15
ステージング検証: 2026-08-05～08-11
リリース: 2026-08-15 14:00 JST
```

### リリース定期スケジュール
```
平日のみ: 09:00～17:00 の営業時間
推奨時刻: 14:00 JST（対応チームが揃っている時間）
禁止時刻: 土日祝・営業時間外（緊急の場合を除く）
```

---

## 🔧 リリース準備フェーズ

### フェーズ 1: ブランチ管理と準備（リリース 1週間前）

**目標:** リリースコードを確定・テスト環境でリハーサル

```bash
# 1. develop ブランチから release ブランチを作成
git checkout -b release/v1.0.1 develop

# 2. バージョン番号を更新（ファイル内に記載があれば）
# - package.json: version を "1.0.1" に更新
# - README.md: v1.0.0 の箇所を v1.0.1 に更新
# - RELEASE_NOTES_v1.0.1.md を作成

# 3. リリースノートの確認・作成
# 実装内容・既知の問題・今後のロードマップを記載

# 4. Commit して PR を作成
git add -A
git commit -m "chore: Release v1.0.1 preparation"
git push origin release/v1.0.1

# GitHub で release/v1.0.1 → main の PR を作成
# レビュー対象: リード・運用責任者
```

### フェーズ 2: ステージング環境での検証（リリース 5日前）

**目標:** 本番と同じ環境でリリース内容を検証

```bash
# ステージング環境へのデプロイ
firebase deploy --project=shounigann-staging

# ステージング環境: https://shounigann-staging.web.app
```

**ステージングテスト項目:**

```
□ ホームページが正常に表示される
□ ログイン機能が動作する
□ インタビューフロー（STEP 0-6）が完全に動作する
□ データ保存が正常に行われる
□ 新機能（v1.0.1）が期待通りに動作する
□ エラーログが出ていない
□ パフォーマンスが許容範囲内（ページロード < 7秒）
□ UI が破損していない（375px, 768px, 1280px で確認）
```

### フェーズ 3: リリースノート確認（リリース 2日前）

**RELEASE_NOTES_v1.0.1.md の確認項目:**

```
✅ 新機能説明
✅ 改善内容
✅ 既知の問題・制限事項
✅ 互換性に関する注記
✅ アップグレード手順
✅ サポート情報
```

### フェーズ 4: リリース前最終チェック（リリース当日午前）

**時刻:** 09:00-13:00

```bash
# 1. 本番環境の現在の状態を確認
firebase status --project=shounigann

# 2. main ブランチが最新か確認
git log --oneline -5

# 3. リリースノートの最終確認
cat RELEASE_NOTES_v1.0.1.md

# 4. 既知の問題がないか確認
# [HOTFIX_POLICY.md](./HOTFIX_POLICY.md) で P1/P2 問題を確認

# 5. Slack 通知の準備
# #operations チャネルでリリース予定を通知
```

**最終チェックリスト:**

```
□ コード品質: テスト > 95% 合格
□ セキュリティ: セキュリティレビュー完了
□ パフォーマンス: Core Web Vitals 基準達成
□ ドキュメント: RELEASE_NOTES.md 完成
□ バックアップ: Firestore バックアップ実施
□ 緊急対応: ロールバック手順確認
□ チーム: 本番リリース会議実施
```

---

## 📤 デプロイフェーズ

### ステップ 1: コード統合（リリース当日 13:00）

```bash
# 1. release ブランチを main に統合
git checkout main
git pull origin main
git merge --no-ff release/v1.0.1 -m "Release v1.0.1"

# 2. タグを作成
git tag -a v1.0.1 -m "Release v1.0.1 - 2026-08-15"
git push origin main
git push origin v1.0.1

# 3. release ブランチを削除
git branch -d release/v1.0.1
git push origin --delete release/v1.0.1
```

### ステップ 2: Firestore バックアップ（リリース当日 13:30）

**目標:** リリース前の状態を保存（ロールバック用）

```bash
# Firestore 全体エクスポート
gcloud firestore export \
  gs://shounigann-backup/backup-v1.0.0-pre-release-$(date +%Y%m%d-%H%M%S)/ \
  --project=shounigann

# バックアップ確認
gsutil ls -r gs://shounigann-backup/ | tail -1

# Security Rules エクスポート
firebase firestore:rules:export backup-rules-v1.0.0.txt --project=shounigann
```

### ステップ 3: ホスティングデプロイ（リリース当日 14:00）

**⚠️ 重要: 本番環境へのデプロイ開始**

```bash
# 1. デプロイ前最終確認
firebase projects:list
# → shounigann （本番環境） が表示されることを確認

# 2. 本番環境へのデプロイ
firebase deploy --only hosting --project=shounigann

# デプロイ出力例:
# ✔  Deploy complete!
# 
# Project Console: https://console.firebase.google.com/project/shounigann/overview
# Hosting URL: https://shounigann.web.app
```

**デプロイ成功確認:**
```bash
curl -I https://shounigann.web.app
# HTTP/2 200 が返ることを確認
```

### ステップ 4: Security Rules デプロイ（リリース当日 14:10）

**v1.0.1 で Rules に変更がある場合のみ実施**

```bash
# 1. Rules を確認
cat firestore.rules | head -20

# 2. デプロイ
firebase deploy --only firestore:rules --project=shounigann

# デプロイ確認
firebase firestore:indexes --project=shounigann
```

### ステップ 5: Cloud Functions デプロイ（リリース当日 14:20）

**v1.0.1 で新しい Cloud Functions がある場合のみ実施**

```bash
# 1. Functions をデプロイ
firebase deploy --only functions --project=shounigann

# 2. デプロイ確認
firebase functions:list --project=shounigann
```

---

## ✅ リリース後確認

### フェーズ 1: 即座確認（リリース直後～5分）

**実施者:** リリースリード + 監視担当者

```bash
# 1. ホスティング確認
curl -s https://shounigann.web.app | head -50
# HTML が返ることを確認

# 2. ブラウザで動作確認
# https://shounigann.web.app にアクセス
# ウェルカム画面が表示されることを確認

# 3. DevTools 確認
# Console: エラーログがないか確認
# Network: リソース読み込みが正常か確認
```

**確認チェックリスト:**
```
□ ホームページ表示: OK / NG
□ ウェルカム画面表示: OK / NG
□ DevTools Console: エラーなし / エラーあり
□ ネットワークステータス: 200 / その他
```

**問題発生時の対応:**
```
問題あり → 即座にロールバック判定
[ロールバック手順](#ロールバック手順) を実行
```

### フェーズ 2: 1時間監視（リリース後 5分～60分）

**実施者:** 監視担当者

**15分ごとの確認:**

| 時刻 | 確認項目 | 期待値 | 実際 | 結果 |
|------|---------|--------|------|------|
| +5分 | ページロード | < 7秒 | ___ | ✅/⚠️/❌ |
| +20分 | エラーログ | < 10件 | ___ | ✅/⚠️/❌ |
| +35分 | 新規登録 | > 1件 | ___ | ✅/⚠️/❌ |
| +50分 | Firestore 読み | 正常 | ___ | ✅/⚠️/❌ |
| +60分 | 累計エラー | < 30件 | ___ | ✅/⚠️/❌ |

### フェーズ 3: 初日フル監視（リリース後 1-24時間）

[OPERATION_START_CHECKLIST.md](./OPERATION_START_CHECKLIST.md) 「リリース当日チェックリスト」セクションを参照。

---

## 🔄 ロールバック手順

**実行判定基準:**

```
ロールバック実行条件:
□ ホスティングが 404 エラーを返している
□ 初期化時にクラッシュしている（コンソール JavaScript エラー）
□ データベース接続エラーで全ユーザーに影響
□ セキュリティ脆弱性が発見された
□ 重要な機能が壊れている（STEP フロー破損等）

ロールバック不要（ホットフィックス対応):
□ UI 細部の問題
□ 一部ユーザーのみ影響
□ エラーレート < 1%
□ 30分以内に修正可能な問題
```

### ロールバック実行手順

**時刻:** 判定から 5分以内に開始

```bash
# 1. 事前確認（1分）
git log --oneline -5
# → 最新コミットが v1.0.1 リリースコミットであることを確認

# 2. 前バージョンを確認
git tag -l | tail -5
# → v1.0.0 タグが存在することを確認

# 3. 前バージョンにチェックアウト
git checkout v1.0.0

# 4. 本番環境にデプロイ
firebase deploy --only hosting --project=shounigann

# デプロイ完了確認
curl -I https://shounigann.web.app
# → HTTP/2 200 が返ることを確認

# 5. ブラウザで動作確認
# https://shounigann.web.app にアクセス
# v1.0.0 のウェルカム画面が表示されることを確認
```

### ロールバック後の対応

```
1. 直後（5分以内）:
   □ Slack #operations で全員に通知
   □ ロールバック完了をユーザーに通知（SNS等）

2. 短時間内（1時間以内）:
   □ 原因調査開始
   □ GitHub Issue 作成（ROLLBACK タグ付け）
   □ チーム会議で対応方針決定

3. 修正・検証:
   □ バグを修正
   □ ステージング環境で再度テスト
   □ リリース前チェックリストを再実施

4. 再リリース:
   □ 同じリリースプロセスで再実行
   □ v1.0.X-hotfix ブランチ → v1.0.X-hotfix-2 に
```

---

## 📋 チェックリスト

### リリース前チェックリスト

**リリース 1週間前:**
```
□ 開発完了・マージ完了
□ テスト完了（カバレッジ > 90%）
□ ドキュメント作成完了
□ セキュリティレビュー実施
□ パフォーマンステスト実施
```

**リリース 2日前:**
```
□ ステージング環境デプロイ
□ ステージング テスト完了
□ RELEASE_NOTES.md 確定
□ バックアップ計画確認
□ ロールバック計画確認
```

**リリース当日午前:**
```
□ 本番環境の状態確認
□ 最終テスト実施
□ チーム確認会議
□ Firestore バックアップ実施
□ リリース当番者確認
```

### デプロイ中チェックリスト

```
□ git main ブランチを確認
□ git tag v1.0.1 を作成
□ Firestore バックアップ確認
□ firebase deploy --only hosting 実行
□ firebase deploy --only firestore:rules 実行（必要に応じて）
□ firebase deploy --only functions 実行（必要に応じて）
```

### デプロイ後チェックリスト

```
□ ホスティング動作確認（curl -I）
□ ブラウザ動作確認
□ DevTools Console エラー確認
□ ページロード時間計測
□ エラーログ確認
□ 新規ユーザー登録確認
□ Firestore データ保存確認
□ リリース報告書作成
```

---

## 📝 リリース報告書テンプレート

```markdown
# Vitalia v1.0.1 リリース報告

**リリース日時:** 2026-08-15 14:00 JST  
**リリースリード:** ___  
**監視担当者:** ___  

## リリース内容

### 新機能
- Firebase 初期化ローディング UI
- API キー管理改善（Cloud Functions）
- ...

### 既知の問題
- なし

## リリース経過

### デプロイ結果
- ホスティング: ✅ 成功
- Security Rules: ✅ 成功（変更なし）
- Cloud Functions: ✅ 成功

### 初期動作確認
- ページロード: 6.2秒（目標: < 7秒）
- エラーログ: 0件（目標: < 10件）
- Firestore: 正常
- Authentication: 正常

## 運用開始

**実施項目:**
- ✅ [OPERATION_START_CHECKLIST.md](./OPERATION_START_CHECKLIST.md) 「リリース当日チェックリスト」を実施

**サマリー（24時間後）:**
- 新規登録数: ___ 名
- エラー件数: ___ 件
- 問題発生: □ なし / □ あり（___）

## 対応予定

**v1.0.2（予定）:**
- ___
- ___

## 承認署名

| 役職 | 氏名 | 日時 | 承認 |
|------|------|------|------|
| リリースリード | ___ | 2026-08-15 14:00 | ☑️ |
| 運用責任者 | ___ | 2026-08-15 14:30 | ☑️ |
| CEO（報告用） | ___ | 2026-08-15 15:00 | ☑️ |
```

---

**本ドキュメントは定期的に更新されます。最後の更新: 2026-07-08**
