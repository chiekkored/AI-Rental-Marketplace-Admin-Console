export const contentPageSlugs = ["terms-and-conditions", "privacy-policy", "help-center"] as const;

export type ContentPageSlug = (typeof contentPageSlugs)[number];

export type ContentPageMetadata = {
  description: string;
  effectiveDate?: string;
  lastUpdated?: string;
  title: string;
};

export type HelpCenterTopic = {
  id: string;
  label: string;
  sortOrder: number;
};

export type HelpCenterQuestion = {
  id: string;
  topicId: string;
  question: string;
  answerMarkdown: string;
  sortOrder: number;
  isPublished: boolean;
};

export type ContentPageActor = {
  id: string;
  name: string;
};

export type ContentPageDocument = ContentPageMetadata & {
  slug: ContentPageSlug;
  draftMarkdown?: string;
  publishedMarkdown?: string;
  draftTopics?: HelpCenterTopic[];
  publishedTopics?: HelpCenterTopic[];
  draftQuestions?: HelpCenterQuestion[];
  publishedQuestions?: HelpCenterQuestion[];
  draftUpdatedAt?: Date | null;
  draftUpdatedBy?: ContentPageActor | null;
  publishedAt?: Date | null;
  publishedBy?: ContentPageActor | null;
};

export type LegalContentFallback = ContentPageMetadata & {
  markdown: string;
};

export type HelpCenterFallback = ContentPageMetadata & {
  topics: HelpCenterTopic[];
  questions: HelpCenterQuestion[];
};

export function isContentPageSlug(value: string): value is ContentPageSlug {
  return (contentPageSlugs as readonly string[]).includes(value);
}

