# 校園版卡卡頌（3D 網頁版）
Flask + Three.js（r128，CDN）。2 人輪流，6×4 校園棋盤，24 張板塊（15 建築＋9 土地），每人 6 隻米寶。

## 本機啟動（Windows + Chrome）
```
python -m venv venv && venv\Scripts\activate
pip install -r requirements.txt
python app.py        # 開啟 http://127.0.0.1:5000
```
需連網載入 Three.js CDN。測試：`python -m unittest discover tests`

## Render 部署
連接 Git 倉庫，使用 `render.yaml`（或 Build: `pip install -r requirements.txt`、Start: `gunicorn app:app --workers 1 --threads 4`）。**必須單一 worker**（遊戲狀態存於記憶體，全站共用一局）。

## 操作
抽牌 → 旋轉（R）→ 點綠色格子放置 → 建築板塊可點粉紅圈或按鈕決定放／不放米寶（**按鈕即結束回合並換手**）。無合法位置時按「放棄此牌」或 q。滑鼠可平移、縮放、旋轉視角。

## 規則決策（第 5 點待核對差異）
- 接壤：沿用原程式（土地接土地、切口接同切口）；同一建築新板塊必須由切口接上。
- 計分：終局統一結算，米寶多者得 3 分；不收回米寶。報告寫的「佔 2 片以上板塊」與程式「米寶數較多」不同，目前以程式／需求文件為準（`Game.score()` 為單一修改點）。
- 哭聲、音效皆以 WebAudio 合成，無外部音檔。
- 原始檔案：原 Python 程式與報告 PDF 請另行保留於 `original/`（本次未代為複製）。
