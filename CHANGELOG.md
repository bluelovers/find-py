# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [1.0.5](https://github.com/bluelovers/find-py/compare/find-py-cli@1.0.4...find-py-cli@1.0.5) (2026-12-17)



### 🚨　Tests

* **cli:** 新增 yargs 參數解析的單元測試 ([845f693](https://github.com/bluelovers/find-py/commit/845f693f08459a6e8d8e14b7c81927503b6f832e))



## [1.0.4](https://github.com/bluelovers/find-py/compare/find-py-cli@1.0.3...find-py-cli@1.0.4) (2026-12-16)



### ✨　Features

* **cli:** 實作 dry-run 模式以支援指令預覽 ([48470d9](https://github.com/bluelovers/find-py/commit/48470d97e1ccb8e405468036dd091c9b02fc4a32))
* **cli:** 新增 run 子指令以支援 Python/uv 執行環境轉發 ([affcf41](https://github.com/bluelovers/find-py/commit/affcf41d647e9a2efe40781ed5fa90baad511e33))
* **cli:** 新增 pip 子指令以支援參數轉發 ([c24f535](https://github.com/bluelovers/find-py/commit/c24f535b0e40836d8a6ef2f037ecd4a4bc569639))


### 📦　Code Refactoring

* **cli:** 抽象化子指令轉發邏輯以減少重複程式碼 ([c2a80f6](https://github.com/bluelovers/find-py/commit/c2a80f6e9dd015bf113d023fc447e4498c0b8dda))
* **cli:** 使用列舉型別優化指令判斷並優化 dry-run 提示 ([d03d29a](https://github.com/bluelovers/find-py/commit/d03d29a753ff8ace3c2b1e0ac658d8d56d8252e4))
* **cli:** 抽象化方案選擇邏輯至獨立模組 ([e9333ae](https://github.com/bluelovers/find-py/commit/e9333aee0d74a0112fa8cbd03e1c71bf85088261))


### 📚　Documentation

* **readme:** 更新說明文件以包含 run 子指令與參數說明 ([c91868b](https://github.com/bluelovers/find-py/commit/c91868bddd81674823602998ab5a466749b69401))


### 🛠　Build System

* update build ([4fe5067](https://github.com/bluelovers/find-py/commit/4fe506711f8389cae209d3d094343ff167f40d1d))



## [1.0.3](https://github.com/bluelovers/find-py/compare/find-py-cli@1.0.2...find-py-cli@1.0.3) (2026-12-16)



### 📚　Documentation

* **readme:** 更新輸出報告格式說明並修正搜尋路徑 ([2ad4e9e](https://github.com/bluelovers/find-py/commit/2ad4e9e1363bfc2bcd18aa20f057a2698af835ed))
* **readme:** 更新專案名稱為 find-py-cli 並修正匯入路徑 ([bc530c2](https://github.com/bluelovers/find-py/commit/bc530c25dbb2bd31728a1e33f5e4ba2a00e1747a))


### 🛠　Build System

* **package:** 新增 build 指令並在 preversion 階段加入編譯步驟 ([3cc63a3](https://github.com/bluelovers/find-py/commit/3cc63a309ad395b663865565cb712db2ea595995))



## 1.0.2 (2026-12-16)


### BREAKING CHANGES

* **cli:** 改進 CLI 輸出格式並優化路徑解析配置



### 🐛　Bug Fixes

* **cli:** 為 CLI 入口檔案新增 shebang 行 ([90db670](https://github.com/bluelovers/find-py/commit/90db670fa0cac6756625b4c5dff97648526ab6c7))
* **cli:** 優化 Python 偵測結果的輸出邏輯 ([fb30c3e](https://github.com/bluelovers/find-py/commit/fb30c3e202e24e758a4c15a2bdd944fb8fcf5a9f))


### ✨　Features

* 實作 python 與 uv 偵測工具 ([a4e440b](https://github.com/bluelovers/find-py/commit/a4e440befec55fead8dcfbc2c4aba83481b11e29))
* **lib:** 實作完整的 Python 與 uv 偵測引擎 ([ac589b0](https://github.com/bluelovers/find-py/commit/ac589b0e2003c8dd9d662f1da214aaede6cbb4c0))


### 📦　Code Refactoring

* **cli:** 改進 CLI 輸出格式並優化路徑解析配置 ([cc96837](https://github.com/bluelovers/find-py/commit/cc968371ff5ab5b8b98213123974f60804b99d4a))


### 💎　Styles

* **cli:** 調整 Python 檢測資訊的顯示格式 ([41319cf](https://github.com/bluelovers/find-py/commit/41319cfed82e2f9919b91dd89c333f4738ac91d7))


### 🛠　Build System

* **project:** 初始化專案基礎架構與開發環境配置 ([826b9bc](https://github.com/bluelovers/find-py/commit/826b9bcbab39a9214eabf96903548cdbd92698ce))


### ♻️　Chores

* **package:** 新增專案元數據與倉庫資訊 ([770d7a7](https://github.com/bluelovers/find-py/commit/770d7a79e05863a506a313757ed3cf05e183622c))
