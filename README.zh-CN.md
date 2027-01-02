<img src="icon.png" alt="论文审查" width="84">

# 期刊论文审查助手

[English](README.md) · [62 项清单](CHECKLIST.md) · [审查示例](EXAMPLE.md) · [报告模板](REPORT.md)

同一篇作文修改后分数提高，足以说明学生能独立写好下一篇吗？这套 Skill 会追查研究问题、测量指标和结论之间缺少的证据，并给出可定位的修改建议。

**[免安装在线核验 DOI](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/)** · 每行一个公开 DOI，最多 20 条。浏览器直连 Crossref，标出重复项，结果可导出 CSV。

[自愿评价](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/feedback) · [公开统计看板](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/stats)

本地不自动上报。每次审查可自愿提交一次，评分和问题类别可跳过。网页工具默认关闭统计。仅保存每日汇总，不含用户标识、稿件和 DOI。数据可重复，不代表用户数或留存率。

**[免安装排版检查 · Check DOCX and PDF in your browser](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/layout)**

文件在浏览器内解析。支持检查中文表格单字落行、核对整份 PDF 页数及导出 TXT 报告。Word 默认分页设置不再报警。

## v2.3.0 · Word 与 PDF 排版检查

上传 Word 和同版 PDF 后，可以说「检查页数、附录、表格单字占行和图注分离，给出具体页码和改法」。有投稿系统合并稿时请单独注明。只有 Word 时仅核查结构。支持本地 Python 的客户端可运行[离线检查器](LAYOUT.md)，其他客户端按指南目检。

## 参考文献核验

[本地安装](SETUP.md) · [工具参数](MCP.md)。网页直接查询 Crossref，本地工具可比对书目字段。

## ChatGPT 桌面端安装

**[下载完整技能 ZIP 包](https://github.com/yangfan135/academic-paper-auditor/releases/download/v2.3.0/academic-paper-auditor-v2.3.0.zip)** · [ChatGPT Skills](https://chatgpt.com/skills) · [Release](https://github.com/yangfan135/academic-paper-auditor/releases/tag/v2.3.0)

在「插件 → 技能 → 已安装」中搜索 **academic paper auditor**。如果尚未安装，选择「添加技能 → 从电脑上传」，直接选择 ZIP，无需解压。扫描通过后，在新对话中上传稿件并要求审查。独立安装包无需连接 Agensi 或提供 API 密钥。

### 用 Find Skill 查找

> 请查找 GitHub 上 yangfan135 发布的期刊论文审查助手（论文检查助手，Academic Paper Auditor），用于 ChatGPT 桌面端。先检查是否已安装。如未安装，请找到完整 ZIP 包并帮我安装到 ChatGPT 的个人技能中。

可先查看[技能说明](SKILL.md)和[62 项检查清单](CHECKLIST.md)。安装包同时包含报告模板和示例。Claude Code 等其他工具的安装方法见下文。

## 安装

如果你的代理支持 Skills CLI，可运行以下命令安装。

```sh
npx skills add yangfan135/academic-paper-auditor
```

在项目根目录运行以下命令。Codex 和 Gemini CLI 可使用这个目录。

```sh
git clone https://github.com/yangfan135/academic-paper-auditor.git .agents/skills/academic-paper-auditor
```

Claude Code 用户将命令末尾的目标目录换为 `.claude/skills/academic-paper-auditor`。也可以从 GitHub 的 Code 菜单下载 ZIP，解压后将文件夹改名为 `academic-paper-auditor`，放入对应的技能目录。确保文件夹内直接包含 SKILL.md 和配套文件。新开会话，私下提供论文即可使用。

## 使用示例

- **快速审查**　用 academic-paper-auditor 找出这篇论文最影响投稿的几个问题。
- **全面审查**　按 62 项清单检查全文，尚未选刊，请用中文报告。
- **专项审查**　逐条核对参考文献是否支持正文观点，标出原文位置。
- **模拟同行评审**　从审稿人角度指出最有力的反对意见，说明哪些证据可以回应。
- **修订复查**　对照上轮报告和新旧稿件，按原编号复查，列出尚未解决的问题。

## 如何理解结果

涉及期刊要求时，未给出刊名会询问一次。尚未选刊或不愿提供时，跳过期刊专属要求，继续检查通用问题。每项记录为通过、需修改、待核实、不适用或已跳过。问题按影响分为致命、重大、一般和可选优化。

清单覆盖选题、贡献、理论、方法、伦理、结果、逻辑、表达、引文和投稿终检。请提供 PDF 以检查页数、单字占行和图表布局。原文查阅、数据复算和页面检查取决于所用工具及可用材料。仅凭文风无法认定 AI 使用。

公开反馈请使用虚构示例，避免上传未发表稿件与个人数据。

[MIT License](LICENSE)
