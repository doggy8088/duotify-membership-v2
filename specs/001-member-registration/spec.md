# Feature Specification: 會員註冊流程 (Member Registration Flow)

**Feature Branch**: `001-member-registration`  
**Created**: 2025-10-17  
**Status**: Draft  
**Input**: User description: "會員註冊流程

我們的核心目標是讓新使用者能透過一個簡單、安全的流程，順利註冊帳號並完成 E-Mail 驗證，以便使用平台功能。

整個註冊是一個單向流程，無法返回上一步。使用者首先需要填寫身分證字號、姓名等資料，並設定一組 8 到 20 碼、包含英文大小寫與數字的密碼。系統會檢查身分證字號，防止重複註冊。

送出資料後,系統會寄出一封內含 6 位數驗證碼的 E-Mail，有效時間為 5 分鐘。使用者必須手動輸入驗證碼來完成驗證。

如果使用者未完成 E-Mail 驗證，依然可以用剛設定的帳號密碼登入，但部分功能將受限。直到輸入正確的驗證碼後，帳號所有功能才會被啟用。註冊完成後，系統不會自動登入。

為了讓流程單純，我們不做社群帳號註冊、不提供密碼強度提示，也不支援點擊 E-Mail 連結直接驗證。"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 基本帳號註冊 (Priority: P1)

新使用者在首次造訪平台時，需要建立一個帳號來存取系統功能。使用者填寫身分證字號、姓名、電子郵件地址，並設定符合規範的密碼後送出表單。系統驗證資料有效性並建立新帳號，同時發送驗證碼到使用者的電子郵件信箱。

**Why this priority**: 這是整個註冊流程的核心功能，沒有此功能使用者無法建立帳號。所有其他註冊相關功能都依賴於此基礎能力。

**Independent Test**: 可透過填寫完整註冊表單、送出後確認帳號已建立且可登入系統來獨立測試此功能，即便後續的 E-Mail 驗證功能尚未實作也能驗證基本註冊機制的正確性。

**Acceptance Scenarios**:

1. **Given** 使用者未曾註冊過帳號, **When** 使用者填寫有效的身分證字號、姓名、電子郵件與符合規範的密碼並送出, **Then** 系統建立新帳號並顯示成功訊息
2. **Given** 使用者填寫註冊表單, **When** 身分證字號已被其他帳號使用, **Then** 系統顯示錯誤訊息提示該身分證字號已註冊
3. **Given** 使用者填寫註冊表單, **When** 密碼少於 8 碼或多於 20 碼, **Then** 系統顯示錯誤訊息要求密碼長度需在 8 到 20 碼之間
4. **Given** 使用者填寫註冊表單, **When** 密碼未包含英文大寫、小寫與數字, **Then** 系統顯示錯誤訊息要求密碼須同時包含英文大小寫與數字
5. **Given** 使用者填寫註冊表單, **When** 身分證字號格式不正確, **Then** 系統顯示錯誤訊息提示身分證字號格式錯誤
6. **Given** 使用者填寫註冊表單, **When** 電子郵件格式不正確, **Then** 系統顯示錯誤訊息提示電子郵件格式錯誤

---

### User Story 2 - E-Mail 驗證碼發送與驗證 (Priority: P2)

使用者完成註冊後收到一封包含 6 位數驗證碼的電子郵件，使用者需要在 5 分鐘內手動輸入驗證碼以完成帳號驗證。驗證成功後，帳號的所有功能被啟用。

**Why this priority**: E-Mail 驗證確保使用者提供的電子郵件地址有效且可聯繫，這對帳號安全與後續通訊至關重要。雖然未驗證的帳號仍可登入，但驗證是完整功能啟用的必要條件。

**Independent Test**: 可在基本註冊功能完成後，獨立測試驗證碼的發送、輸入與驗證流程，並確認驗證前後帳號功能權限的差異。

**Acceptance Scenarios**:

