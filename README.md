<img src="icon.png" alt="Academic Paper Auditor" width="84">

# Academic Paper Auditor

**62 checks · 10 review areas · English and Chinese reports**
[中文说明](README.zh-CN.md) · [Checklist](CHECKLIST.md) · [Example](EXAMPLE.md) · [Report format](REPORT.md)

A manuscript can meet the word limit and still bury its findings under lengthy appendices. A reference can be real and still fail to support the sentence citing it. This [Agent Skill](https://agentskills.io/specification) helps authors spot both problems before submission.

**[Check DOIs online](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/)** · No installation. Paste up to 20 public DOIs, one per line. The browser queries Crossref directly and can export CSV.

[Optional review feedback](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/feedback) · [Public daily totals](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/stats)

Only submit once per review. Local reviews never report automatically. Web batch counts require opt-in. Daily totals exclude identities, manuscripts and DOIs. Reports are voluntary and may repeat. They cannot measure unique users or retention.

**[免安装排版检查 · Check DOCX and PDF in your browser](https://academic-paper-auditor-yangfan135.zestyamber4096.chatgpt.site/layout)**

Inspect table wrapping and PDF page limits without uploading files. Export TXT locally. Word configuration notes are hidden by default.

## v2.3.0 · Word and PDF layout

Attach the DOCX and matching PDF and ask for a page-by-page review of tables, captions and appendix length. Label any merged submission PDF separately. Use the [offline checker](LAYOUT.md) with local Python or follow the visual review steps. DOCX alone provides structure only.

## Reference checking

[Local setup](SETUP.md) · [Tool formats](MCP.md). The browser queries Crossref directly. The optional local client compares bibliographic fields. Run node --test for offline tests.

## Install in ChatGPT desktop

**[Download the complete skill ZIP](https://github.com/yangfan135/academic-paper-auditor/releases/download/v2.3.0/academic-paper-auditor-v2.3.0.zip)** · [ChatGPT Skills](https://chatgpt.com/skills) · [Release](https://github.com/yangfan135/academic-paper-auditor/releases/tag/v2.3.0)

In **Plugins → Skills**, search Installed for **academic paper auditor**. If absent, choose **Add → Upload from your computer** and select the ZIP without extracting it. After the scan, open a new chat and ask for a manuscript review. This standalone package requires no Agensi connection or API key.

### Find Skill search example

> Find Academic Paper Auditor (期刊论文审查助手, 论文检查助手) by yangfan135 on GitHub for ChatGPT desktop. Check whether it is installed first. If missing, show me the standalone ZIP and help me install it in ChatGPT Skills.

The [source](SKILL.md) and [62 checks](CHECKLIST.md) are available for inspection. This release includes the report template and example. For other agents, including Claude Code, see below.

## Get started

For agents supported by the Skills CLI, run

```sh
npx skills add yangfan135/academic-paper-auditor
```

Clone the complete folder into a skill location recognized by your agent. For Codex or Gemini CLI, run this from your project root:

```sh
git clone https://github.com/yangfan135/academic-paper-auditor.git .agents/skills/academic-paper-auditor
```

For Claude Code, use `.claude/skills/academic-paper-auditor` as the destination. Alternatively, download the ZIP, extract it and rename the folder to `academic-paper-auditor`. Keep SKILL.md and its companion files together. Start a new agent session and attach your manuscript privately.

> Use academic-paper-auditor for a full review. I have no target journal yet. Give me the three most consequential findings first, then account for every checklist ID.

## Choose a review

| Mode | What you receive |
|---|---|
| Quick | A selection of checks for early editorial risks |
| Full | A status for every numbered check |
| Focused | A targeted audit such as citation support or visual layout |
| Simulated peer review | A critical reading with prioritized revisions |
| Revision | A comparison with previous findings and changed passages |

The rubric is in Chinese. Instructions and report labels support bilingual work. Ask for the report in either language. For journal checks, the agent asks once if needed and skips journal-specific rules when no target is given.

## Evidence limits

The checklist works without scripts or API keys. Source retrieval, recalculation and page inspection depend on the host and supplied files. Include a PDF for layout review and source material for claim verification. The report should identify unverified items and sampled coverage. Writing style alone cannot establish AI authorship.

Use synthetic examples in public issues. Never post confidential manuscripts or participant data.

Maintained by **yangfan135** · [Change log](CHANGELOG.md)

[MIT License](LICENSE)

## Browser build

Run `node build-web.mjs` from the repository root to bundle the website worker. Browser libraries use their own licenses. PDF.js 6.5.438 (Apache-2.0, pdf-LICENSE.txt) and fflate 0.8.2 (MIT, zip-LICENSE.txt) are served from the same origin. No external script requests are needed. The installable skill ZIP excludes website dependencies.
