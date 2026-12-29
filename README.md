# SnapBack & Cadence Studio（Apple Liquid Glass 离线双工坊）

- **主页入口**：https://userqzm.github.io/snapback-cadence-studio/
- **回神 SnapBack · 演奏家级练琴与专注系统**：https://userqzm.github.io/snapback-cadence-studio/piano.html
- **Cadence Studio · 听说读写全维度实战英文工坊**：https://userqzm.github.io/snapback-cadence-studio/cadence.html

## 核心特性
- **回神 SnapBack**：专注计时、5 秒回神门禁、物理建模原声节拍器（5 音色 + 琴房早期反射混响 + A440 音叉）、声学暗房（波形 + 动态张力 + **起音检测与局部 BPM 漂移曲线**）、免费 Gemini Helium 多模态听音练琴导师。
- **Cadence Studio**：38 篇精听 + 40 组连读盲测、24 个口语实战与即兴题卡、60 组升格、18 篇句法 X 光精读与分题写作、150 条 FSRS 默写卡组；神经真人声 **IndexedDB 本地零延迟缓存**；免费 Gemini Helium 多模态口语真声发音批改。
- **隐私与离线 PWA**：全部学习数据、录音与 TTS 缓存、可选 API Key 均仅保存在本地浏览器，零外部 CDN，内置 `sw.js` 离线缓存与 7 天未备份温和提醒，支持桌面端与 iPad/iPhone Safari「添加到主屏幕」。

## 模块化开发与自动化验证
```bash
# 从 src/ 编译生成 piano.html 与 cadence.html（含 node --check、静态 DOM ID 与防提示词泄漏校验）
python3 scripts/build.py

# 运行全功能 Playwright 端到端回归测试（含 TTS 缓存、多模态 WAV 编码、起音节奏漂移、PWA SW）
python3 scripts/verify.py
```
