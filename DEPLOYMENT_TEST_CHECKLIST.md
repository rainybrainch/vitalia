# Vitalia インタビューシステム デプロイ・テストチェックリスト

**デプロイ日時**: 2026-07-14 (UTC)  
**公開URL**: https://shounigann.web.app  
**Firebase プロジェクト**: shounigann  
**Hosting Site ID**: shounigann  

---

## ✅ デプロイ完了確認

- [x] Firebase CLI バージョン確認: 15.22.4
- [x] 正しいプロジェクトを選択: `firebase use shounigann`
- [x] Hosting site 確認: shounigann → https://shounigann.web.app
- [x] ファイルアップロード: 137 ファイル
- [x] HTTP 200 レスポンス確認
- [x] Security Headers 設定: ✓ X-Frame-Options: DENY, X-Content-Type-Options: nosniff, CSP
- [x] Cache-Control: /index.html は max-age=3600（動的コンテンツ）

---

## 📋 実装内容確認

### インタビューフロー（全25問）

#### STEP1: ラポール構築
- [x] step1_name（お名前）
- [x] step1_age（年齢・経過年数）

#### STEP2: 困り事・課題ヒアリング
- [x] step2_trouble_check（困り事あり/なし）
  - [x] YES → step2_trouble_detail
  - [x] NO → step3_anxiety_check（スキップ）
- [x] step2_trouble_detail（困り事詳細・文章）
- [x] step2_support_person（相談相手あり/なし）
  - [x] YES → step2_support_type
  - [x] NO → **step2_support_why_not**（新規実装）
- [x] **step2_support_why_not**（相談相手なし理由）→ step2_support_wish
- [x] step2_support_type（複数選択：励まし・アドバイス・一緒に・物質・フィードバック）
- [x] step2_support_wish（望むサポート複数選択）
- [x] step2_attempt（対応方法・文章）
- [x] step2_result（成功/失敗）
  - [x] 成功 → step2_success_reason
  - [x] 失敗 → step2_failure_reason
- [x] step2_success_reason（成功理由・文章）
- [x] step2_failure_reason（失敗理由・文章）
- [x] step2_improvement（改善案・文章）

#### STEP3: 不安・心配事確認
- [x] step3_anxiety_check（不安あり/なし）
  - [x] YES → step3_anxiety_detail
  - [x] NO → step4_health_behavior（スキップ）
- [x] step3_anxiety_detail（不安詳細・文章）
- [x] step3_anxiety_shared（相談済みあり/なし）

#### STEP4: 健康行動評価 + TTM段階判定
- [x] step4_health_behavior（健康管理方法・文章）
- [x] step4_exercise_status（運動のTTM段階 × 5）
  - 維持期 / 実行期 / 準備期 / 熟考期 / 前熟考期
- [x] step4_food_status（食事のTTM段階 × 5）
- [x] step4_sleep_status（睡眠のTTM段階 × 5）

#### STEP5: ターゲット行動選定
- [x] step5_target_behavior（運動/食事/睡眠から1つ選択）

#### STEP6: GROWコーチング
- [x] step6_grow_goal（Goal・目標・文章）
- [x] step6_grow_reality（Reality・現状・文章）
- [x] step6_grow_options（Options・方法・文章）
- [x] step6_grow_will（Will・実行計画・文章）最終問題

---

## 💾 データ保存機能

### localStorage（ページ再開用）
- [x] saveInterviewStateTLS() 関数実装
- [x] restoreInterviewState() 関数実装
- [x] キー: `vitalia_interview_state_{uid}`
- [x] 保存内容:
  - currentStep
  - currentQuestionId
  - answers（回答履歴）
  - ttmStages（TTM判定結果）
  - startTime（開始時刻）
- [x] 各回答後に自動保存
- [x] ページ再読み込み時に自動復元

### Firestore（永続保存）
- [x] users/{uid}/initialSurvey/latest コレクション
- [x] 保存フィールド:
  - [x] userName
  - [x] userAge
  - [x] userAgeDays
  - [x] troubleCheck（困り事あり/なし）
  - [x] troubleText（困り事詳細）
  - [x] hasSupportPerson（相談相手の有無）
  - [x] **whyNoSupport**（相談相手なし理由・新規）
  - [x] supportReceived（受けたサポート複数選択）
  - [x] supportWished（望むサポート複数選択）
  - [x] attemptedSolution（試した対応方法）
  - [x] solutionResult（成功/失敗）
  - [x] successReason（成功理由）
  - [x] failureReason（失敗理由）
  - [x] improvementIdea（改善案）
  - [x] hasAnxiety（不安あり/なし）
  - [x] anxietyText（不安詳細）
  - [x] anxietyShared（相談済み）
  - [x] healthManagement（健康管理方法）
  - [x] ttmStages（3段階の行動変容ステージ）
  - [x] targetBehavior（改善対象：運動/食事/睡眠）
  - [x] goal（目標）
  - [x] reality（現状）
  - [x] options（方法案）
  - [x] will（実行計画）
  - [x] timestamp（保存時刻）

