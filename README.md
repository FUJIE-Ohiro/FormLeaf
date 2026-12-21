# FormLeaf · 轻填

A local-first Chrome extension for Chinese, Japanese and English web forms. Preview each suggestion, teach the extension a site-specific rule, and submit the form yourself. No account, AI service or backend required.

中国語・日本語・英語のフォーム入力を支援する Chrome 拡張機能です。入力前に内容を確認でき、送信は自分で行います。設定画面は中国語です。

**v0.2.0 · MIT**　[使用说明](使用说明.md) · [隐私与贡献](#隐私与贡献) · [License](LICENSE)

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
