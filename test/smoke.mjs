// End-to-end check through a real MCP client over stdio.
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
const c = new Client({ name: "smoke", version: "1" });
await c.connect(new StdioClientTransport({ command: "node", args: ["src/index.js"] }));
const { tools } = await c.listTools();
console.log("TOOLS:", tools.map((t) => t.name).join(", "));
const show = async (name, args, n = 500) => {
  const r = await c.callTool({ name, arguments: args });
  console.log(`\n=== ${name} ${JSON.stringify(args)} error=${!!r.isError}\n` + r.content[0].text.slice(0, n));
};
await show("list_certifications", { filter: "free" }, 400);
await show("study_plan", { cert_id: "oracle-oci-ai-foundations", days: 5 }, 600);
await show("explain_term", { term: "RAG" }, 300);
await show("fetch_lesson", { url: "https://home.pearsonvue.com/x" }, 300);
await show("fetch_lesson", { url: "https://en.wikipedia.org/wiki/Retrieval-augmented_generation" }, 900);
await show("fetch_lesson", { url: "https://www.databricks.com/training/catalog/generative-ai-fundamentals-accreditation-1811" }, 600);
await show("practice_quiz", { text: "A large language model uses a transformer with attention. Temperature controls randomness.", count: 3 }, 300);
await c.close();