export const termsAndConditionsFallback: LegalContentFallback = {
  title: "Terms and Conditions",
  description:
    "These Terms and Conditions explain the rules for accounts, listings, bookings, payments, security deposits, handover and return, dispute review, moderation, and use of Lend.",
  effectiveDate: "[EFFECTIVE_DATE]",
  lastUpdated: "June 17, 2026",
  markdown: `# Terms and Conditions

These Terms and Conditions govern your access to and use of Lend, a rental marketplace operated by **[LEGAL_ENTITY_NAME]**, with business address at **[BUSINESS_ADDRESS]**. By creating an account, browsing listings, posting assets, booking a rental, paying through checkout, chatting, submitting verification, or otherwise using Lend, you agree to these terms.

If you do not agree, do not use Lend. If you are using Lend for a business, organization, or another person, you represent that you have authority to bind them to these terms.

## What Lend provides

Lend provides technology that helps owners list assets for rent and helps renters discover, book, pay for, receive, return, review, and resolve rentals. Lend is a peer-to-peer marketplace platform. Unless expressly stated otherwise, Lend is not the owner, manufacturer, insurer, repairer, employer, agent, broker, or guarantor of any listed asset or user. Verification, platform records, support review, and admin moderation are risk-reduction tools only. They do not guarantee user behavior, asset condition, payment success, payout success, or dispute outcome. Owners and renters are responsible for their own conduct, listings, handovers, returns, and compliance with law.

## Eligibility and accounts

- You must be legally capable of entering into binding agreements and must meet the age, identity, and location requirements Lend applies for the service.
- You must provide accurate, current, and complete account information and keep it updated.
- You are responsible for activity under your account and for keeping your login credentials, devices, and payment or payout details secure.
- Lend may require identity, face, contact, ownership, or payout verification before you can list assets, book certain assets, receive payouts, or continue using the service.
- Lend may reject, suspend, restrict, or close an account if information is inaccurate, unverifiable, fraudulent, unsafe, unlawful, or inconsistent with these terms.

## Owners and listings

- Owners must have the right to rent out the listed asset and must provide accurate titles, descriptions, photos, inclusions, availability, pricing, location, pickup instructions, condition details, and security deposit requirements.
- Owners authorize Lend to use and show listing information, including the pinned listing location, as needed to operate discovery, public share links and QR previews, booking, handover, return, support, safety, report, and dispute workflows.
- Listings must not be misleading, unsafe, unlawful, counterfeit, stolen, restricted, or otherwise prohibited by Lend policy or applicable law.
- Owners are responsible for asset condition, cleanliness, safety, lawful use, required permits or licenses, and accurate disclosure of material limitations or risks.
- Owners are responsible for ensuring that they legally own or are authorized to rent the item/property, and for complying with all applicable taxes, permits, licenses, insurance, building rules, subdivision/condo rules, transport rules, LGU requirements, and other legal obligations. Lend may request additional documents depending on the listing category, transaction volume, earnings, risk level, or applicable requirements.
- Owners must honor confirmed bookings unless cancellation is allowed by Lend policy or required for safety, legal, or exceptional reasons.
- Shareable listing links and QR codes may allow anyone with the link or code to view a public listing preview while the listing is available. Links or codes may stop working if the listing is removed, hidden, archived, or otherwise made unavailable.
- New listings and listing content edits may be reviewed by automated tools, AI-assisted moderation, and Lend admins before they become publicly visible.
- Lend may review, edit, reject, hide, archive, delete, rank, suppress from recommendations, or moderate listings to protect users, comply with law, or improve marketplace quality.

## Renters and bookings

- Renters must review the listing, dates, price, security deposit, location, owner information, and applicable rules before booking.
- A booking is not confirmed until the required checkout flow succeeds and Lend records the booking as confirmed or booked.
- Once a booking is confirmed, Lend may show the renter and owner information reasonably needed to coordinate the rental, including names, phone numbers, listing or pickup location details, booking dates, chat access, and handover or return status.
- Renters must use the asset carefully, lawfully, and only for the agreed rental period and ordinary intended purpose unless the owner expressly agrees otherwise.
- Renters must complete required QR handover and return checkpoints, return the asset on time and in substantially the same condition, and cooperate with settlement or dispute review.
- Renters are responsible for loss, damage, late return, misuse, unlawful use, missing inclusions, or other violations to the extent allowed by applicable law and Lend policy.

## Payments, fees, payouts, and refunds

- Payments are processed through supported providers such as PayMongo. Supported methods may include cards, GCash, Maya, GrabPay, ShopeePay, QR Ph, direct online banking, and other channels made available in the app.
- If you choose to save a card, Lend may ask the payment provider to store a tokenized or masked card record for your account so you can reuse it for future Lend payments. Lend does not store full card numbers or CVCs.
- For recurring bookings, Lend may split the amount into an upfront payment and future subscription billing through the payment provider. The upfront amount may include the first recurring cycle, smaller rental remainders, security deposit, applicable fees, and other non-subscription charges.
- A recurring booking may require subscription authorization after the upfront payment succeeds. The booking is not confirmed unless the required upfront payment and subscription authorization steps are completed and recorded by Lend.
- Lend may create temporary date locks during checkout. A lock does not guarantee a booking unless payment succeeds and the booking is confirmed.
- Prices, platform fees, payment method fees, wallet transfer fees, taxes, security deposits, refunds, and payout amounts may be calculated according to Lend policy, provider rules, and remote pricing configuration shown or applied at checkout.
- Owner funds are not released at payment time. Owner payout occurs only after the relevant completion, admin review, auto-completion, or settlement step is satisfied.
- Owners must maintain a valid payout destination before renters can pay for their listings. Renters may be required to maintain a valid deposit return destination before booking listings with security deposits.
- Renter cancellations for bookings made less than 24 hours before the rental starts may be non-refundable for the rental payment under Lend policy. Security deposits remain subject to deposit, settlement, damage, and dispute rules.
- Refunds, cancellations, reversals, failed payments, payout failures, and provider errors are subject to Lend policy, payment provider rules, and applicable law.

## Security deposits and damage deductions

Some listings may require a security deposit. Security deposits are intended to help cover approved loss, damage, missing items, late return, or other covered claims. Deposit collection, holding, deduction, and return may depend on PayMongo wallet payout capabilities, Lend settlement rules, and the information supplied by the owner and renter.

- A renter must provide a valid deposit return destination where required before booking an asset with a security deposit.
- QR return only records that the asset was returned and moves the booking to post-return settlement. It does not automatically release owner payout or return the deposit.
- After return, the owner may complete the rental or request a damage deduction with requested amount, reason, notes, and evidence where supported.
- The renter may accept or dispute a requested deduction, but all damage deduction requests still require Lend admin review before money movement is finalized.
- Lend admins may approve the requested amount, approve an adjusted amount, reject the deduction, require more information, or take other reasonable action under Lend policy.
- Security deposits, damage requests, evidence review, verification, and admin decisions are not insurance and do not guarantee recovery for every lost, damaged, late-returned, misused, or missing item.

## Handover, return, chat, and records

- QR handover and QR return checkpoints are compliance and status tools. Users must not share, forge, tamper with, or misuse QR tokens or booking checkpoints.
- Booking chats should be used for rental coordination, issue reporting, and booking-related communication. Users must not harass, threaten, spam, scam, or send unlawful or harmful content.
- Blocking another user limits future discovery, bookings, and contact, but it does not cancel or remove existing booking, payment, handover, return, settlement, cancellation, report, or dispute obligations. Required booking chats may remain available until the booking reaches a final status.
- Lend may store chat messages, system messages, lifecycle events, timestamps, reports, evidence, and admin actions to operate the booking flow, resolve disputes, enforce terms, and comply with law.

## Reviews, reports, and moderation

- Reviews and ratings must reflect genuine experiences and must not be fraudulent, abusive, discriminatory, defamatory, retaliatory, or irrelevant.
- Users may report listings, chats, bookings, or other users. Reports should be truthful and supported by relevant details where possible.
- Blocking and reporting are separate actions. Blocking does not automatically submit a report, and users should separately report conduct that Lend should review.
- Lend may moderate, remove, hide, archive, restrict, suspend, ban, or take account or listing action when content or conduct violates these terms, creates risk, or may violate law.
- Lend Support review decisions are based on available platform records, user submissions, provider status, and Lend policy. Users must cooperate and provide accurate information during review.

## Prohibited conduct

- Do not use Lend for illegal, unsafe, fraudulent, deceptive, abusive, discriminatory, harassing, infringing, or exploitative activity.
- Do not list stolen, counterfeit, hazardous, restricted, unlawful, recalled, or misrepresented items.
- Do not bypass Lend checkout, manipulate pricing, evade fees, interfere with payment or payout flows, or move confirmed marketplace transactions off-platform to avoid Lend rules.
- Do not scrape, reverse engineer, overload, attack, bypass security, misuse APIs, introduce malware, or interfere with Lend systems or other users.
- Do not submit false verification data, impersonate another person, create duplicate abusive accounts, or misrepresent ownership, identity, location, asset condition, or transaction facts.

## Third-party services

Lend depends on third-party services including Firebase and Google Cloud, Google Maps, PayMongo, verification providers such as Didit, app stores, and sign-in providers such as Apple, Google, or Facebook where enabled. These services may have their own terms, fees, limits, downtime, verification requirements, and privacy practices. Lend is not responsible for third-party service failures beyond what applicable law requires.

## User content and license

You retain ownership of content you submit, such as listing photos, descriptions, messages, reports, evidence, reviews, and profile content. You grant Lend a non-exclusive, worldwide, royalty-free license to host, store, reproduce, display, transmit, moderate, adapt for formatting, and use that content as needed to operate, secure, improve, market, and enforce the service. You represent that you have the rights needed to provide the content and that it does not violate law or another person's rights.

## Privacy

Lend handles personal data according to the Privacy Policy. The Privacy Policy explains what data we collect, why we use it, the third-party services involved, retention practices, security measures, and user rights. By using Lend, you acknowledge that marketplace operation requires processing account, listing, booking, payment, location, verification, chat, report, review, and technical data.

## Disclaimers and limits of liability

Lend is provided on an as-is and as-available basis to the fullest extent permitted by law. We do not guarantee that listings are accurate, assets are available, safe, lawful, undamaged, or suitable, users will perform as promised, payments or payouts will never fail, security deposits will cover every loss, or the service will be uninterrupted or error-free. To the fullest extent permitted by law, Lend will not be liable for indirect, incidental, special, consequential, exemplary, or punitive damages, lost profits, lost data, personal arrangements, off-platform transactions, user conduct, asset loss, asset damage, late return, missing inclusions, misuse, or ordinary marketplace risk. Nothing in these terms excludes liability that cannot be excluded under applicable law.

## Indemnity

To the extent permitted by law, you agree to defend, indemnify, and hold harmless Lend, its officers, directors, employees, contractors, service providers, and affiliates from claims, damages, losses, liabilities, costs, and expenses arising from your listings, bookings, assets, content, conduct, breach of these terms, violation of law, or violation of another person's rights.

## Changes, suspension, and termination

- We may update these terms when the product, providers, law, pricing, risk controls, or business practices change.
- We may modify, suspend, discontinue, or limit parts of Lend at any time, subject to applicable law and existing confirmed booking obligations where relevant.
- You may stop using Lend or request account closure. Some records may be retained where needed for bookings, payments, disputes, legal obligations, security, fraud prevention, or legitimate records.
- Lend may suspend, restrict, or terminate access if you violate these terms, create risk, provide false information, fail verification, misuse the service, or if required by law or provider rules.

## Governing law and dispute handling

These terms are governed by the laws of **[GOVERNING_LAW]**, unless mandatory consumer protection or other applicable law provides otherwise. Before filing a formal claim, you agree to contact **[SUPPORT_EMAIL]** with enough information for us to investigate and attempt to resolve the issue. For unresolved disputes, venue, process, and escalation will follow applicable law and any final dispute policy published by Lend.

## Contact

Questions about these terms may be sent to **[LEGAL_ENTITY_NAME]** at **[SUPPORT_EMAIL]**, **[PRIVACY_EMAIL]**, or **[DPO_CONTACT]**.
`,
};