---

## 🚀 Firebase 設定

### .firebaserc
```json
{
  "projects": {
    "default": "shounigann"
  }
}
```
✅ 正式なプロジェクトID: `shounigann`

### firebase.json
- [x] public: `.`（ルートディレクトリ）
- [x] rewrites: 全ルートを /index.html へリダイレクト（SPA対応）
- [x] headers: セキュリティヘッダー設定
  - X-Content-Type-Options: nosniff
  - X-Frame-Options: DENY
  - X-XSS-Protection: 1; mode=block
- [x] キャッシュ設定:
  - /index.html: max-age=3600（1時間）
  - *.js/css/images: max-age=31536000（1年）

### Firestore Rules
- [x] firestore.rules 設定済み

---

## 📱 UI・UX 確認項目

### インタビュー開始画面
- [ ] ルナのキャラクター画像が表示される
- [ ] ウェルカムメッセージが読みやすい
- [ ] 「アンケートを開始」ボタンが大きく押しやすい
- [ ] テキストが夜間モードに対応している
- [ ] 背景色が医療アンケート感をなくしている

### 質問表示画面
- [ ] 一度に1問だけ表示される
- [ ] ルナのアバターと質問テキストが対話風
- [ ] STEP単位のプログレスバー表示
- [ ] 回答後に短い受け止め・相槌がある
- [ ] 選択肢がボタンで視覚的に分かる
- [ ] 複数選択時に「確定」ボタンが分離している
- [ ] 未入力時に次へ進まない
- [ ] 保存中・保存完了が画面で分かる

### ページ再読み込み時
- [ ] ローカルストレージから直前の状態が復元される
- [ ] 直前の質問が再表示される
- [ ] これまでの回答が保持されている

### 操作性（モバイル375px基準）
- [ ] ボタン・入力欄が片手操作可能（タップ領域 ≥ 44×44px）
- [ ] テキスト入力欄が十分な高さ
- [ ] スクロール不要または最小限
- [ ] 二重クリック防止
- [ ] 通信失敗時に回答が消えない
- [ ] 戻る操作でデータが破損しない

---

## 🔍 ローカルテスト確認事項

### テストシナリオ（全20パターン）

#### 1. 困り事あり＋相談相手あり＋成功
- [ ] step2_trouble_check: YES
- [ ] step2_support_person: YES（はい）
- [ ] step2_result: 成功した
- [ ] step2_success_reason まで進む
- [ ] Firebase に全データが保存される

#### 2. 困り事あり＋相談相手なし＋失敗
- [ ] step2_trouble_check: YES
- [ ] step2_support_person: NO（いいえ）
- [ ] **step2_support_why_not が表示される（新規分岐）**
- [ ] step2_result: 失敗した
- [ ] step2_improvement まで進む

#### 3. 困り事なし→STEP3スキップ
- [ ] step2_trouble_check: NO
- [ ] step3_anxiety_check へ直接遷移

#### 4. 不安あり＋相談済み＋成功
- [ ] step3_anxiety_check: YES
- [ ] step3_anxiety_detail → 入力
- [ ] step3_anxiety_shared: YES

#### 5. 不安あり＋相談未済＋失敗
- [ ] step3_anxiety_check: YES
- [ ] step3_anxiety_shared: NO

#### 6. 不安なし→STEP4進行
- [ ] step3_anxiety_check: NO
- [ ] step4_health_behavior へ直接遷移

#### 7. TTM段階：維持期（運動）
- [ ] step4_exercise_status: 週1回以上、6ヶ月以上（maintenance）
- [ ] Firebase に maintenance 値が保存される

#### 8. TTM段階：前熟考期（睡眠）
- [ ] step4_sleep_status: 前熟考期（pre_contemplation）
- [ ] Firebase に pre_contemplation 値が保存される

#### 9. ターゲット行動：運動
- [ ] step5_target_behavior: 運動
- [ ] Firebase の targetBehavior = exercise

