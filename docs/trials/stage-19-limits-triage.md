# Giai đoạn 19, mục 19.2: soát các dòng giới hạn mức vừa và nhẹ ghi «sẽ sửa»

Máy soát ngày 2026-12-01, trên `plugins/design-assembly/references/limits.json` sau khi mục 19.1 gộp: **277 dòng** đang mở, mức vừa hay nhẹ, ghi `fix`. Mỗi dòng được đọc, theo vùng; dòng nào gọi là không còn đúng thì đã đối chiếu với mã. Mục này không sửa lỗi nào của dòng nào. PR của mục mang sẵn thay đổi của sổ đúng theo bảng (khoá `slice` ở mỗi dòng vào lát, danh sách `slices` của sổ, dòng gộp và dòng bỏ đóng lại, lời ghi của dòng nhận gộp nói thêm điều của dòng gộp, dòng giữ chuyển thành `keep` kèm lý do và điều mở lại), và chỉ gộp khi chủ repo duyệt bảng này **một lần** (quyết định [0157](../../wiki/decisions/0157-the-limits-triage-of-stage-19.md)). Lời ghi «Kept on the owner's word (d0157)» chỉ đúng sau lời duyệt; không duyệt thì PR không gộp.

## Đếm theo kết cục

| Kết cục            | Số dòng | Nghĩa                                                                               |
| ------------------ | ------: | ----------------------------------------------------------------------------------- |
| vào một lát có tên |     225 | còn `fix`, ghi tên lát; mỗi lát là một việc sau này, một PR                         |
| gộp                |       6 | cùng một lỗi nói hai lần; dòng gộp đóng, ghi tên dòng nó gộp vào                    |
| giữ                |      38 | chuyển `fix` thành `keep`, kèm lý do và điều mở lại; **cần lời chủ repo**           |
| bỏ                 |       1 | không còn đúng hôm nay; đóng ngay trong PR này, kèm điều cho thấy                   |
| chưa chắc          |       7 | ghi sẵn theo khuyến nghị của mỗi dòng (5 vào lát, 2 giữ); chủ repo có thể chọn khác |

Bảng trên và các mục bên dưới đếm bảy dòng chưa chắc riêng; cộng chúng theo khuyến nghị thì sổ có 230 dòng vào lát, 40 dòng giữ, 6 gộp và 1 bỏ, đúng như câu hỏi cuối trang.

## Các lát có tên

| Lát                             | Việc                                                                                                                          | Số dòng |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------: |
| `upgrade-offers-new-checks`     | Nâng cấp đề nghị (không tự đặt) các phép đo và hàng cổng mới cho repo đã có bài kiểm của riêng nó; lệnh nâng đọc thêm         |      18 |
| `browser-walks-more-states`     | Bài kiểm trình duyệt đi tới nhiều trạng thái và thao tác hơn: hover, danh sách mở, vai, trang một bản ghi, rời trang chưa lưu |      23 |
| `held-controls-and-row-changes` | Phần lắp sẵn và trang luật: nút đang chờ, đổi một dòng, toast, liên kết của trạng thái rỗng                                   |      15 |
| `answers-kept-in-the-ledger`    | Ai trả lời, khi nào, và lời đáp được ghi vào sổ chứ không vào câu chữ của lời ghi chú                                         |      23 |
| `owner-wall-reads-identity`     | Bức tường owner-calls nhận đúng thứ chủ repo đã giữ (logo, bộ biểu tượng, màu gốc, đổi tên họ màn)                            |       4 |
| `pins-and-kept-files`           | Ghim, tệp giữ lại và nguồn ngoài: cổng giữ ghim, nhận đúng tệp đã nhận, formatter                                             |      25 |
| `bring-in-and-out`              | Cầu nối vào và ra: đọc thêm khoá, bớt dòng thừa, báo đúng sau khi chủ repo đã đáp                                             |      15 |
| `plugs-board-and-sessions`      | Bảng phích cắm: phiên liệt kê gì, phích trùng tên, đo lại, phích logo                                                         |      18 |
| `brief-and-structure-keys`      | Tờ giao việc và các khoá cấu trúc còn thiếu (đánh dấu ô, thứ tự ô, chuyển động, khe của khuôn)                                |      13 |
| `adopt-reads-more`              | adopt và audit đọc repo có sẵn kỹ hơn: tên tầng riêng, thư mục nguồn, logo của khung                                          |      13 |
| `reports-say-what-is-true`      | Báo cáo nói đúng: sổ bàn giao, tờ mẫu, soát, tài liệu, audit, status, guide, core                                             |      44 |
| `tests-for-fixed-faults`        | Bài kiểm cho lỗi đã sửa mà chưa có gì giữ, và phép kiểm đọc chính xác hơn                                                     |      11 |
| `reference-app-tests`           | Bài kiểm của ứng dụng mẫu trong kho này                                                                                       |       3 |

