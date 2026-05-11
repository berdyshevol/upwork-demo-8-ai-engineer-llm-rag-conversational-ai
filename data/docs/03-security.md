# Acme Cloud Security

Acme Cloud is SOC 2 Type II certified and undergoes annual third-party penetration testing. Audit reports are available under NDA from the customer success team.

All data is encrypted in transit with TLS 1.3 and at rest with AES-256. Embeddings and chunked documents are stored in customer-isolated namespaces in our managed vector database; cross-tenant queries are structurally impossible due to namespace-scoped credentials.

API keys are scoped per workspace and can be rotated at any time from the workspace settings page. Enterprise customers can additionally enforce IP allowlists and mandatory short-lived OAuth tokens via their identity provider. Acme Cloud does not train any model on customer data, and customer content is not shared with model providers beyond the inference request itself. Audit logs of every chat query, retrieval call, and configuration change are retained for 90 days on the Team plan and 365 days on Enterprise.