#### 10. ターゲット行動：食事
- [ ] step5_target_behavior: 食事
- [ ] Firebase の targetBehavior = food

#### 11. ターゲット行動：睡眠
- [ ] step5_target_behavior: 睡眠
- [ ] Firebase の targetBehavior = sleep

#### 12. GROW：Goal入力
- [ ] step6_grow_goal: テキスト入力
- [ ] Firebase に goal フィールドが保存される

#### 13. GROW：Reality入力
- [ ] step6_grow_reality: テキスト入力
- [ ] Firebase に reality フィールドが保存される

#### 14. GROW：Options入力
- [ ] step6_grow_options: テキスト入力
- [ ] Firebase に options フィールドが保存される

#### 15. GROW：Will入力（最終問題）
- [ ] step6_grow_will: テキスト入力
- [ ] インタビュー完了
- [ ] ホーム画面または本編へ遷移

#### 16. ページ再読み込み復元（ステップ中）
- [ ] 質問2に答えたところでF5リロード
- [ ] localStorage から状態が復元される
- [ ] 直前の質問が再表示される
- [ ] これまでの回答が保持されている

#### 17. ログアウト→再ログイン
- [ ] インタビュー途中でログアウト
- [ ] 再ログイン後に中断位置から再開されるか確認

#### 18. インタビュー完了後の本編遷移
- [ ] インタビュー完了後にホーム/メイン画面へ遷移
- [ ] 「今日の目標」にターゲット行動が反映されているか

#### 19. 完了済みユーザー再ログイン
- [ ] インタビュー完了済みユーザーの再ログイン
- [ ] インタビュー画面がスキップされるか確認

#### 20. ブラウザコンソール確認
- [ ] コンソールエラーがないか
- [ ] 未定義参照・404パスがないか
- [ ] Firebase接続エラーがないか

---

## 📊 Firebase Console 確認

- [ ] Firestore Database 確認
  - `users/{uid}/initialSurvey/latest` ドキュメント存在
  - すべてのフィールドが保存されている
  - タイムスタンプが正確
  
- [ ] Authentication 確認
  - ユーザーがサインインしている
  - UID が一貫している

- [ ] Hosting 確認
  - Release History でデプロイが記録されている
  - 最新バージョンが active

---

## 🎯 実装内容サマリー

### 修正ファイル
1. **interviewGuideFlow.js**
   - step2_support_why_not 質問を追加（分岐対応）

2. **game.html**
   - saveInterviewStateTLS() 関数追加
   - restoreInterviewState() 関数追加
   - _interviewState に whyNoSupport 保存対応
   - 各回答後に localStorage 自動保存

3. **.firebaserc**
   - プロジェクトID修正: shonigann → shounigann

### 新規作成ファイル
1. **test-interview-verify.js**
   - インタビューフロー検証テスト
   
2. **test-browser-interview.js**
   - ブラウザ動作確認テスト（Playwright）

3. **DEPLOYMENT_TEST_CHECKLIST.md**
   - このファイル

### デプロイ履歴
- **デプロイ日時**: 2026-07-14 00:18:14 GMT
- **デプロイ結果**: ✅ 成功
- **公開URL**: https://shounigann.web.app
- **ファイル数**: 137ファイル
- **キャッシュ**: 構成済み
- **セキュリティヘッダー**: 構成済み

---

## ⏭️ 次のステップ

1. **実際のブラウザでのテスト** （スマートフォン推奨）
   ```
   https://shounigann.web.app
   ```
   - 各テストシナリオを実施
   - UI・UXが期待通りか確認
   - エラーがないか確認

2. **Firebase Console でのデータ確認**
   ```
   https://console.firebase.google.com/project/shounigann
   ```
   - Firestore データベース → users/{uid}/initialSurvey/latest
   - 保存されたインタビュー回答を確認

3. **本編との接続確認**
   - インタビュー完了後にホーム画面へ遷移
   - ターゲット行動が「今日の目標」に反映されているか

4. **ルナの AI コンテキスト統合確認**
   - ルナが保存されたインタビューデータを参照しているか
   - 個別最適化された回答をしているか

---

## 📝 既知の制限事項

- インタビューを再実施したい場合は、Firebase Console で `users/{uid}/initialSurvey/latest` を削除する必要があります
- ローカルストレージは同一ブラウザ・同一デバイスでのみ復元可能です

---

**デプロイ完了日**: 2026-07-14  
**テスト対象URL**: https://shounigann.web.app  
**Firebase プロジェクト**: shounigann  