### `upgrade-offers-new-checks` (18)

`contrast-states-new-repositories-only` (vừa), `targets-and-rows-new-repositories-only` (vừa), `table-rows-held-by-source-without-test` (vừa), `failure-states-by-name-only` (vừa), `installed-test-not-updated` (vừa), `upgrade-has-no-remove` (nhẹ), `upgrade-gate-is-the-tool-step-only` (vừa), `upgrade-before-runs-the-copy` (nhẹ), `upgrade-blames-ledger-for-missing-dependencies` (vừa), `version-counts-templates-and-scripts` (nhẹ), `screen-fragments-not-brought-by-upgrade` (vừa), `gate-skips-floating-parts-without-test` (vừa), `action-mark-not-in-earlier-owned-parts` (vừa), `adopted-contrast-row-keeps-its-pairs` (vừa), `gate-script-not-joined-to-the-repository-check` (vừa), `adopt-lays-icon-pin-check-on-first-run` (nhẹ), `icon-packages-copied-when-laid` (nhẹ), `escapes-closed-waits-for-every-line` (vừa)

### `browser-walks-more-states` (23)

`contrast-states-what-is-passed-over` (vừa), `contrast-non-text-roles-unmeasured` (vừa), `focus-after-row-left-partial` (vừa), `focus-outline-no-check` (vừa), `record-panel-header-bar` (vừa), `focus-after-success-unlisted` (vừa), `rows-wait-apart-unproven` (nhẹ), `spoken-only-state-unlisted` (vừa), `undo-second-toast-unchecked` (vừa), `screen-actions-placement-unchecked` (vừa), `screen-actions-region-by-role` (vừa), `state-words-present-before-the-state` (vừa), `row-actions-open-list-unmeasured` (vừa), `frame-navigation-by-role-unchecked` (vừa), `color-roles-of-the-floor-only` (vừa), `item-popups-one-width` (nhẹ), `item-popups-opened-as-nobody` (vừa), `item-popups-pressed-by-click-or-arrow` (nhẹ), `item-used-by-the-frame-only` (nhẹ), `structure-rules-record-pages-not-read` (vừa), `form-rules-read-on-first-show` (vừa), `leave-unsaved-not-checked` (vừa), `record-state-seen-only-in-sample-data` (vừa)

### `held-controls-and-row-changes` (15)

`held-button-looks-unchanged` (nhẹ), `confirm-rule-only-for-delete` (nhẹ), `forbids-model-change-unclear` (nhẹ), `row-change-logic-not-shipped` (vừa), `concept-in-model-unchecked` (vừa), `floor-sample-not-on-shared-list` (nhẹ), `row-waiting-words-need-a-second-clock` (vừa), `empty-state-link-fails-the-gate` (vừa), `unused-words-unflagged` (nhẹ), `screen-actions-toast-button-unsaid` (nhẹ), `held-label-says-working-at-once` (nhẹ), `held-control-name-words-unsaid` (nhẹ), `result-module-absent-without-toast` (nhẹ), `starter-pieces-recorded-by-hand-stay` (nhẹ), `laid-parts-cite-pages-the-floor-lacks` (nhẹ)

