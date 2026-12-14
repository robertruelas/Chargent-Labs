// The packages featured on the site. Add a new Labs package by appending to this list.
// installId is the package version ID (starts with 04t). Leave it empty until the package is ready;
// the site then marks it "Coming soon" and shows no install buttons.

export type Illustration = "ledger" | "invoice" | "action" | "migration" | "flow" | "templates";

export interface LabPackage {
  id: string;
  /** URL segment for the package's page: #/packages/<slug> */
  slug: string;
  name: string;
  /** Short label for the home page hexagon graphic */
  shortName: string;
  tagline: string;
  summary: string;
  highlights: string[];
  worksWith: string[];
  goodFor: string;
  illustration: Illustration;
  installId: string;
  docsUrl: string;
}

export const packages: LabPackage[] = [
  {
    id: "LAB-001",
    slug: "accounting-seed-integration",
    name: "Accounting Seed Integration for Opportunities",
    shortName: "Accounting Seed",
    tagline: "Get Chargent payments on your Opportunities into your Accounting Seed ledger.",
    summary:
      "Built for orgs that sell and bill on Opportunities. It connects the Chargent payments collected against an Opportunity to Accounting Seed, so they show up where finance closes the books, without re-keying them.",
    highlights: [
      "Works from the Opportunity: payments collected with Chargent on an Opportunity flow to Accounting Seed",
      "Maps successful Chargent transactions to Accounting Seed records",
      "Keeps billing and payment status in step across both apps",
      "Cuts the manual reconciliation between collections and accounting",
    ],
    worksWith: ["Chargent", "Accounting Seed", "Opportunities"],
    goodFor:
      "Finance teams that collect with Chargent on Opportunities and close the books in Accounting Seed.",
    illustration: "ledger",
    installId: "04tKa000001Sj1q",
    docsUrl: "",
  },
  {
    id: "LAB-002",
    slug: "pdf-invoices-for-opportunities",
    name: "PDF Invoices for Opportunities",
    shortName: "PDF Invoices",
    tagline: "Turn an Opportunity into a clean PDF invoice in one click.",
    summary:
      "Generates a PDF invoice from an Opportunity and its products, so sales and billing teams can send a professional invoice straight from Salesforce.",
    highlights: [
      "Builds the invoice from the Opportunity and its line items",
      "Saves the PDF back to the record for a clear audit trail",
      "Unmanaged, so you can restyle the template to match your brand",
    ],
    worksWith: ["Chargent", "Opportunities"],
    goodFor: "Teams that sell on Opportunities and need an invoice before the payment is collected.",
    illustration: "invoice",
    installId: "",
    docsUrl: "",
  },
  {
    id: "LAB-003",
    slug: "payment-sales-action",
    name: "Chargent Payment Sales Action",
    shortName: "Sales Action",
    tagline: "Take a payment from a Salesforce action using the Chargent Order ID.",
    summary:
      "Adds a Salesforce action that finds a Chargent Order by its Order ID and charges it, so reps can collect a payment without leaving the record they're working on.",
    highlights: [
      "Looks up the Chargent Order from its Order ID",
      "Charges the order from an action on the record",
      "Writes the transaction result back to the Chargent Order",
    ],
    worksWith: ["Chargent", "Chargent Orders"],
    goodFor: "Sales and service teams that take payments while they work a record.",
    illustration: "action",
    installId: "",
    docsUrl: "",
  },
  {
    id: "LAB-004",
    slug: "payment-data-migration",
    name: "Payment Data Migration",
    shortName: "Data Migration",
    tagline: "Bring your existing payment records into Chargent.",
    summary:
      "Helps you move orders, transactions and payment history from another payment app or gateway into Chargent, so your records stay complete after you switch.",
    highlights: [
      "Maps records from your current payment app to Chargent objects",
      "Loads in batches so large histories stay within Salesforce limits",
      "Lists every record that couldn't be moved so you can fix and retry it",
    ],
    worksWith: ["Chargent", "Salesforce data"],
    goodFor: "Teams moving to Chargent from another payment app or gateway.",
    illustration: "migration",
    installId: "",
    docsUrl: "",
  },
  {
    id: "LAB-005",
    slug: "flow-components",
    name: "Flow Components",
    shortName: "Flow Components",
    tagline: "Put Chargent payments into Salesforce Flow without writing Apex.",
    summary:
      "Screen components and actions that let admins build Chargent payment steps into their Flows, from collecting payment details to charging an order.",
    highlights: [
      "Screen components for collecting payment details in a Flow",
      "Actions to charge, authorize and refund Chargent Orders",
      "Built for admins who work in Flow Builder",
    ],
    worksWith: ["Chargent", "Salesforce Flow"],
    goodFor: "Admins who automate in Flow and want payments in the same process.",
    illustration: "flow",
    installId: "",
    docsUrl: "",
  },
  {
    id: "LAB-006",
    slug: "email-invoice-receipt-templates",
    name: "Email, Invoice & Receipt Templates",
    shortName: "Templates",
    tagline: "Branded emails, invoices and receipts for your Chargent payments.",
    summary:
      "Ready-made templates for payment request emails, invoices and receipts that fill in their details from Chargent records, so customers get a clear, consistent message every time.",
    highlights: [
      "Payment request and receipt emails filled in from Chargent fields",
      "Invoice and receipt layouts you can restyle to match your brand",
      "Unmanaged, so every template is yours to edit",
    ],
    worksWith: ["Chargent", "Email templates"],
    goodFor: "Teams that want customers to get a clear message whenever a payment is requested or made.",
    illustration: "templates",
    installId: "",
    docsUrl: "",
  },
];

export const packagePath = (pkg: LabPackage) => `#/packages/${pkg.slug}`;

export const isAvailable = (pkg: LabPackage) => pkg.installId !== "";

// Production orgs install through login.salesforce.com, sandboxes through test.salesforce.com.
export type InstallTarget = "production" | "sandbox";
const loginHost: Record<InstallTarget, string> = {
  production: "https://login.salesforce.com",
  sandbox: "https://test.salesforce.com",
};
export const installUrl = (pkg: LabPackage, target: InstallTarget) =>
  `${loginHost[target]}/packaging/installPackage.apexp?p0=${pkg.installId}`;
