# Acme Cloud Integrations

Acme Cloud ships with native connectors for Google Drive, Notion, Confluence, Slack, GitHub, Linear, and Amazon S3. New connectors are released roughly every six weeks based on customer voting in the public roadmap.

For sources without a native connector, customers can push content directly via the `/v1/documents` REST endpoint or stream events through the webhook ingestion URL. Both methods accept plain text, Markdown, HTML, and PDF up to 25 MB per document. Files larger than 25 MB must be uploaded as multipart blobs to the dedicated bulk endpoint.

On the output side, Acme Cloud exposes a streaming chat API compatible with the OpenAI Chat Completions schema, so existing client libraries work without modification. A typed TypeScript SDK and a Python SDK are published on npm and PyPI respectively, and both ship with first-class support for citations: every assistant response includes a `citations` array referencing the retrieved chunk IDs used to compose the answer.
