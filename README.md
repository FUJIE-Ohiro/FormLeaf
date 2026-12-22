# FormLeaf · 轻填

**把常用资料整理一次，填中文、日文和英文表单时逐项核对。** 轻填是一个开源 Chrome 扩展。你可以自己录入资料，也可以让常用的 AI 把简历整理成 JSON，再导入轻填。匹配在本机完成，只有你点击「填入」后才会写入所选内容，最后由你提交。

**[下载 v0.3.0 安装包](https://github.com/FUJIE-Ohiro/FormLeaf/releases/download/v0.3.0/FormLeaf-v0.3.0.zip)** · [版本说明](https://github.com/FUJIE-Ohiro/FormLeaf/releases/tag/v0.3.0) · [复制 AI 提示词](docs/AI-profile.md#复制给-ai) · [三语示例](examples/profile.example.json) · [使用说明](使用说明.md) · [MIT](LICENSE)

**English**　A local-first Chrome form filler for Chinese, Japanese and English. Import a profile prepared by your preferred AI or enter it yourself. Review the suggested values, fill selected fields, then submit the form yourself. The interface is in Chinese.

**日本語**　中国語・日本語・英語のフォーム入力を支援する Chrome 拡張機能です。履歴書や ES の回答を登録しておくと、設問や字数に応じて候補を表示します。内容を確認し、送信はご自身で行ってください。操作画面は中国語です。

![离线演示中的日本网申表单和轻填预览。使用虚构资料，17 个空栏中默认勾选了 15 个。](docs/preview.png)

## 安装与升级

1. 解压 [FormLeaf-v0.3.0.zip](https://github.com/FUJIE-Ohiro/FormLeaf/releases/download/v0.3.0/FormLeaf-v0.3.0.zip)，保留解压目录。想先试用，可以直接打开 `FormLeaf-Demo.html`，用虚构资料体验三种表单。
2. 在 Chrome 打开 `chrome://extensions/`，启用「开发者模式」，点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的 **extension** 文件夹。
3. 打开「资料设置」，选择语言并保存资料。在可信的 HTTPS 表单页面点击轻填，核对域名、资料版本和勾选项，再点「填入」。保持弹窗打开，等核对结果出现后检查网页。

**升级旧版**　先导出 JSON 备份。将新版 `extension` 的内容复制到原安装目录，在扩展管理页点击「重新加载」。请保留原路径，不要卸载旧扩展，以免丢失本地资料。

## v0.3.0 有哪些改进

| 表单场景 | 轻填如何处理 |
| --- | --- |
| 日本公司的新卒网申 | 识别表格行标题，拆分平假名、邮编和电话，按题目组合学校、院系和专业。 |
| 日文 ES 有不同字数要求 | 分别保存「自己PR（200字）」和「自己PR（400字）」，按题目和长度推荐合适的版本。长文由你勾选，超长时不会截断。 |
| 中文报名与英文申请 | 识别「3、您的姓名」「ZIP / Postal code」等写法。教育经历中的结束年份可对应毕业年。 |
| 学校、学位等搜索框 | 勾选后尝试选择唯一同名选项。重名、未加载或无法确认时提示手动选择。 |
| 网页重绘或清空内容 | 写入后再次读取，列出未保留或未确认的项目。资料设置也修复了连续保存时误报冲突的问题。 |

### 8 个公开表单的复测

用独立 Chrome 加载招聘、会议报名和测试表单，断网后使用虚构资料填写，未提交。按输入框计数，分段邮编和电话的每一栏单独计算。

| 上一版默认勾选后写入 | v0.3.0 默认勾选后写入 | 另行勾选后写入 | 未确认而跳过的搜索框 |
| ---: | ---: | ---: | ---: |
| 29 | 64 | 11 | 4 |

这组数字只反映上述样本。Greenhouse 页面加载完成后有 6 栏保留了填入值，加载过程中曾出现重置。断网时无法验证城市、学校、学位和专业的远程搜索。网站仍可能稍后重新校验，请在提交前复核。

## 用 AI 准备资料

1. 按[提示词和字段说明](docs/AI-profile.md)把愿意分享的简历片段交给你选择的 AI，生成所需语言的 JSON。姓名读音、学校正式名称和毕业年月请自行核实。
2. 对照[虚构示例](examples/profile.example.json)检查文件。进入「资料设置 → 导入与导出」，选择备份文件。**导入会整套替换所选语言的资料和网站规则**，已有资料请先导出备份。
3. 遇到不同问法，可以给自定义字段设置别名，例如 `个人特长 | 特技 | Special skills`。也可以手动指定资料并勾选「记住此网站的对应关系」。下次仍需确认。

轻填不调用 AI，也无需 API 密钥。外部 AI 会收到你主动发送的内容。建议先移除敏感信息，手机号和住址可在导入后于本机补全。

## 隐私与贡献

扩展仅使用 `activeTab`、`scripting` 和 `storage` 权限，无常驻网站授权。资料保存在 Chrome 本地扩展存储中，备份为明文。网站在提交前就可能读取输入内容，包括搜索词。

当前只处理主文档，暂不支持内嵌框架、文件上传、PDF 或 Office 文件。报告问题时请附上浏览器版本、预期和实际结果，只使用虚构数据。不要上传真实简历、备份或含个人信息的截图。详见[数据和限制](使用说明.md#数据和限制)。

## Development

Use Node.js 22+ and a current desktop Chrome with support for extension testing. The extension itself uses plain JavaScript. Playwright is needed only for tests.

```sh
npm install
npm test
```

`node build.cjs` regenerates the offline demo. Run it after changes to the demo, form logic or styles. `test.cjs` checks the three sample forms and changed controls. `integration.cjs` uses disposable Chrome profiles, synthetic data and an intercepted example domain. Only a temporary test copy receives permission for that domain. `advanced.cjs` covers localized labels, Japanese essay variants, split fields, searchable lists and delayed validation.

- `extension/schema.js` — label aliases and output formatting
- `extension/data.js` — profile validation, migration, backup and mapping logic
- `extension/page.js` — form discovery and write-time checks
- `extension/panel.js`, `popup.js`, `options.js` — preview, extension popup and profile editor

Released under the [MIT License](LICENSE).
