<img src="icon.png" alt="论文审查" width="84">

# 期刊论文审查助手

[English](README.md) · [62 项清单](CHECKLIST.md) · [审查示例](EXAMPLE.md) · [报告模板](REPORT.md)

同一篇作文修改后分数提高，足以说明学生能独立写好下一篇吗？这套 Skill 会追查研究问题、测量指标和结论之间缺少的证据，并给出可定位的修改建议。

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
