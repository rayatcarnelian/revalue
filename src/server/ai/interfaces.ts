import "server-only";

/**
 * Provider-independent AI role definitions for Yes Sales (Section 12).
 *
 * Foundation policy:
 *  - No paid API credentials are required or invoked in local operation.
 *  - Deterministic rules, templates and CSV research imports run first.
 *  - Consequential actions ALWAYS require explicit human founder approval.
 */

export type LogicalAgentRole =
  | "buyer-intelligence"
  | "seller-intelligence"
  | "asset-specialist"
  | "pricing-analyst"
  | "matching-agent"
  | "sales-assistant"
  | "follow-up-coordinator"
  | "operations-coordinator"
  | "finance-analyst"
  | "quality-reviewer";

export type ConsequentialAction =
  | "external-message"
  | "binding-quotation"
  | "contract"
  | "payment"
  | "commercial-commitment"
  | "public-listing-publish";

export const MANDATORY_HUMAN_APPROVAL_ACTIONS: readonly ConsequentialAction[] = [
  "external-message",
  "binding-quotation",
  "contract",
  "payment",
  "commercial-commitment",
  "public-listing-publish",
] as const;

export interface AiProviderAdapter {
  readonly providerId: "none-deterministic" | "gemini-future" | "openai-future" | "xai-future";
  readonly isLiveIntegration: boolean;
  readonly requiresCredentials: boolean;
}

export const localDeterministicAdapter: AiProviderAdapter = {
  providerId: "none-deterministic",
  isLiveIntegration: false,
  requiresCredentials: false,
};
