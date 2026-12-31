# For human administrators only · 仅供管理员阅读

Private hosted service: the owner connects Academic Paper Auditor under ChatGPT personal plugins. Access is separate from the public package. The worker in cloud.mjs requires an authenticated gateway that strips spoofed identity headers, supplies oai-authenticated-user-id, enforces access and rate limits, and protects POST /mcp. Never expose the raw worker on a public route. No account-specific address or credentials are bundled.

云端版通过受保护的 ChatGPT 个人插件连接。公开下载包不授予私人实例访问权。自行托管必须使用身份网关、限流及受保护的 POST /mcp 路由，禁止直接暴露原始 Worker。

# Academic Paper Auditor 2.0 · Crossref

## 中文

保留原有 62 项审查。可选工具 `audit_references` 使用本地 Node.js 进程，通过标准输入输出（stdio）与支持该方式的 MCP 客户端通信。只上传 Skill ZIP 不会启动此工具。无需购买 API 额度。未连接工具仍可使用原有审查流程。

1. 从 [GitHub Releases](https://github.com/yangfan135/academic-paper-auditor/releases) 下载 v2.1.0 源码 ZIP，解压到固定目录。安装 Node.js 22.14+ 或 24 LTS，确认终端中 `node -v` 可用。
2. 把下面的配置合并进客户端的 MCP 设置，保留已有服务器，并将路径替换为解压后的实际绝对路径。Windows 可用正斜杠。若客户端要求单独填写，命令填 node，参数填脚本绝对路径。
3. 重启客户端，确认工具列表中出现 audit_references。用下方示例验证，第一条应匹配，第二条题名和年份应提示复核。仅支持远程 URL 的客户端无法使用本地 stdio。
4. 使用示例：“请按原编号核对文末参考文献。只联网查询已发表文献的 DOI，列出差异、未核实项和来源。另行检查原文能否支持引用观点。”

## English

Extract the v2.1.0 source archive. Install Node.js 22.14+ or 24 LTS. Merge this entry into a local stdio MCP client, substituting the absolute script path. Restart and check for `audit_references`. No npm packages or API keys required. A standalone skill import does not run the server. URL-only clients cannot run this local version.

```json
{
  "mcpServers": {
    "academic-paper-auditor": {
      "command": "node",
      "args": ["C:/Tools/academic-paper-auditor/auditor.mjs"]
    }
  }
}
```
