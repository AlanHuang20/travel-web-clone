# ONLYONE TRAVEL - 旅遊形象官網練習專案

歡迎開始您的網頁開發練習！這個專案是根據您看到的頂級旅遊形象網站（滿版背景影片 + 深色低奢質感）所打造的練習範本。

---

## 📁 專案檔案結構

專案路徑：`C:\Users\葉文煌\.gemini\antigravity\scratch\travel-website\`

- **`index.html`**：網頁骨架。包含導覽列、全版 Hero 影片橫幅、深色遮罩、精選行程卡片、頁尾。
- **`style.css`**：視覺樣式。包含深色奢華配色、影片 `object-fit: cover` 填滿技巧、毛玻璃質感、卡片懸停動效與 RWD 手機版適配。
- **`script.js`**：網頁互動。包含頁面滾動時導覽列變色、手機版漢堡選單開關。

---

## 🚀 如何立即預覽成果？

1. 打開檔案總管，前往：
   `C:\Users\葉文煌\.gemini\antigravity\scratch\travel-website`
2. **直接按兩下 `index.html`**，它就會在您的預設瀏覽器（如 Chrome / Edge）中打開！
3. 若您有安裝 VS Code，也可以右鍵點擊選擇「Open with Live Server」進行即時預覽。

---

## 🎯 建議練習任務（Step by Step）

### 練習 1：更換成您自己喜歡的影片或 YouTube
- **方法 A（原生影片檔案）**：
  打開 `index.html` 第 40 行，把 `<source src="...">` 的網址換成您自己的 `.mp4` 影片連結或本地檔案（如 `video/my-video.mp4`）。
- **方法 B（嵌入 YouTube）**：
  打開 `index.html` 第 45 行附近的註解，把 `<video>` 換成 `<iframe>`，並把 YouTube 影片 ID 換成您喜歡的影片！記得留意參數 `autoplay=1&mute=1&loop=1`。

### 練習 2：修改主題配色
- 打開 `style.css` 最上方的 `:root` 區塊：
  - 將 `--color-gold: #cfa875;` 改為您喜歡的顏色（例如海島藍 `#38bdf8` 或翡翠綠 `#10b981`）。
  - 儲存後重新整理瀏覽器，看看整個網站氛圍如何改變！

### 練習 3：調整背景影片遮罩的濃淡
- 打開 `style.css` 中的 `.hero-overlay`：
  - 調整 `background: linear-gradient(...)` 裡面的透明度值（例如從 `0.7` 改成 `0.3`），看看影片變亮時，白色的文字是不是比較難看清？這能幫助您體會「遮罩層」對文字可讀性的重要性。

### 練習 4：新增一個旅遊行程卡片
- 在 `index.html` 的 `.tours-grid` 內，複製其中一個 `<article class="tour-card">...</article>`，換上您喜歡的景點照片、標題與價格，練習卡片排版。

---

祝您練習順利！如果有任何語法或排版疑問，隨時提出來我們一起修改！