export const privacyPolicyFallback: LegalContentFallback = {
  title: "Privacy Policy",
  description:
    "This Privacy Policy explains how Lend handles personal data for accounts, listings, bookings, payments, verification, chat, reports, reviews, recommendations, and admin dispute workflows.",
  effectiveDate: "[EFFECTIVE_DATE]",
  lastUpdated: "June 17, 2026",
  markdown: `# Privacy Policy

Lend is a rental marketplace that lets owners list assets for rent and lets renters browse listings, book date ranges, pay through supported payment channels, use QR handover and return checkpoints, chat about bookings, and complete post-return settlement flows.

The operator and personal information controller for this service is **[LEGAL_ENTITY_NAME]**, with business address at **[BUSINESS_ADDRESS]**. You may contact us at **[PRIVACY_EMAIL]**, **[SUPPORT_EMAIL]**, or through our Data Protection Officer/contact point at **[DPO_CONTACT]**.

## Personal data we collect

- **Account and profile data:** name, email address, phone number, date of birth, profile photo, account type, verification level, account status, sign-in provider identifiers, and account timestamps.
- **Verification and safety data:** identity and KYC submission details, face or selfie verification status, verification provider session identifiers, review status, submitted documents or photos where applicable, business registration or compliance documents such as DTI, BIR, permits, and tax or invoice acknowledgements where requested, and admin review notes or decisions.
- **Location data:** approximate or selected locations used to show nearby rentals, set listing or pickup locations, and support booking logistics, reports, support, safety review, and dispute handling.
- **Listing data:** asset title, category, description, inclusions, photos, pricing, availability, location, security deposit settings, owner information, ratings, reviews, and listing status. Listing data may be shown in public browsing, shared listing links, and QR previews while the listing is available. Listing submissions and edits may be processed by automated and AI-assisted moderation tools before publication.
- **Booking and transaction data:** selected dates, booking status, lifecycle events, QR handover and return checkpoints, payment method category, payment provider identifiers, checkout records, payout destination records, subscription or invoice identifiers, billing schedule status, settlement status, refund or payout status, and security deposit or damage deduction details.
- **Communications and user content:** chat messages, media messages, support or account feedback, reports, dispute evidence, reviews, ratings, saved listings, and recommendation engagement events.
- **Safety preferences:** records of users you block and reciprocal exclusion records used to limit discovery, bookings, messaging, saved listings, and recommendations between affected accounts.
- **Device and technical data:** Firebase Cloud Messaging tokens, app or browser logs, IP-derived technical data, device and network information, crash or error data, share link open or scan context, web request metadata such as IP address and user agent where applicable, and security audit metadata.

## Why we use personal data

- To create and manage accounts, authenticate users, maintain sessions, and protect account access.
- To operate the marketplace, including listing creation, browsing, search, recommendations, saved listings, booking calendars, and owner or renter dashboards.
- To create, resolve, measure, and protect shareable listing links and QR codes.
- To verify users, determine eligibility to list or rent, detect fraud, reduce marketplace risk, and support user safety.
- To process bookings, payment checkout, security deposits, owner payouts, deposit returns, refunds, QR handover or return checkpoints, and post-return settlement.
- To send operational notifications about bookings, chat, payment status, verification, reports, reminders, and account changes.
- To support users, respond to account feedback, investigate reports, moderate content, resolve disputes, and enforce our terms.
- To apply user blocking preferences, limit unwanted future interactions, and preserve access needed to complete existing bookings or resolve disputes.
- To comply with legal, tax, accounting, consumer protection, anti-fraud, data protection, and lawful request obligations.
- To improve service reliability, pricing transparency, marketplace recommendations, abuse prevention, and product performance.

## Legal bases and privacy principles

We process personal data in line with applicable Philippine data protection principles, including transparency, legitimate purpose, and proportionality. Depending on the context, processing may be necessary to perform our agreement with you, comply with law, protect users and the marketplace, pursue legitimate business interests that do not override your rights, or rely on your consent where consent is required.

## Third-party services and sharing

We share personal data only when needed to operate Lend, comply with law, protect users, or support the purposes described in this policy. These providers process data under their own controls or under instructions from Lend, depending on the service.

- **Firebase and Google Cloud:** authentication, Firestore database, file storage, hosting, cloud functions, remote configuration, push notifications, logs, and operational infrastructure.
- **Google Maps:** map display, place selection, and location support for nearby browsing and pickup or listing locations.
- **PayMongo:** payment intents, subscriptions, invoices, cards, e-wallets, QR Ph, online banking channels, checkout status, wallet payouts, refund or payout references, and payment webhook processing.
- **Resend:** delivery of transactional emails such as email verification, booking updates, payment or refund status, payout updates, and verification decisions. Resend receives the recipient email address and the operational email content needed for delivery.
- **Didit or other verification providers:** identity, face KYC, session status, and verification decision support for account safety and eligibility checks.
- **Apple, Google, and Facebook:** sign-in or platform account services where you choose those login methods.
- **App stores, device platforms, and messaging services:** app distribution, push delivery, device permissions, and platform security features.
- **Other users and admins:** information necessary for a booking, listing, chat, review, report, handover, return, payout, or dispute may be visible to the relevant renter, owner, or Lend admin. After a booking is confirmed, this may include names, phone numbers, listing or pickup location details, booking dates, chat records, handover or return status, reports, evidence, and settlement details needed to coordinate or review the rental. Public listing previews may also be visible to anyone with a share link or QR code and may include listing title, description, photo, category, price, general location, and owner display details. Listing content and photos may also be shared with service providers that help Lend perform automated or AI-assisted safety and policy review.
- **Authorities, advisers, or transaction parties:** where required by law, legal process, compliance obligations, dispute resolution, investigation, or business transfer.

## Payments, payouts, and financial data

Lend uses payment providers such as PayMongo to process payment methods and money movement. Full card or bank credentials should be handled by the payment provider and not stored by Lend unless a supported provider feature explicitly returns limited, tokenized, or masked payment data. We may store provider identifiers, checkout IDs, payment intent IDs, subscription IDs, invoice or billing schedule identifiers, payout destination metadata, transaction status, amounts, fees, refund status, and settlement records to operate bookings and resolve disputes.

## Location, camera, photos, notifications, and biometrics

- Location permission helps show nearby rentals and set listing or pickup locations. Listing locations may be based on your profile location or a custom pinned location and may be shown where needed for discovery, confirmed bookings, handover, return, support, safety, reports, or disputes. You may continue with less precise or manually selected locations where the app allows it.
- Camera and photo library access support listing photos, profile photos, chat media, verification photos, and QR code scanning or saving.
- Notifications support booking requests, chat replies, confirmations, verification updates, settlement updates, and reminders.
- Device biometrics, when enabled by you, are used locally for protected sign-in or account actions. Lend does not receive your device biometric template.

## Retention

We keep personal data only as long as needed for the purposes described in this policy, including active account use, marketplace operations, payment and settlement records, dispute handling, fraud prevention, audit logs, accounting, legal compliance, and lawful claims. Some data may be kept after account closure where necessary for unresolved bookings, payment records, security incidents, legal obligations, or legitimate business records. When data is no longer needed, we delete, anonymize, aggregate, or securely restrict it.

## Security

We use reasonable organizational, technical, and administrative safeguards appropriate to the sensitivity of the data and the risks of the service. These may include authentication controls, role-based admin access, Firebase security rules, server-side validation, secure payment provider flows, logging, review workflows, and restricted access to operational data. No system is completely secure, so users must also protect their accounts, devices, and login credentials.

## International processing

Our service providers may process or store data in the Philippines or other countries where they operate infrastructure. Where personal data is transferred or accessed internationally, we take steps intended to preserve appropriate protection, accountability, and service security.

## Your privacy rights

Subject to applicable law and valid limitations, you may have rights to be informed about processing, access your personal data, correct inaccurate data, object to certain processing, withdraw consent where processing depends on consent, request erasure or blocking, request data portability where applicable, file a complaint with the proper authority, and seek damages for violations of your rights. To exercise these rights, contact **[PRIVACY_EMAIL]** or **[DPO_CONTACT]**. We may need to verify your identity before acting on a request.

## Children and minors

Lend is not intended for children. Users must meet the eligibility requirements in our Terms and Conditions. If we learn that a minor has provided personal data without required consent or authority, we may restrict the account and take reasonable steps to delete or block the data, subject to legal and safety requirements.

## Changes to this policy

We may update this Privacy Policy when our product, providers, legal obligations, or business practices change. Material updates will be posted in the app or on our website, and where required we will provide additional notice or request consent.

## Contact

For privacy requests, complaints, or questions, contact **[LEGAL_ENTITY_NAME]** at **[PRIVACY_EMAIL]**, **[SUPPORT_EMAIL]**, or **[DPO_CONTACT]**. Please include enough information for us to identify your account and understand your request.
`,
};

