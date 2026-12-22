# FormLeaf · 轻填

**让 AI 整理一次简历，之后填表时直接核对候选答案。**

把简历中愿意分享的部分交给你选择的 AI，生成中、日、英个人资料。导入一次后，轻填就能在本地匹配网页中的常用字段。你可以逐项检查、补充缺失信息，再点击填入，最后自行提交。

**[复制 AI 提示词](docs/AI-profile.md#复制给-ai)** · [查看虚构示例](examples/profile.example.json) · [下载扩展](https://github.com/FUJIE-Ohiro/FormLeaf/releases/download/v0.2.0/FormLeaf-v0.2.0.zip)

A local-first Chrome extension for Chinese, Japanese and English web forms. Preview each suggestion, teach the extension a site-specific rule, and submit the form yourself. No account, AI service or backend required.

Optional AI workflow — turn a redacted résumé into a reusable JSON profile with your preferred assistant. Import it once and review matching fields locally. FormLeaf does not call a model or send your résumé to one.

中国語・日本語・英語のフォーム入力を支援する Chrome 拡張機能です。入力前に内容を確認でき、送信は自分で行います。設定画面は中国語です。

お好みの AI で履歴書の必要な部分を JSON に整理しておけば、次回からは入力候補を確認し、不足分を補って使えます。拡張機能から AI にデータを送信することはありません。

**v0.2.0 · MIT**　[使用说明](使用说明.md) · [隐私与贡献](#隐私与贡献) · [License](LICENSE)

## 用 AI 准备资料

1. **整理一次**。用[提示词和字段说明](docs/AI-profile.md)让 AI 从你提供的资料中提取信息。比如把「兴趣爱好」「趣味」「Hobbies」设为同一个自定义字段的三种写法。
2. **核对后导入**。在「资料设置 → 导入与导出」选择 JSON，勾选要替换的语言。已有资料请先导出备份，所选版本的字段和网站规则会被整套替换。
3. **反复使用**。打开受支持的网页，核对姓名、学校、毕业年月和常用回答等候选内容。遇到不同的提问方式，可以手动指定字段并记住网站规则。

v0.2 通过 JSON 文件与外部 AI 配合，扩展无需配置 API 密钥。也可以跳过 AI，直接在本地录入资料。AI 工具能看到你主动提供的内容，请先删去敏感信息。

## 试用

下载并解压 [v0.2.0 源码包](https://github.com/FUJIE-Ohiro/FormLeaf/archive/refs/tags/v0.2.0.zip)。可直接打开 `FormLeaf-Demo.html`，用虚构资料体验三种表单。演示中的规则只在当前页面有效。

1. 在 Chrome 打开 `chrome://extensions/`，开启开发者模式。
2. 点击「加载已解压的扩展程序」，选择包含 `manifest.json` 的 **extension** 文件夹。无需构建或安装依赖。
3. 在「资料设置」中选择语言，保存常用信息。在可信的 HTTPS 表单上点击扩展，检查域名和预览，勾选后填入。

## v0.2 新功能

- **自定义字段**支持短文本、多行文本、数字、邮箱和网址。用 `个人特长 | 特技 | Special skills` 这样的别名匹配不同题目。
- **网站规则**可把「课后活动」指向已有的「个人特长」资料。手动选中资料、勾选「记住此网站的对应关系」并成功填入后生效。下次需要确认，题目有歧义时跳过。
- **资料备份**能导出三套资料和规则。导入前检查版本和字段，选择需要替换的语言。未选版本不变。

已支持假名、英文姓名、部分分段电话和邮编、毕业年月、常见原生下拉框。当前只处理主文档。复杂组件、内嵌框架、上传和办公文件不在本版支持范围内。样表测试无法代表真实网站的准确率。

## Privacy

Data stays in Chrome's local extension storage. The extension requests `activeTab`, `scripting` and `storage` with no permanent host permissions. Storage and exported JSON are plaintext. Backups may include personal details, site names and question labels. A website may read entries as soon as they are filled. Only use FormLeaf on trusted pages.

## 隐私与贡献

请只用虚构数据提交最小可复现表单，注明浏览器版本、预期和实际结果。不要提交真实简历、备份、带身份信息的网址或截图。使用前请阅读[数据和限制](使用说明.md#数据和限制)。

## Development

Use Node.js 22+ and a current desktop Chrome with support for extension testing. The extension itself uses plain JavaScript. Playwright is needed only for tests.

```sh
npm install
npm test
```

`node build.cjs` regenerates the offline demo. Run it after changes to the demo, form logic or styles. `test.cjs` checks the three sample forms and changed controls. `integration.cjs` uses disposable Chrome profiles, synthetic data and an intercepted example domain. Only a temporary test copy receives permission for that domain.

- `extension/schema.js` — label aliases and output formatting
- `extension/data.js` — profile validation, migration, backup and mapping logic
- `extension/page.js` — form discovery and write-time checks
- `extension/panel.js`, `popup.js`, `options.js` — preview, extension popup and profile editor

Released under the [MIT License](LICENSE).