### `answers-kept-in-the-ledger` (23)

`guide-skips-record-question` (vừa), `decide-exceptions-not-read` (vừa), `decide-answer-kept-in-the-note` (vừa), `decide-guide-rewrites-an-answered-row` (vừa), `decide-records-a-refusal-and-changes-nothing` (vừa), `decide-does-not-record-a-call-without-a-row` (nhẹ), `decide-hard-to-undo-by-layer-or-by-word` (vừa), `status-blind-outside-ledgers-and-waiting-list` (vừa), `person-calls-have-no-recommendation` (nhẹ), `brief-answer-kept-in-the-waiting-list` (vừa), `brief-any-answer-settles-a-slot` (vừa), `queued-recommendation-not-held-against-the-change` (vừa), `decide-item-refusal-misnames-the-cause` (nhẹ), `color-role-answer-written-by-hand` (nhẹ), `color-role-keep-reads-the-table` (nhẹ), `decide-lists-inherited-answers-as-refused` (nhẹ), `decide-ask-says-red-on-the-main-branch` (nhẹ), `decide-ask-takes-a-licence-as-a-recommendation` (vừa), `icon-set-choice-in-other-words-not-read` (nhẹ), `floor-text-mark-answer-held-by-nothing` (vừa), `text-mark-words-not-tied-to-the-mark` (nhẹ), `decide-ask-needs-a-recommendation-for-the-owners-words` (nhẹ), `guide-review-answers-outside-the-sheet` (nhẹ)

### `owner-wall-reads-identity` (4)

`owner-calls-root-colour-as-written` (vừa), `kind-rename-said-nowhere` (nhẹ), `before-name-lets-a-new-file-through` (nhẹ), `logo-owner-answer-stands-for-later-changes` (nhẹ)

### `pins-and-kept-files` (25)

`derived-files-not-written-for-a-runner-alone` (vừa), `fragment-copy-older-than-the-folder` (vừa), `status-tone-hues-copied-into-tool-data` (nhẹ), `bring-out-not-rewritten-by-other-writers` (vừa), `intake-install-line-unannounced` (vừa), `outside-source-pinned-by-hand` (vừa), `library-pin-not-held-by-the-gate` (vừa), `outside-block-taken-in-red` (vừa), `outside-item-not-conformed-before-intake` (vừa), `brings-read-from-one-item-file` (nhẹ), `taken-down-seen-through-imports` (vừa), `conform-files-named-at-start` (vừa), `patch-dropped-by-hand` (nhẹ), `find-reads-taken-down-files-as-own` (vừa), `widen-takes-an-older-outside-block` (nhẹ), `inventory-reads-conformed-files-as-unrecorded` (vừa), `store-block-changed-without-widening` (nhẹ), `base-library-folder-still-asks-an-exemption` (nhẹ), `record-panel-layout-line-reads-as-modified` (nhẹ), `intake-preview-does-not-print-the-question` (nhẹ), `logo-package-formatter-collides` (nhẹ), `export-folder-not-kept` (vừa), `variables-source-keeps-variables-only` (nhẹ), `bring-in-keep-leaves-the-gate-red-on-exports` (nhẹ), `bring-in-kept-export-fails-the-format-check` (nhẹ)

### `bring-in-and-out` (15)

`bring-in-reads-colour-type-and-corner-only` (vừa), `bring-in-names-fonts-without-choosing` (nhẹ), `bring-in-refusal-changes-nothing-by-itself` (nhẹ), `bring-in-font-question-for-variables-only` (nhẹ), `bring-in-alias-mode-by-name` (vừa), `bring-in-other-keys-taken-by-collection-name` (nhẹ), `bring-in-one-line-per-alias` (nhẹ), `bring-out-components-listed-not-previewed` (vừa), `send-out-push-recorded-on-the-skills-word` (vừa), `send-out-default-asked-not-set` (nhẹ), `send-out-account-default-from-the-skill` (nhẹ), `bring-out-bundle-font-files-not-carried` (nhẹ), `bring-in-call-rules-held-by-words` (vừa), `bring-in-says-no-value-goes-against-once-answered` (nhẹ), `saved-design-file-remote-read-from-one-field` (nhẹ)