export const helpCenterFallback: HelpCenterFallback = {
  title: "Help Center",
  description:
    "Find answers about using Lend, booking rentals, publishing listings, payments, safety, privacy, and reporting problems.",
  topics: [
    { id: "getting-started", label: "Getting started", sortOrder: 10 },
    { id: "renting", label: "Renting", sortOrder: 20 },
    { id: "listing", label: "Listing items", sortOrder: 30 },
    { id: "booking-changes", label: "Changes and cancellations", sortOrder: 40 },
    { id: "handover", label: "Pickup and return", sortOrder: 50 },
    { id: "deposits", label: "Deposits and damage", sortOrder: 60 },
    { id: "evidence", label: "Photos and evidence", sortOrder: 70 },
    { id: "payments", label: "Payments and payouts", sortOrder: 80 },
    { id: "reviews", label: "Reviews and reports", sortOrder: 90 },
    { id: "account", label: "Account and verification", sortOrder: 100 },
    { id: "privacy", label: "Privacy and safety", sortOrder: 110 },
    { id: "troubleshooting", label: "Troubleshooting", sortOrder: 120 },
  ],
  questions: [
    faq("what-is-lend", "getting-started", "What is Lend?", "Lend is a peer-to-peer rental marketplace. Owners can list items for rent, and renters can discover, book, pay, chat, and coordinate handover and return through the app.", 10),
    faq("can-guests-use-app", "getting-started", "Can guests use the app?", "Guests may browse public listings, but protected actions such as booking, chat, saved listings, and listing management require sign-in and the required eligibility level.", 20),
    faq("before-first-rental", "getting-started", "What should I do before my first rental?", "Complete your account details, review the listing carefully, check the rental dates and location, understand the security deposit if one applies, and keep communication inside the app.", 30),
    faq("booking-confirmed", "renting", "When is a booking confirmed?", "A booking is confirmed only after the required checkout succeeds and Lend records the booking as confirmed or booked. Temporary date locks during checkout do not guarantee a booking.", 10),
    faq("check-before-booking", "renting", "What should I check before booking?", "Review the listing details, photos, inclusions, dates, price, security deposit, owner information, location, and any rules or limitations before paying.", 20),
    faq("selected-dates", "renting", "Why can't I proceed with my selected dates?", "Some stays require a minimum number of nights. When a listing has a minimum-stay requirement, select a date range that meets it before proceeding to payment.", 30),
    faq("ask-owner", "renting", "Can I ask the owner questions before booking?", "Use app-supported messaging where available and keep rental coordination inside Lend so important records are available for support, reports, or dispute review.", 40),
    faq("publishing-listing", "listing", "What do I need before publishing a listing?", "You need accurate item details, photos, pricing, availability, a pinned listing location, required payout details, and any security deposit settings that apply. Owners must legally own or be authorized to rent the item or property, and must comply with applicable taxes, permits, licenses, insurance, building rules, subdivision or condo rules, transport rules, LGU requirements, and other legal obligations. New listings and listing edits may be reviewed by AI-assisted moderation and Lend admins before they become public, and Lend may request additional documents depending on category, transaction volume, earnings, risk level, or applicable requirements.", 10),
    faq("business-documents", "listing", "Where do I submit business registration or compliance documents?", "If Lend requests compliance documents for a pending listing, open Owner Center > Business Registration and submit your DTI registration, BIR registration, Mayor or Business Permit if applicable, and the tax or invoice compliance acknowledgement. Business Registration appears after Lend requests it from a listing review or after you mark yourself as a rental business owner in the verification flow. After approval, the page shows your approved business name, business type, and business address. Future listings can reuse that approved business compliance status, while listing content and policy review may still apply.", 20),
    faq("custom-listing-location", "listing", "Can I use a custom listing location?", "Yes. A listing location may come from your profile location or from a custom pinned location selected for that listing.", 30),
    faq("share-listing", "listing", "Can I share a listing by link or QR code?", "Yes. Available listings can be shared with a link or QR code. Anyone with the link or code may see the public listing preview and open it in Lend. The link or QR code may stop working if the listing is removed, hidden, archived, or made unavailable.", 40),
    faq("owner-disclosures", "listing", "What should owners disclose?", "Owners should disclose the item condition, included accessories, usage limits, pickup or return expectations, safety issues, and anything that may affect the renter's decision.", 50),
    faq("delete-upcoming", "listing", "Can I delete a listing with upcoming bookings?", "No. If a listing has upcoming booking requests or paid bookings, you cannot delete it. You can hide it or set it under maintenance so no new bookings are created, but paid upcoming bookings should still be honored unless you cancel them through the normal cancellation flow.", 60),
    faq("permanent-damage", "listing", "What if my listed item is permanently damaged?", "If the item is genuinely unusable because of verified damage or force majeure, request a listing deactivation review from the delete prompt. Add details and required photos. If Lend Support approves the request, the listing is archived, upcoming bookings are cancelled, and refund handling starts for affected renters without owner cancellation penalties.", 70),
    faq("change-dates", "booking-changes", "Can I change booking dates?", "Date changes depend on listing availability, booking status, payment state, and owner or renter agreement. If the app does not support a change directly, coordinate through chat and contact support when needed.", 10),
    faq("booking-canceled", "booking-changes", "What happens if a booking is canceled?", "Refunds, date release, and any applicable fees depend on the booking status, payment provider status, Lend policy, and the reason for cancellation. If a renter books less than 24 hours before the rental starts, the rental payment is non-refundable if cancellation is approved, but the security deposit remains refundable unless a separate settlement issue applies.", 20),
    faq("no-show", "booking-changes", "What if the owner or renter does not show up?", "Record what happened in chat, keep any evidence such as timestamps or photos, and report the issue from the relevant booking or contact support with the booking details.", 30),
    faq("qr-purpose", "handover", "What are QR handover and QR return for?", "QR checkpoints help record handover and return status. They are compliance tools and do not automatically resolve damage claims, release payouts, or return deposits.", 10),
    faq("pickup", "handover", "What should I do during pickup?", "Confirm the item, inclusions, visible condition, location, and rental details before completing handover. Take clear photos if the app flow or situation calls for evidence.", 20),
    faq("return", "handover", "What should I do during return?", "Return the item on time, include all accessories, complete the QR return flow, and document the returned condition if there is any concern.", 30),
    faq("security-deposits", "deposits", "How do security deposits work?", "Security deposits help cover approved loss, damage, missing items, late return, or other covered claims. They are not insurance and may not cover every issue.", 10),
    faq("damaged-lost", "deposits", "What if an item is damaged or lost?", "Use the app's return, damage request, report, chat, and evidence flows where available. Lend may review available records and user submissions, but recovery is not guaranteed.", 20),
    faq("lend-insurance", "deposits", "Is Lend insurance?", "No. Lend is a platform for peer-to-peer rentals. Lend is not the owner, insurer, guarantor, repairer, broker, or agent of listed assets or users.", 30),
    faq("photos-important", "evidence", "Why are photos important?", "Photos before handover and after return can help show item condition, inclusions, missing parts, damage, or misuse. Clear evidence helps support review but does not guarantee a specific outcome.", 10),
    faq("keep-evidence", "evidence", "What evidence should I keep?", "Keep listing photos, pickup and return photos, chat messages, timestamps, receipts, repair estimates, and any relevant notes about condition or missing inclusions.", 20),
    faq("evidence-rejected", "evidence", "Can evidence be rejected?", "Evidence may be incomplete, unclear, unrelated, late, or inconsistent with platform records. Lend Support review decisions depend on available records, submissions, and Lend policy.", 30),
    faq("payment-processor", "payments", "Who processes payments?", "Payments are processed through supported providers such as PayMongo. Available payment channels, fees, refunds, and provider status may depend on provider rules and app configuration.", 10),
    faq("save-card", "payments", "Can I save a card for future payments?", "Yes. When card saving is available, choose Save card before completing a card payment. PayMongo stores the tokenized card record for your Lend account, and future payments may ask only for the card CVC. Lend does not store your full card number or CVC.", 20),
    faq("recurring-payments", "payments", "How do recurring booking payments work?", "Some longer bookings may collect an upfront amount first, then use subscription billing for future cycles where supported. The upfront amount can include the first recurring cycle, smaller rental remainders, daily remainder, security deposit, fees, and other non-subscription charges. Lend uses one recurring cadence per booking when possible, and PayMongo may ask you to complete subscription authorization after the upfront payment. The booking is confirmed only after the upfront payment and required authorization succeed.", 30),
    faq("owner-payouts", "payments", "When do owners receive payouts?", "Owner funds are not released at payment time. Payout occurs after the relevant completion, admin review, auto-completion, or settlement step is satisfied.", 40),
    faq("receipt-earnings", "payments", "Where can I find my receipt or earnings document?", "Paid renters can open Booking Details and choose View Receipt. Owners can open Booking Details and choose View Earnings after the booking is completed and the payout or settlement breakdown is available.", 50),
    faq("payment-failed", "payments", "My payment failed. What should I do?", "Check your payment method, provider status, internet connection, booking dates, and any required subscription authorization step. If money was deducted but the booking did not update, contact support with the booking and payment details.", 60),
    faq("reviews", "reviews", "How should reviews be used?", "Reviews should reflect genuine rental experiences. They should not be abusive, misleading, retaliatory, discriminatory, or unrelated to the booking.", 10),
    faq("report-problem", "reviews", "How do I report a problem?", "Use the report actions in listings, chats, bookings, or user profiles where available. For urgent safety or account concerns, contact support by email.", 20),
    faq("blocking", "reviews", "What happens when I block another user?", "Blocking is separate from reporting. The user's listings are hidden from your signed-in feeds, search, saved listings, and recently viewed items, and neither account can create new bookings or continue contact after current bookings end. Chats needed for pending or active bookings remain available until the booking is completed or canceled.", 30),
    faq("unblock", "reviews", "How do I unblock someone?", "Open Settings, choose Blocked users, and select Unblock. The user may appear in future discovery again, but listings removed from saved or recently viewed items are not restored automatically.", 40),
    faq("moderation", "reviews", "What can Lend moderate?", "Lend may review, hide, remove, restrict, suspend, or take account or listing action when reports, content, or conduct create risk or may violate Lend terms or applicable law.", 50),
    faq("verification", "account", "Why does Lend ask for verification?", "Verification helps reduce marketplace risk and determine eligibility for actions like listing items, receiving payouts, or booking listings with deposits. It does not guarantee another user's behavior.", 10),
    faq("account-access", "account", "I cannot access my account. What should I do?", "Check your sign-in method, email or phone access, internet connection, and device time settings. If you still cannot sign in, contact support with your account email or phone number.", 20),
    faq("verification-email", "account", "I did not receive my verification email.", "Confirm the email address on your account, wait a few minutes, and check spam, junk, promotions, or filtered folders. Request another verification email only after the resend cooldown. If it still does not arrive, contact support from the email address linked to your account.", 25),
    faq("delete-account", "account", "Can I disable or delete my account?", "You can request account disablement or deletion in the app. Some records may be retained where needed for bookings, payments, disputes, legal obligations, security, or fraud prevention.", 30),
    faq("contact-details", "privacy", "Will my contact details be shown?", "Your first name and relevant listing or pickup location details may be shown to the other party once a booking is confirmed so the rental can be coordinated.", 10),
    faq("shared-listing-preview", "privacy", "What can someone see from a shared listing link or QR code?", "A shared listing can show the public preview for an available listing, such as title, description, photo, category, price, general location, and owner display details. Private booking, payment, chat, exact handover, and owner instruction details are not shown in the public preview.", 20),
    faq("location-use", "privacy", "Why does Lend use my location?", "Location helps show nearby rentals, set listing or pickup locations, support booking logistics, and review safety, reports, or disputes when needed.", 30),
    faq("who-can-see-data", "privacy", "Who can see my data?", "Relevant owners, renters, admins, providers, or authorities may see information needed for booking, payment, handover, return, support, reporting, dispute review, or legal compliance.", 40),
    faq("photo-location-issues", "troubleshooting", "Photos or location are not working.", "Check app permissions for camera, photos, and location. You may need to reopen the app after changing device permissions.", 10),
    faq("notifications", "troubleshooting", "I am not receiving notifications.", "Check device notification permissions, app notification settings, internet connection, and whether battery or focus settings are blocking alerts.", 20),
    faq("transactional-emails", "troubleshooting", "I am not receiving booking or payment emails.", "Check that your account email is correct, then check spam, junk, promotions, and mailbox rules. Booking emails are operational updates and do not replace the current status in Lend. Open the app for the latest booking, payment, refund, or payout state, and contact support if the email remains missing.", 25),
    faq("bug-report", "troubleshooting", "How do I report a bug?", "Email support with your device model, app version, account email or phone, screenshots if safe to share, and the steps that caused the issue.", 30),
  ],
};

export function getLegalFallback(slug: Extract<ContentPageSlug, "terms-and-conditions" | "privacy-policy">) {
  return slug === "terms-and-conditions" ? termsAndConditionsFallback : privacyPolicyFallback;
}

export function formatLegalContentDate(value: Date | null | undefined) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
    year: "numeric",
  }).format(value);
}

function faq(
  id: string,
  topicId: string,
  question: string,
  answerMarkdown: string,
  sortOrder: number,
): HelpCenterQuestion {
  return { id, topicId, question, answerMarkdown, sortOrder, isPublished: true };
}
