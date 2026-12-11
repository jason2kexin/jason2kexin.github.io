# TACTICAL ARMORY // 純前端槍械與戰術知識庫（零伺服器依賴）

此版本專為**純前端離線瀏覽**設計，完全不需要安裝 Node.js、Python 或啟動任何本機伺服器。

## 使用方式

1. 將此壓縮檔解壓縮到任意資料夾。
2. 直接使用滑鼠**雙擊 `index.html`**（或拖進 Chrome / Edge / Safari 瀏覽器分頁），即可完整使用所有功能！

## 專案架構

```text
tactical-ballistics-wiki-standalone/
├── index.html              # 網站主頁面（直接雙擊開啟）
├── README.md               # 說明文件
├── css/
│   ├── theme.css           # 深色戰術配色與版面樣式
│   └── components.css      # 卡片、計算機、Canvas 畫布與測驗元件樣式
├── data/
│   ├── weapons.js          # 槍械資料庫（直接修改此檔即可新增槍枝）
│   └── tactics.js          # CQB 戰術文章與測驗題庫
└── js/
    └── app.js              # 所有互動邏輯、計算機公式與 Canvas 繪圖
```