### `plugs-board-and-sessions` (18)

`plugs-chosen-session-plug-reads-missing` (vừa), `plugs-remeasure-asks-nobody` (vừa), `plugs-row-and-question-share-an-id` (nhẹ), `plugs-fallback-read-by-the-review-route-only` (nhẹ), `plugs-session-listed-by-the-skill` (vừa), `plugs-measure-invitation-gives-no-estimate` (nhẹ), `plugs-account-tool-server-name-unconfirmed` (nhẹ), `plugs-skill-name-matches-a-namesake` (vừa), `screen-build-plug-reached-only-when-told` (vừa), `plug-measure-counts-the-first-use` (vừa), `reference-row-read-as-a-block-library` (vừa), `reference-kept-without-the-owners-pick` (vừa), `logo-package-palette-not-compared` (nhẹ), `logo-plug-small-mark-unseen` (vừa), `icon-drawn-set-read-by-file-names` (nhẹ), `logo-row-titled-by-the-name-not-the-wordmark` (nhẹ), `design-tool-server-matched-by-declared-name` (nhẹ), `init-next-steps-assume-the-marketplace-added-for-you` (nhẹ)

### `brief-and-structure-keys` (13)

`brief-settled-means-said-not-right` (vừa), `brief-state-reach-named-not-read` (vừa), `brief-components-not-chosen-for-the-screen` (vừa), `brief-words-and-checks-named-not-read` (nhẹ), `brief-one-recommendation-a-slot` (vừa), `brief-sheet-narrows-what-the-builder-asks` (vừa), `brief-settled-by-rows-the-builder-wrote` (vừa), `brief-touched-screens-asked-per-screen` (nhẹ), `form-optional-marks-not-decided` (vừa), `structure-rows-read-first-wins` (nhẹ), `form-field-order-unread` (vừa), `motion-and-modes-offer-the-floor-only` (vừa), `template-slot-not-proposed` (vừa)

### `adopt-reads-more` (13)

`adopt-silent-on-four-subjects` (vừa), `adopt-source-colour-wrong-file` (nhẹ), `adopt-layer-names-differ` (nhẹ), `adopt-rows-beside-team-rows` (nhẹ), `intake-ledger-path-named-by-hand` (nhẹ), `typeface-not-asked-of-adopted-repo` (vừa), `source-folder-one-folder-from-one-settings-file` (vừa), `kit-told-only-where-its-file-is-in-the-folder` (nhẹ), `component-manifest-not-written-when-the-library-is-a-sibling` (vừa), `core-promote-needs-the-by-hand-word-declared` (vừa), `logo-frame-images-not-proposed` (nhẹ), `logo-variant-of-a-page-icon-guessed` (nhẹ), `logo-metadata-icons-not-read` (nhẹ)

### `reports-say-what-is-true` (44)

