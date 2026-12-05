# Skill Researcher 設計(草案)

> 本 repo 是公開的,這裡只寫介面層級的設計。

## 目標

改 skill 檔案、跑同一個 prompt、比較 AI 產出的差異。

## 環境

只開放給內部使用者,使用 **stage** 環境:

- Lattice Cast:`https://stage-table.novasplit.ai`
- Job API:`https://stage-ai.novasplit.ai`

存取控制由後端的帳號和權限決定,網站本身是公開的。

## 畫面

三欄:

| 左 | 中 | 右 |
| --- | --- | --- |
| 選單,長得像檔案總管 | 編輯器 | AI writer |

```
┌──────────────┬──────────────────────┬───────────────────────────┐
│ 檔案總管     │ 編輯器               │ AI writer                 │
│ ▾ my-skill   │ my-skill/SKILL.md    │ 狀態:排隊 / 執行 / 完成  │
│    SKILL.md  │                      │ 輸出、歷史紀錄、並排比較  │
│  ▸ scripts   │                      │                           │
│ + 檔案       │              [ 儲存 ]│ [ prompt 輸入框 ] [ Run ] │
└──────────────┴──────────────────────┴───────────────────────────┘
```

- **左:** 新增、改名、刪除、上傳。資料夾由檔案路徑推導。
- **中:** 編輯左側選到的檔案並儲存。
- **右:** 輸入 prompt,按 Run,看 AI 用左側 skills 寫出的結果。

## 資料(Lattice Cast)

一個檔案一筆 row,內容放 blob。資料夾由路徑推導。

`skill-researcher`(一筆 row 是一個檔案)

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| path | text | 完整相對路徑,例如 `my-skill/SKILL.md`;runner 寫到 skills 目錄下同一路徑 |
| content | blob | 檔案內容 |
| sha256 | text | 判斷內容是否改變 |
| rev | int | 版次,用來偵測兩個分頁同時儲存 |

`skill-researcher-runner`(一次 Run 一筆 row)

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| bundle | blob | 這次所有檔案打包成的 tar(不壓縮) |
| sha256 | text | tar 的雜湊,runner 下載後比對 |
| files | int | 檔案數 |
| created_ms | int | epoch 毫秒 |

`runs`

| 欄位 | 型別 | 說明 |
| --- | --- | --- |
| prompt | text | 這次的輸入 |
| status | text | queued / running / ok / error |
| output | text | AI 產出;用 text 才能一次讀回整批比較 |
| error | text | 失敗原因 |
| job_id | int | 對應的 job |
| skills_snapshot | text | 這次實際使用的檔案清單和各檔雜湊 |
| created_ms, started_ms, finished_ms | int | epoch 毫秒 |

`skills_snapshot` 用來回答「兩次結果不同,是改了哪個檔案」。
後端不保證唯一性,也沒有衝突偵測,所以重複路徑和同時儲存要由前端和 seed script 處理。

### 路徑規則(前端、seed、runner 都要檢查)

相對路徑;不可有開頭 `/`、空段、`.`、`..`、反斜線或控制字元。

## Run 流程

1. 前端把所有已儲存的檔案打包成 tar,上傳到 `skill-researcher-runner`。
2. 前端在 `runs` 新增一筆(含 prompt),送出 job,**只帶識別碼**,不帶 prompt 和檔案內容。
3. runner 執行 skill-researcher 專用 script:
   1. **清空 runner 的整個 skills 目錄**(含內建的其他 skills)。
   2. **下載 tar 並解開,成為替換的 skills。**
   3. 寫下 `skills_snapshot`。
   4. 以限制過的工具集執行 prompt。
   5. 把輸出和狀態寫回 `runs`。
4. 前端輪詢 `runs` 的狀態並顯示輸出。

### script 的規則

- 只影響該次 runner 容器。
- 先刪除內建 skills,再下載 tar。雜湊不符或任一項目不合法(路徑、連結、重複)就整包中止。
- 沒有任何檔案時中止,不退回內建 skills。
- 使用者無法指定執行參數或工具。

## 需要的改動

後端、scheduler、runner 映像都不用改。需要:

- 在 job 系統註冊新的 script。
- 執行者的帳號具備送 job 的資格和配額。
- Lattice Cast 的三張表。

## 限制

- 同一使用者一次只跑一個 job,比較多組會依序執行。
- 每次 Run 消耗一次配額,失敗也算。
- 目前只有一家模型供應商。
- **第一版只供本人使用**,workspace 不加其他可寫入的成員。
- **第一版不支援 skill 內的可執行 scripts**,只用文字指示。

## Seed script

- 用使用者自己的帳號,找到或建立 workspace 和三張表,重複執行不會建出第二份。
- 可把本機的一個 skills 資料夾上傳成左側初始檔案。同路徑預設不覆蓋。
- 帳密由環境變數傳入,不寫進 repo。
- 需要管理權限的步驟(註冊 script、配額)不放在這個 repo。

## 待確認

- 限制工具集之後,agent 能否仍正常讀取 skills。
- blob 大小上限和二進位檔是否支援。

## 順序

1. 確認本設計。
2. Seed script。
3. 三欄畫面:檔案總管和編輯器。
4. runner script 和右欄 AI writer。
5. 歷史紀錄和並排比較。
