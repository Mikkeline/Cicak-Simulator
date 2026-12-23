# Cicak Stories · 壁虎日常
解压后，双击 dist/Cicak-Stories.html 可离线玩。网页版入口为 dist/index.html。无需 npm install。
操作：WASD 移动，拖动镜头，滚轮缩放，R 复位，C 切换视角。F 上墙、落地，A/D 沿门框转弯。M 选门牌，或走到车棚铁闸按 E。空格抓虫，E 听八卦，J 推理，Q 叫声，T 断尾。
三户使用同一排屋基本结构，分别加载。门牌 12 住 Mei 和 Lin，14 住 Aina 和 Oliver，16 住 Ravi。存档留在当前浏览器。

## GitHub Pages
将解压后的内容放在仓库根目录，包含 index.html、dist 和 .nojekyll。选择 Settings → Pages → Deploy from a branch → main → / (root)。根入口会跳转到 dist/。仅在愿意公开内容时启用。不要提交密钥。
每次编辑 dist 下的源代码后运行 node build.mjs 生成独立 HTML 和音频清单。用 npm run check 和 node check-game.mjs 检查逻辑。没有外部依赖。

## 六晚八卦
每晚到三户人家收集带 ✧ 的线索。打开手帐答对问题，解锁当晚居民群聊。之后可以在手帐回看，字幕跟随所选语言。旧存档会保留原来的案件进度。
在语言与设置中点开「角色口音与试听」试听本集对白。听八卦时点「重听」，也可以在手帐重播已经收集的线索。设备可用声线随系统和浏览器而异。

## 对白
voice-lines.tsv 含角色、语言、文件名、原文。当前没有打包录音。将每一句单独录为 MP3，按表命名，放进 dist/audio/，运行 node build.mjs，提交音频和更新的 manifest.json。也可直接编辑清单，例如 ["mei-1.mp3","ravi-2.mp3"]。网页版在触发对应对白时才加载文件。声音无需 Git LFS。
离线版在语言与设置中批量选择同名音频。支持 mp3、wav、ogg、m4a，实际解码取决于浏览器。可用时存入 IndexedDB。原版五个多段 WAV 也按文件名、大小和原定时长匹配，分段未试听。录音缺失时使用设备语音。浏览器没有匹配语言时保留字幕。

检查范围为模拟环境中的游戏逻辑，未验证实际帧率、画面、音色或线上部署。