`adopt-next-line-loops` (nhẹ), `second-build-draws-screens-as-they-open` (vừa), `second-build-draws-no-components` (vừa), `second-build-sheet-not-tried` (nhẹ), `broken-screen-reads-floor-variables` (nhẹ), `book-source-colour-null` (vừa), `book-widths-message-misleads` (nhẹ), `audit-calls-read-value-proposal` (nhẹ), `dark-mode-hides-darker-colour` (nhẹ), `book-kind-shows-code-name` (nhẹ), `sheet-dark-for-colour-only` (nhẹ), `around-steps-move-two-ways` (nhẹ), `modular-scale-framed-as-stronger` (nhẹ), `tests-and-tools-not-rerun` (vừa), `status-compares-tool-folder-only` (nhẹ), `ladder-reads-with-the-newer-tool` (vừa), `handoff-preview-does-not-name-png-sheets` (nhẹ), `decide-no-specimen-and-no-document` (vừa), `document-words-in-english-only` (nhẹ), `only-status-rests-a-document-on-a-principle` (nhẹ), `installed-copy-names-checkout-files` (nhẹ), `core-join-preview-omits-package-report` (vừa), `hand-made-candidate-reason-hard-to-read` (nhẹ), `intake-candidates-without-pictures` (nhẹ), `review-eye-and-measure-not-merged` (nhẹ), `review-rule-line-held-read-from-its-section` (vừa), `review-eye-contrast-not-checked-against-the-measure` (vừa), `review-ground-read-from-the-elements-around` (vừa), `review-resting-state-only` (vừa), `review-dark-reach-read-from-source` (nhẹ), `review-word-break-knows-no-hyphenation` (nhẹ), `review-cut-off-cannot-tell-purpose` (nhẹ), `status-tone-beyond-error-drawn-on-no-screen` (nhẹ), `neutral-formula-needs-the-guide` (vừa), `guide-reads-out-a-note-the-gate-prints-as-debt` (nhẹ), `audit-next-silent-on-the-waiting-list` (nhẹ), `type-sheet-standard-prints-no-sizes` (nhẹ), `guide-preview-refuses-before-foundations` (vừa), `core-first-repository-known-by-its-folder-name` (nhẹ), `core-join-preview-needs-a-name` (nhẹ), `audit-names-a-call-the-core-answers` (nhẹ), `logo-package-unrecorded-unseen` (vừa), `status-next-names-new-for-a-licence` (nhẹ), `status-calls-a-queued-ground-a-measurement` (nhẹ)

### `tests-for-fixed-faults` (11)

`import-direction-not-probed` (nhẹ), `checks-md-names-absent-targets` (nhẹ), `decision-sheet-audit-proofs-not-read` (vừa), `decision-sheet-reads-tags-in-test-data` (nhẹ), `capability-writes-check-is-static` (vừa), `icon-svg-rule-reads-every-drawing-file` (vừa), `logo-use-frame-read-narrowly` (nhẹ), `logo-use-other-builds-unread` (nhẹ), `book-component-retry-unheld` (vừa), `rules-page-unchecked-rules-unheld` (vừa), `audit-failing-beyond-core-unheld` (vừa)

### `reference-app-tests` (3)

`frame-toast-test-flaky` (nhẹ), `state-test-waits-one-second` (nhẹ), `generated-types-unused` (nhẹ)

## Gộp

| Dòng                                           | Gộp vào                                      |
| ---------------------------------------------- | -------------------------------------------- |
| `unconfirmed-note-removable`                   | `decide-answer-kept-in-the-note`             |
| `adopt-recorded-rows-no-who`                   | `decide-answer-kept-in-the-note`             |
| `status-confirmation-read-from-note`           | `decide-answer-kept-in-the-note`             |
| `icon-set-pin-reads-one-lockfile`              | `font-pin-reads-one-lockfile`                |
| `variables-pin-not-held-by-the-gate`           | `library-pin-not-held-by-the-gate`           |
| `icon-set-owner-answer-stands-for-another-set` | `logo-owner-answer-stands-for-later-changes` |

## Giữ (cần lời chủ repo)

