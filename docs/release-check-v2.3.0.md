# v2.3.0 发布检查

2026-12-18，Windows x64，GitHub Releases：Cryptocxf/ganshale。

- npm run build、npm run lint 通过。保留打包分块体积提醒。
- 日常回归通过：test-daily-ai-usage、test-daily-catchup、test-timing、test-window-recorder、test-foreground-sampler；小镇回归通过：test-work-city-resolution、temporal、month、district、capture。
- 隔离 Electron 验证每日工作台、列车、待办历史筛选和跨年、勾选后状态同步、空列表、日月切换、主题、缩放、缓存、带水印下载。使用模拟记录，未调用实际模型。
- 现有测试通过不代表已修复月页总数、环比和 AI 调度问题，已知限制见 release-v2.3.0.md。
- npm audit --omit=dev：安装依赖树仍有 3 个严重、6 个高危、13 个中危报告（含传递项）。未升级或强制降级依赖。打包排除了不用于客户端的原生编译工具、压缩库和服务端 Excel 模块；检查 app.asar 确认 cross-spawn、foreground-child、glob、tar、node-gyp、cacache、unzipper 和独立 exceljs 目录不存在。保留 active-win 及其运行所需的 node-pre-gyp、前端 ExcelJS 浏览器产物，不能视为依赖风险已清零。
- 使用独立目录 release/v2.3.0-2026-12-18 打包，未终止用户客户端。隔离加载包内 active-win、nodemailer、electron-updater、每日视图、待办入口和浏览器 ExcelJS 写入测试通过。
- verify-release.cjs 通过：源码一致性、产品版本、所需素材、私有目录、凭据扫描、blockmap 和 latest.yml SHA512。EXE 大小 152944534 字节，SHA256 为 db5061678fb64a5a7fe5f4bc51833b7f9cbc8261a1179fef0e2dffed8cfad0a8。
- 未代码签名，未覆盖安装用户客户端；真实升级及升级后历史数据未实机验收。