1. **Given** 使用者剛完成註冊, **When** 系統建立帳號成功, **Then** 系統立即發送包含 6 位數驗證碼的電子郵件到使用者信箱
2. **Given** 使用者收到驗證碼郵件, **When** 使用者在 5 分鐘內輸入正確的 6 位數驗證碼, **Then** 系統標記帳號為已驗證並啟用所有功能
3. **Given** 使用者收到驗證碼郵件, **When** 使用者輸入錯誤的驗證碼, **Then** 系統顯示錯誤訊息並允許重新輸入
4. **Given** 使用者收到驗證碼郵件, **When** 驗證碼已過期（超過 5 分鐘）, **Then** 系統顯示驗證碼已過期的訊息
5. **Given** 使用者帳號已驗證, **When** 使用者登入系統, **Then** 使用者可存取所有平台功能

---

### User Story 3 - 未驗證帳號登入與功能限制 (Priority: P3)

使用者即使未完成 E-Mail 驗證，仍可使用註冊時設定的帳號密碼登入系統，但某些功能會受到限制。使用者在登入後可隨時完成 E-Mail 驗證以解除功能限制。

**Why this priority**: 此功能提升使用者體驗，避免因驗證碼延遲或遺失而完全無法使用系統。雖然重要，但不影響基本註冊與驗證流程的核心運作。

**Independent Test**: 可在基本註冊和驗證功能完成後，獨立測試未驗證帳號的登入能力與功能限制邏輯，確認限制機制正確運作。

**Acceptance Scenarios**:

1. **Given** 使用者已註冊但未完成 E-Mail 驗證, **When** 使用者使用正確的帳號密碼登入, **Then** 系統允許登入並顯示提示訊息說明部分功能受限
2. **Given** 使用者以未驗證帳號登入, **When** 使用者嘗試存取受限功能, **Then** 系統顯示訊息要求完成 E-Mail 驗證
3. **Given** 使用者以未驗證帳號登入, **When** 使用者完成 E-Mail 驗證碼輸入, **Then** 系統立即解除功能限制並允許存取所有功能

---

### Edge Cases

- 使用者在驗證碼過期後如何取得新的驗證碼？
- 使用者多次輸入錯誤驗證碼時，系統是否需要防範暴力破解（例如：限制嘗試次數或加入等待時間）？
- 使用者註冊時提供的電子郵件地址無法送達（例如：信箱不存在、信箱已滿），系統如何處理？
- 使用者在註冊流程中途關閉瀏覽器或網路中斷，下次回來時需要重新開始嗎？
- 同一個電子郵件地址是否可以註冊多個帳號（使用不同的身分證字號）？
- 身分證字號的驗證規則為何（僅格式檢查或是否需要符合台灣身分證字號的檢查碼規則）？
- 使用者忘記密碼時如何處理（是否需要密碼重設功能）？
- 註冊表單是否需要其他欄位（例如：手機號碼、出生日期等）？

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 系統必須提供註冊表單，包含身分證字號、姓名、電子郵件與密碼欄位
- **FR-002**: 系統必須驗證身分證字號格式為有效的台灣身分證字號格式（1 碼英文字母 + 9 碼數字）
- **FR-003**: 系統必須檢查身分證字號是否已被註冊，若已存在則拒絕註冊並顯示錯誤訊息
- **FR-004**: 系統必須驗證密碼長度為 8 到 20 碼之間
- **FR-005**: 系統必須驗證密碼同時包含英文大寫字母、英文小寫字母與數字
- **FR-006**: 系統必須驗證電子郵件地址符合標準電子郵件格式
- **FR-007**: 系統必須在註冊成功後立即發送包含 6 位數驗證碼的電子郵件到使用者提供的信箱
- **FR-008**: 系統必須產生隨機的 6 位數數字驗證碼
- **FR-009**: 系統必須設定驗證碼有效期限為 5 分鐘
- **FR-010**: 系統必須在註冊完成後立即導向至驗證頁面，提供驗證碼輸入介面讓使用者手動輸入 6 位數驗證碼
- **FR-011**: 系統必須驗證使用者輸入的驗證碼是否正確且未過期
- **FR-012**: 系統必須在驗證碼驗證成功後，將帳號狀態更新為已驗證
- **FR-013**: 系統必須允許未完成 E-Mail 驗證的使用者使用帳號密碼登入
- **FR-014**: 系統必須限制未驗證帳號僅能執行登入操作，所有其他平台功能皆不可存取
- **FR-015**: 系統必須在註冊流程中禁止返回上一步的操作（單向流程）
- **FR-016**: 系統必須在註冊完成後保持使用者於未登入狀態（不自動登入）
- **FR-017**: 系統不得提供社群帳號註冊選項（例如：Google、Facebook 登入）
- **FR-018**: 系統不得在密碼輸入時提供即時的密碼強度提示
- **FR-019**: 系統不得支援點擊電子郵件連結直接完成驗證的方式
- **FR-020**: 系統必須在所有驗證失敗時提供清晰的錯誤訊息說明失敗原因