| Dòng                                                     | Mức | Lý do và điều mở lại                                                                                                                                                                      |
| -------------------------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `adopt-never-run-elsewhere`                              | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `audit-web-css-vars-only`                                | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `screen-ledger-agreement-floor-only`                     | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `stack-couplings-beyond-names`                           | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `docs-name-libraries`                                    | nhẹ | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `owned-templates-beside-core`                            | nhẹ | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `document-pdf-needs-the-repository-browser`              | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `affected-app-folder-under-src-only`                     | nhẹ | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `library-alias-through-exports-only`                     | nhẹ | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `change-migrate-spacing-only`                            | nhẹ | Cỡ chữ, bo góc và màu là lựa chọn của người (quyết định 0153); máy không chọn bậc thay người. Mở lại khi một luật chọn bậc được chủ repo duyệt.                                           |
| `capability-reference-has-no-plug`                       | vừa | Ổ chưa có phích là phạm vi của plugin, không phải lỗi; mở lại khi một repo cần ổ ấy hay chủ repo mở một đề bài cho nó.                                                                    |
| `capability-content-has-no-plug`                         | vừa | Ổ chưa có phích là phạm vi của plugin, không phải lỗi; mở lại khi một repo cần ổ ấy hay chủ repo mở một đề bài cho nó.                                                                    |
| `capability-screen-kinds-has-no-plug`                    | nhẹ | Ổ chưa có phích là phạm vi của plugin, không phải lỗi; mở lại khi một repo cần ổ ấy hay chủ repo mở một đề bài cho nó.                                                                    |
| `capability-cross-repo-has-no-plug`                      | nhẹ | Ổ chưa có phích là phạm vi của plugin, không phải lỗi; mở lại khi một repo cần ổ ấy hay chủ repo mở một đề bài cho nó.                                                                    |
| `review-states-need-the-screen-list`                     | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `review-run-on-no-real-product`                          | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `brief-reads-where-the-floor-keeps-things`               | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `brief-first-sees-claude-code-edits-only`                | vừa | Cái móc chỉ thấy được phiên Claude Code có plugin; không công cụ nào khác cho móc tương tự. Mở lại khi một công cụ khác được dùng để dựng màn ở một repo.                                 |
| `font-loading-code-not-written`                          | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `font-loader-reader-unproven`                            | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `font-pin-reads-one-lockfile`                            | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `screen-build-plug-measured-beside-the-rules-page`       | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `bring-in-token-file-design-md-system-read-from-samples` | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `bring-out-design-md-not-run-through-its-validator`      | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `plug-account-need-read-from-its-maker`                  | nhẹ | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `core-built-once`                                        | nhẹ | Ngoài đề bài: đổi tên họ hay chủ họ là việc làm tay, đề bài 0016 không có lát nào cho nó. Mở lại khi một đề bài đòi nó.                                                                   |
| `session-line-not-seen-in-a-live-session`                | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `workspace-read-from-the-package-file-only`              | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `guide-and-change-map-read-src-for-the-at-prefix`        | vừa | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `icon-set-settings-words-few`                            | nhẹ | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `logo-design-plug-unmeasured`                            | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `logo-design-skill-names-no-candidate`                   | vừa | Việc thuộc kho riêng của skill logo-design, mà sổ này không nêu tên; phía plugin đã đọc ứng viên. Mở lại khi skill ấy hỏi kèm ứng viên và ghi candidate vào manifest.                     |
| `export-folder-shape-from-pages`                         | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `icon-set-licence-read-from-one-manifest-field`          | nhẹ | Gắn với một nền (bộ dựng, trình quản lý gói, cách khai workspace) mà chưa repo thật nào dùng plugin trên nền khác; mở lại khi một repo thật ở nền ấy dùng plugin (nhóm «Repo khác kiểu»). |
| `design-file-plug-unmeasured-at-direction`               | nhẹ | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `design-file-plug-measured-on-one-file`                  | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `saved-design-file-deleted-left-out`                     | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |
| `saved-design-file-default-mode-guessed`                 | vừa | Chỉ một lượt chạy trên repo thật, một lượt ngồi hay một tài khoản của chủ repo cho thấy được; mở lại khi chủ repo cho lượt ấy.                                                            |

## Bỏ (đóng trong PR này)

- `words-check-reads-type-parameters`: Trùng với words-check-reads-type-parameters-as-text, đã đóng ở mục 18.6 (plugin 0.105.0): phép kiểm chữ bỏ qua < dính sau một tên và thẻ mở bằng extends, còn <T,> không khớp mẫu thẻ (templates/tools/design-assembly/patterns.mjs, hàm wordsProblem).

## Chưa chắc

