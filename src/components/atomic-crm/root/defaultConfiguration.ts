import type { ConfigurationContextValue } from "./ConfigurationContext";
// Import the logos as module assets so Vite resolves their URL relative to the
// JS chunk (import.meta.url), not the current route. A plain "./logos/..." path
// breaks on nested routes like /oauth/consent and under a deployment sub-path.
import darkModeLogo from "./logos/logo_atomic_crm_dark.svg";
import lightModeLogo from "./logos/logo_atomic_crm_light.svg";

export const defaultDarkModeLogo = darkModeLogo;
export const defaultLightModeLogo = lightModeLogo;

export const defaultCurrency = "USD";

export const defaultTitle = "Atomic CRM";

export const defaultCompanySectors = [
  { value: "communication-services", label: "Communication Services" },
  { value: "consumer-discretionary", label: "Consumer Discretionary" },
  { value: "consumer-staples", label: "Consumer Staples" },
  { value: "energy", label: "Energy" },
  { value: "financials", label: "Financials" },
  { value: "health-care", label: "Health Care" },
  { value: "industrials", label: "Industrials" },
  { value: "information-technology", label: "Information Technology" },
  { value: "materials", label: "Materials" },
  { value: "real-estate", label: "Real Estate" },
  { value: "utilities", label: "Utilities" },
];

// Real estate sales funnel. Some steps repeat (a lead may need several rounds
// of conversation and options), so they get their own numbered stage.
export const defaultDealStages = [
  { value: "incoming-leads", label: "Leads entrantes" },
  { value: "first-contact", label: "Contacto inicial y envío de opciones" },
  { value: "conversation-1", label: "Responde, conversa, consulta" },
  { value: "more-options-1", label: "Envío de otras opciones" },
  { value: "conversation-2", label: "Responde, conversa, consulta (2)" },
  { value: "more-options-2", label: "Envío de otras opciones (2)" },
  { value: "visit", label: "Visita" },
  { value: "follow-up", label: "Seguimiento" },
  { value: "more-options-3", label: "Envío de más opciones" },
  { value: "negotiation", label: "Negociación" },
  { value: "cooling", label: "Enfría" },
  { value: "closed", label: "Cierra" },
];

export const defaultDealPipelineStatuses = ["closed"];

export const defaultDealCategories = [
  { value: "other", label: "Otra" },
  { value: "copywriting", label: "Redacción" },
  { value: "print-project", label: "Impresión" },
  { value: "ui-design", label: "Diseño de interfaz" },
  { value: "website-design", label: "Diseño web" },
];

export const defaultNoteStatuses = [
  { value: "cold", label: "Frío", color: "#7dbde8" },
  { value: "warm", label: "Tibio", color: "#e8cb7d" },
  { value: "hot", label: "Caliente", color: "#e88b7d" },
  { value: "in-contract", label: "En contrato", color: "#a4e87d" },
];

export const defaultTaskTypes = [
  { value: "none", label: "Ninguno" },
  { value: "email", label: "Email" },
  { value: "demo", label: "Visita" },
  { value: "lunch", label: "Almuerzo" },
  { value: "meeting", label: "Reunión" },
  { value: "follow-up", label: "Seguimiento" },
  { value: "thank-you", label: "Agradecimiento" },
  { value: "ship", label: "Envío" },
  { value: "call", label: "Llamada" },
];

export const defaultConfiguration: ConfigurationContextValue = {
  companySectors: defaultCompanySectors,
  currency: defaultCurrency,
  dealCategories: defaultDealCategories,
  dealPipelineStatuses: defaultDealPipelineStatuses,
  dealStages: defaultDealStages,
  noteStatuses: defaultNoteStatuses,
  taskTypes: defaultTaskTypes,
  title: defaultTitle,
  darkModeLogo: defaultDarkModeLogo,
  lightModeLogo: defaultLightModeLogo,
};