### Key Entities

- **使用者帳號 (User Account)**: 代表一個註冊的使用者，包含身分證字號、姓名、電子郵件、密碼（加密儲存）、帳號建立時間、驗證狀態（已驗證/未驗證）
- **驗證碼 (Verification Code)**: 代表一個用於 E-Mail 驗證的 6 位數代碼，包含驗證碼內容、所屬使用者帳號、建立時間、過期時間、使用狀態（未使用/已使用/已過期）。驗證碼在使用後或過期後將立即從資料庫中刪除。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 使用者能在 3 分鐘內完成註冊表單填寫與送出
- **SC-002**: 系統能在 30 秒內發送驗證碼電子郵件到使用者信箱
- **SC-003**: 90% 的使用者能在首次嘗試時正確輸入驗證碼
- **SC-004**: 系統能在 1 秒內完成身分證字號重複檢查
- **SC-005**: 系統能準確拒絕 100% 不符合密碼規則的註冊嘗試
- **SC-006**: 未驗證帳號的使用者能成功登入系統並被告知功能限制
- **SC-007**: 驗證碼輸入錯誤時，100% 的情況下使用者會收到明確的錯誤訊息
- **SC-008**: 系統能支援每小時至少 1000 個新使用者註冊而不影響效能

## Clarifications

### Session 2025-10-17

- Q: Email Service Integration - The spec assumes email reliability but doesn't specify the email service provider or how failures are handled during registration. → A: Dedicated transactional email service (SendGrid)
- Q: Verification Code Input Location - The spec states users must manually input the 6-digit verification code but doesn't clarify where this happens in the flow. → A: Immediately after registration on a dedicated verification page
- Q: Password Hashing Algorithm - The spec mentions using industry-standard encryption algorithms like bcrypt or Argon2 for password storage but doesn't specify which one. → A: ASP.NET Core Identity default (PBKDF2-based PasswordHasher)
- Q: Database Storage for Verification Codes - The spec defines a verification code entity but doesn't specify how expired or used codes should be stored long-term. → A: Hard delete immediately after use or expiration
- Q: Restricted Functions for Unverified Accounts - The spec mentions that unverified accounts have restricted access to "certain functions" but doesn't define what those restrictions are. → A: 只能登入，所有其他功能皆受限

## Assumptions

- 台灣身分證字號格式為 1 碼英文字母加 9 碼數字，系統將驗證此格式並應用檢查碼規則
- 電子郵件服務使用 SendGrid 作為交易型郵件服務，具有足夠的可靠性與監控能力，大部分驗證郵件能在 1 分鐘內送達
- 受限功能定義：未驗證帳號僅能執行登入操作，登入後除了驗證碼輸入功能外，所有其他平台功能皆不可使用
- 使用者的密碼將使用 ASP.NET Core Identity 預設的 PasswordHasher（基於 PBKDF2）進行雜湊處理與儲存
- 驗證碼為純數字，不包含英文字母，以降低使用者輸入錯誤的機率
- 系統預設使用者能正常接收電子郵件，暫不處理郵件無法送達的情況（此問題留待後續迭代處理）
- 同一個電子郵件地址只能對應一個身分證字號，但多個身分證字號可使用不同的電子郵件地址
- 註冊流程不包含手機號碼驗證或其他額外的身分驗證步驟

## Out of Scope

- 密碼重設功能（忘記密碼）
- 重新發送驗證碼功能
- 驗證碼輸入錯誤次數限制與防暴力破解機制
- 社群帳號登入整合
- 密碼強度即時提示
- 點擊電子郵件連結直接驗證
- 手機號碼驗證
- 雙因素認證（2FA）
- 帳號停用或刪除功能
- 個人資料修改功能