| Dòng                                             | Điều chưa chắc                                                                                    | Kết cục theo khuyến nghị (ghi sẵn trong PR)                                                                             |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `handoff-ends-with-1-where-specification-says-2` | Đề bài nói thoát 2, lệnh thoát 1 và vẫn viết sổ; dòng tự ghi là lời chủ repo.                     | giữ: Lệnh vẫn viết sổ không ảnh và thoát 1; từ chối viết là đổi việc lệnh làm. Mở lại khi chủ repo muốn lệnh từ chối.   |
| `decide-upgrade-proposals-not-read`              | Lý do trong dòng đã cũ (lệnh nâng nay đã có), nhưng tờ quyết vẫn không đọc đề nghị của lệnh nâng. | lát `upgrade-offers-new-checks`                                                                                         |
| `document-findings-without-pictures`             | Đề bài đòi ảnh ở mỗi phát hiện; vẽ cần trình duyệt.                                               | lát `reports-say-what-is-true`                                                                                          |
| `audit-document-without-accessibility-chapter`   | Đề bài đòi chương tiếp cận; cần danh sách quyết định thuộc tiếp cận.                              | lát `reports-say-what-is-true`                                                                                          |
| `core-take-dry-run-before-intake-answer`         | Chưa biết lượt chạy thật làm gì trước lời đáp; có thể không phải lỗi.                             | lát `reports-say-what-is-true`                                                                                          |
| `machine-core-ledger-built-becomes-pinned`       | Chưa biết việc đổi built thành pinned có hại gì.                                                  | lát `reports-say-what-is-true`                                                                                          |
| `init-does-not-name-neighbours`                  | Câu hỏi mở 6 của đề bài 0019 đòi init nêu hàng xóm; luật lõi cấm nêu tên công cụ ngoài.           | giữ: Luật lõi (không nêu tên công cụ ngoài) thắng câu hỏi mở của đề bài. Mở lại khi tên hàng xóm được khai ở tệp phích. |

## Sáu dòng của lần chạy thử 11

- `state-words-present-before-the-state`: lát `browser-walks-more-states`
- `row-waiting-words-need-a-second-clock`: lát `held-controls-and-row-changes`
- `empty-state-link-fails-the-gate`: lát `held-controls-and-row-changes`
- `spoken-only-state-unlisted`: lát `browser-walks-more-states`
- `row-change-logic-not-shipped`: lát `held-controls-and-row-changes`
- `unused-words-unflagged`: lát `held-controls-and-row-changes`

Khi chủ repo duyệt bảng, mục gác lại của lần chạy thử 11 rời phần gác lại.

## Điều theo sau khi duyệt

- Dòng 26 của `design/escapes.md` (nút giữ bằng `HeldLabel` nói đang làm ngay, không chờ một giây) được chấp nhận ngày 2026-12-01 kèm điều kiện mở lại: «khi lượt soát 19.2 xếp giới hạn `held-label-says-working-at-once` vào một lát». Bảng này xếp nó vào lát `held-controls-and-row-changes`. Mở lại dòng ấy sẽ làm dòng cổng `escapes-closed` của kho này đỏ cho tới khi lát được làm. Khuyến nghị: ghi ở dòng 26 rằng nó chờ lát ấy, và mở lại nó khi lát bắt đầu.

## Câu hỏi cho chủ repo

Một câu, ba lựa chọn:

- **Duyệt cả bảng (khuyến nghị):** 230 dòng vào 13 lát, 6 dòng gộp, 40 dòng chuyển thành «giữ», 1 dòng bỏ, đúng như PR đã ghi (bảy dòng chưa chắc theo khuyến nghị của mỗi dòng); dòng 26 của `design/escapes.md` ghi là chờ lát `held-controls-and-row-changes`, không mở lại.
- **Duyệt trừ phần «giữ»:** 40 dòng ấy ở lại `fix`, phần còn lại như trên.
- **Không duyệt:** PR đóng, sổ đứng như cũ.
