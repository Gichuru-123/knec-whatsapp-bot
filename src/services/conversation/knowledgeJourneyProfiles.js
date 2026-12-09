'use strict';

const SOURCE_TOPIC = Object.freeze({ id: 'sources', title: '📚 Sources & limits', description: 'Evidence, conflicts and further help', kinds: [] });

const BIODATA_PROFILE = Object.freeze({
  introduction: "👤 *Biodata Amendment*\n\nNeed to correct eligible details in your KNEC examination records?\n\nI'll help you understand this service, what to prepare and how to follow the documented application process.\n\n✨ What would you like to explore?",
  topics: Object.freeze([
    { id: 'meaning', title: '📖 What it means', description: 'Understand biodata amendments', claimIds: ['service','defined-query-types'], narrative: {
      opening: 'Your biodata is the personal identity information attached to your examination record. A biodata amendment is a request for KNEC to review and, where eligible, correct information that was captured incorrectly.',
      example: 'If a name was misspelt, an initial was omitted or the wrong gender was recorded during registration, the affected person may need an amendment so the examination record reflects the correct details.',
      points: ['An amendment is a request for review—not an automatic change.', 'Correcting an original capture error is not necessarily the same as making a later legal change.', 'KNEC decides whether the requested correction is supported and eligible.'],
      next: 'Choose *Correction types* to see the categories documented by the available KNEC sources.'
    } },
    { id: 'correction-types', title: '✏️ Correction types', description: 'Fields documented by KNEC sources', claimIds: ['service','defined-query-types','amendment-discretion'], narrative: {
      opening: 'The recorded KNEC material identifies several kinds of biodata issues that may require review.',
      points: ['Name order, spelling, initials or an omitted name', 'Gender information', 'Birth year or birth-certificate details', 'ID number or citizenship details', 'Examination identity details such as year, index number or centre'],
      caution: 'Being listed does not guarantee approval. KNEC may accept or reject a request after checking its circumstances and evidence.',
      next: 'Choose *Requirements* to understand what the documented process asks an applicant to prepare.'
    } },
    { id: 'requirements', title: '📋 Requirements', description: 'What the guide says to prepare', claimIds: ['historical-submission','historical-form-sequence','amendment-discretion'], narrative: {
      opening: 'Preparation depends on the correction being requested. The historical QMIS guide shows that the system displays a *Required List* for the selected request.',
      points: ['Have the examination identity details needed to locate the record.', 'Review the existing biodata carefully before proposing a correction.', 'Prepare each supporting document shown in the QMIS Required List.', 'Where applicable, the head of institution should explain how the original error occurred.'],
      caution: 'NURU will not invent a universal document checklist because the current requirements for every correction type have not yet been institutionally confirmed.',
      next: 'Choose *Application roadmap* for the documented sequence.'
    } },
    { id: 'roadmap', title: '🗺️ Application roadmap', description: 'Follow the documented stages', claimIds: ['official-query-route','historical-form-sequence'], narrative: {
      opening: 'Here is the documented journey in a simple sequence:',
      steps: ['Start through the appropriate institution or Sub-County education channel described by KNEC public guidance.', 'Open the Biodata Amendment service in QMIS.', 'Enter the examination details and use *Find* to locate the record.', 'Review the existing details and select the correction type.', 'Enter the proposed correction.', 'Attach every document requested in the Required List.', 'Review the application, then submit it for KNEC assessment.'],
      caution: 'The screen sequence comes from a historical QMIS guide and must still be checked against the current live portal.',
      next: 'Choose *QMIS screen guide* for a screen-by-screen explanation.'
    } },
    { id: 'qmis-guide', title: '🌐 QMIS screen guide', description: 'Navigate the documented QMIS screens', claimIds: ['historical-form-sequence','historical-submission'], showLimitations: true, narrative: {
      opening: 'Think of the QMIS process as four stages: find the record, describe the correction, prove it and submit it.',
      steps: ['Select *Bio Data Amendment*.', 'Choose the query type, examination, year and series.', 'Enter the examination identity and select *Find*.', 'Compare the existing information with the correction you want to request.', 'Upload the documents displayed in the Required List.', 'Confirm the details and submit the application.'],
      caution: 'Never share your password, OTP or private candidate records with NURU. NURU cannot sign in to an individual QMIS account.',
      next: 'Choose *Tracking & support* after submission.'
    } },
    { id: 'fees-timelines', title: '🕒 Fees & timelines', description: 'Verified rules and open conflicts', claimIds: ['page-deadline-penalty','charter-query-rules'], showLimitations: true, narrative: {
      opening: 'This is the part where precision matters: the recorded sources do not establish one safe, universal fee or deadline for every biodata amendment.',
      points: ['One captured public page refers to 30 calendar days and a KES 3,000 late charge for some amendments.', 'The 2026 service charter uses different working-day periods and examination-specific penalties for different query services.', 'The correct rule depends on the examination, year, correction type and the event from which time is counted.'],
      caution: 'NURU must not quote one amount or deadline as final until the applicable rule is confirmed.',
      next: 'For a current case, confirm the applicable rule with KNEC on 0719 093 000.'
    } },
    { id: 'tracking-support', title: '☎️ Tracking & support', description: 'Status follow-up and safe assistance', claimIds: ['qmis-tracking','qmis-payment-notice','qmis-collection','amendment-discretion'], narrative: {
      opening: 'After submission, the documented QMIS journey allows the applicant to follow the request without starting again.',
      steps: ['Log in to QMIS and open *Status*.', 'Provide the examination type, index number and examination year requested by the portal.', 'Check the displayed application status.', 'If the documents are verified, follow the payment instructions sent by KNEC.', 'Watch for the documented email or SMS notification when documents are ready for collection.'],
      caution: 'NURU cannot inspect an individual application, receive passwords or confirm that WhatsApp is an official collection-notification channel.',
      next: 'For clarification, call the KNEC switchboard on 0719 093 000.'
    } }
  ])
});

const SERVICE_PROFILES = Object.freeze({
  'cert-replacement': Object.freeze({
    introduction: "📜 *Certification Letter for a Lost or Damaged Certificate*\n\nLost or damaged your original KNEC certificate? I’ll guide you through the documented certification-letter service, what to prepare and how collection works.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What you receive', description: 'Understand the certification letter', claimIds: ['purpose','non-replaceable'], narrative: {
        opening: 'KNEC does not issue another original certificate through this service. Instead, an eligible applicant receives a certification letter confirming the examination record.',
        example: 'If an original certificate was lost during relocation or damaged beyond use, the certification letter can provide official evidence of the recorded examination outcome.',
        points: ['The applicant must have sat a KNEC examination.', 'Loss or destruction must be established.', 'The issued certification letter cannot itself be replaced.'],
        next: 'Choose *What to prepare* before opening the application.'
      } },
      { id: 'requirements', title: '📋 What to prepare', description: 'Documents supported by the guideline', claimIds: ['documents','modules','name-evidence','loss-proof'], narrative: {
        opening: 'A strong application starts with documents that connect the applicant, the examination record and the reported loss.',
        points: ['Certificate or result-slip copy where the guideline permits it', 'Police abstract and proof of identity', 'Registrar of Persons confirmation and one colour photograph', 'For a minor: birth certificate plus parent or guardian identification', 'For modular post-school courses: result slips for all modules or parts'],
        caution: 'Names on identity documents should match the examination record. Where a legal change is involved, use the required legal evidence; the guideline says a sworn affidavit is not accepted for that purpose.',
        next: 'Choose *Application roadmap* for the online sequence.'
      } },
      { id: 'process', title: '🗺️ Application roadmap', description: 'Apply and follow the QMIS process', claimIds: ['online-only','portal-sequence','payment'], narrative: {
        opening: 'The documented journey is online from application to payment guidance.',
        steps: ['Open QMIS from the KNEC website and register or sign in.', 'Choose the certification service and enter the examination details.', 'Upload the requested supporting documents.', 'Review and submit the application for verification.', 'Check *Status* and follow only the payment prompt issued after verification.', 'Wait for the documented SMS collection notification.'],
        caution: 'Manual and emailed applications are not accepted under the recorded guideline.',
        next: 'Choose *Collection & safeguards* before visiting KNEC.'
      } },
      { id: 'fees-timelines', title: '🕒 Fee & processing time', description: 'Published charge and indicative range', claimIds: ['fee','timeline-conflict'], showLimitations: true, narrative: {
        opening: 'The 2026 charter lists *KES 5,220* per certification letter.',
        points: ['Recorded sources give 10 and 15 working-day estimates.', 'Treat *10–15 working days* as an indicative range, not a guaranteed completion date.', 'The counting event must be confirmed; the sources refer to complete requirements or complete, accurate documentation.'],
        caution: 'Do not count calendar days or promise an exact collection date.',
        next: 'Check QMIS Status and wait for the collection notification.'
      } },
      { id: 'delivery-support', title: '📬 Collection & safeguards', interactiveTitle: '📬 Collection safeguards', description: 'Collection rules and important limits', claimIds: ['collection','uncollected','incomplete-application','archives-contact'], narrative: {
        opening: 'Collection is an identity-controlled step, not ordinary document delivery.',
        points: ['Collect in person using the required original ID or passport.', 'A minor attends with a parent or guardian and the specified originals.', 'Inconsistent examination details or unmet requirements may cause the application to be declined.', 'The guideline warns that letters uncollected for two years may be disposed of without refund.'],
        caution: 'Travel only after receiving the documented collection notification.',
        next: 'For service clarification, use the recorded KNEC contacts or call 0719 093 000.'
      } }
    ])
  }),
  'ver-results': Object.freeze({
    introduction: "✅ *Confirmation of Results*\n\nNeed KNEC to confirm examination results to an employer or institution? I’ll explain what this service produces, who can request it and how the documented QMIS process works.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What it means', description: 'Understand confirmation of results', claimIds: ['purpose','recipient'], narrative: {
        opening: 'Confirmation of Results is an official statement used by an employer or institution to verify a KNEC examination record.',
        example: 'A university or employer may need KNEC—not only the applicant—to confirm that the submitted certificate or result slip matches the official record.',
        points: ['It is addressed to the receiving institution.', 'It is not a replacement certificate.', 'It is not a results correction, query or foreign-qualification equation.'],
        next: 'Choose *Who can request it* to understand the applicant and recipient roles.'
      } },
      { id: 'eligibility', title: '👥 Who can request it', description: 'Applicant and institution routes', claimIds: ['eligible-requesters','recipient'], narrative: {
        opening: 'The request may begin with an institution or with an individual applicant, but the confirmation is prepared for the receiving employer or institution.',
        points: ['An institution may submit employee or student records confidentially for verification.', 'An individual may apply through QMIS for a statement addressed to the receiving institution.', 'The statement cannot simply be redirected to another recipient or treated as the candidate’s certificate.'],
        next: 'Choose *What to prepare* before applying.'
      } },
      { id: 'requirements', title: '📋 What to prepare', description: 'Evidence-backed application details', claimIds: ['apply','separate-examinations','applicant-contact','missing-copy'], narrative: {
        opening: 'Prepare enough information to identify the examination and the institution that should receive the confirmation.',
        points: ['Examination identity and school or centre details', 'Certificate, result slip or permitted certified results printout', 'Receiving institution’s address', 'Applicant contact address and mobile number', 'For business or technical examinations: the applicable series'],
        caution: 'Submit each examination in its own application. Historical primary-result restrictions may affect the acceptable evidence.',
        next: 'Choose *Application roadmap* for the documented QMIS sequence.'
      } },
      { id: 'process', title: '🗺️ Application roadmap', description: 'Submit and follow the QMIS stages', claimIds: ['historical-qmis-sequence','payment-prompt','portal-sequence'], narrative: {
        opening: 'The documented process moves from examination identification to recipient details, evidence review and payment.',
        steps: ['Open QMIS and select *Confirmation*.', 'Enter the examination, year and series where applicable.', 'Use *Find* and confirm the displayed candidate name.', 'Enter the receiving institution’s details.', 'Attach every item displayed in the Required List.', 'Submit for verification, then check *Status* for the payment prompt.'],
        caution: 'Follow the current portal prompt; do not accept payment instructions sent through unofficial chat messages.',
        next: 'Choose *Fees & timelines* before planning delivery.'
      } },
      { id: 'fees-timelines', title: '🕒 Fees & timeline', description: 'Published tariffs and processing guidance', claimIds: ['fees','outside-email-courier','modular-charging','single-group-charging','processing-clock'], showLimitations: true, narrative: {
        opening: 'The 2026 charter lists KES 2,320 per certificate within Kenya and KES 3,480 per certificate outside Kenya.',
        points: ['Outside-Kenya email sending is additionally listed at KES 1,392.', 'Optional courier charges are paid by the client.', 'Modular courses may be charged per certificate and per module.', 'The published processing guidance is 10 working days after complete, accurate documentation is received.'],
        caution: 'This is not an exact completion promise. Historical examinations may take longer, and the final quote depends on the request structure and destination.',
        next: 'Choose *Delivery & support* for the remaining safeguards.'
      } },
      { id: 'delivery-support', title: '📬 Delivery & support', description: 'Recipient, dispatch and exceptions', claimIds: ['historical-results','delivery-conflict','archives-contact'], narrative: {
        opening: 'Delivery must preserve the purpose of confirmation: trusted communication to the named receiving institution.',
        points: ['Examinations from 1926–1984 may require longer processing.', 'Recorded sources differ on some older fax, mail, email and courier arrangements.', 'Current delivery and payment instructions should be confirmed before relying on a complete quotation.'],
        caution: 'Do not ask NURU to redirect the statement to a different institution.',
        next: 'For current delivery clarification, call 0719 093 000 or use the recorded KNEC enquiry channels.'
      } }
    ])
  }),
  'foreign-equation': Object.freeze({
    introduction: "🌍 *Equation of Foreign Qualifications*\n\nHave a qualification awarded outside the relevant KNEC framework? I’ll explain the documented equation process, authentication requirements and important eligibility boundaries.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What equation means', description: 'Understand the purpose and limits', claimIds: ['scope','recipient'], narrative: {
        opening: 'Equation is KNEC’s evaluation of an eligible qualification against the applicable Kenyan examination framework. It does not simply rename a foreign certificate.',
        example: 'A receiving institution may require an equation letter to understand how an eligible overseas school qualification relates to a Kenyan level.',
        points: ['The letter is prepared for its addressed institution.', 'It is not meant for copying or redirecting to another recipient.', 'Institution-based certificates are excluded by the recorded guideline.'],
        next: 'Choose *Eligibility boundaries* before preparing an application.'
      } },
      { id: 'eligibility', title: '🎓 Eligibility boundaries', interactiveTitle: '🎓 Eligibility rules', description: 'Awarding body and study conditions', claimIds: ['awarding-body','advanced-level','kcse-subjects','study-duration'], narrative: {
        opening: 'Eligibility depends on the awarding body, qualification level, subjects and completed study—not only possession of a certificate.',
        points: ['The awarding board must be accredited or legally authorised to examine and issue certificates.', 'Applicants must meet the corresponding KNEC course-entry requirements.', 'KCSE-level equation guidance specifies at least seven subjects, including Mathematics and a language.', 'Required study years or contact hours must have been completed.'],
        caution: 'NURU cannot decide equivalence or guarantee that a qualification will be equated.',
        next: 'Choose *Authentication* because processing cannot begin without it.'
      } },
      { id: 'requirements', title: '📋 What to prepare', description: 'Qualification and identity evidence', claimIds: ['application','learner-evidence','translation','additional-evidence'], narrative: {
        opening: 'The application must explain both the qualification and why the equation letter is needed.',
        points: ['A request stating the purpose and receiving institution', 'Qualification certificates and supporting academic evidence', 'Identity documentation and applicant contact details', 'Primary-level evidence for Ordinary or Advanced Level applications', 'An accepted translation where documents are not in English or Kiswahili'],
        caution: 'Where no established equation criteria exist, KNEC may request syllabus, assessment, sample-paper, grading or other evidence.',
        next: 'Choose *Authentication* for the mandatory direct-verification route.'
      } },
      { id: 'authentication', title: '🔐 Authentication', description: 'Direct verification by the awarding body', claimIds: ['authentication','authentication-route'], narrative: {
        opening: 'Authentication is a direct trust check between the awarding body and KNEC.',
        steps: ['Ask the issuing examination body to verify the qualification directly to KNEC.', 'The recorded route sends that confirmation to the KNEC Chief Executive Officer.', 'Ensure the qualification details in the application match the authentication.', 'Wait for KNEC to receive the direct confirmation; processing begins only after it arrives.'],
        caution: 'An applicant forwarding their own verification is not the documented substitute for awarding-body authentication.',
        next: 'Choose *Application & payment* for the QMIS stages.'
      } },
      { id: 'process', title: '🗺️ Application & payment', interactiveTitle: '🗺️ Apply & pay', description: 'Submit through QMIS safely', claimIds: ['application','payment-prompt'], narrative: {
        opening: 'The application itself is submitted through QMIS, while payment follows the system-generated status prompt.',
        steps: ['Open the equation service in QMIS.', 'Upload the request, qualification evidence, identity documents and required supporting material.', 'Submit the application for review.', 'Check QMIS Status for the system-generated M-Pesa prompt.', 'Use only the documented payment route.'],
        caution: 'The guideline does not accept manual applications or bank-deposit slips and says other payment methods are invalid.',
        next: 'Choose *Fees & support* before making final arrangements.'
      } },
      { id: 'fees-timelines', title: '💳 Fees & support', description: 'Published fee and unresolved timing', claimIds: ['fee','processing-clock','enquiries'], showLimitations: true, narrative: {
        opening: 'The recorded guideline lists KES 3,480 per equation letter, including registered mail, plus KES 928 where email dispatch applies.',
        points: ['The 2026 charter publishes 10 working days from receipt of complete, accurate documentation.', 'The 2025 guideline instead counts 10 working days from payment, so the starting event remains unresolved.', 'Treat the period as processing guidance—not a guaranteed exact completion date.', 'Qualification-specific eligibility still requires KNEC assessment.'],
        caution: 'Confirm the current portal tariff and applicable timeline before payment.',
        next: 'For clarification, call 0719 093 000 or use the recorded equation and archives enquiry channels.'
      } }
    ])
  }),
  'results-query': Object.freeze({
    introduction: "📊 *Examination Results Query*\n\nIs a result missing, pending, incorrectly captured or cancelled? I’ll help you identify the right query route without confusing it with results confirmation.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What this query covers', interactiveTitle: '📖 Query coverage', description: 'Identify the results issue', claimIds: ['service','published-query-categories'], narrative: {
        opening: 'A results query asks KNEC to review a specific concern in an examination result. It is different from asking KNEC to confirm already-issued results to an employer or institution.',
        example: 'A learner shown as missing a paper they sat may need a results query; an employer checking an existing certificate needs Confirmation of Results instead.',
        points: ['Missing or incorrectly captured marks or grades', 'Missing subjects or papers', 'Registration-related pending results', 'Pending results linked to suspected irregularities', 'Appeals involving cancelled results'],
        next: 'Choose *Correct submission route* because different cases require controlled supporting evidence.'
      } },
      { id: 'process', title: '🧭 Correct submission route', interactiveTitle: '🧭 Correct route', description: 'Institutional and online channels', claimIds: ['official-query-route','qmis-generic-route'], narrative: {
        opening: 'The recorded public route involves the head of institution or Sub-County Director of Education together with the applicable online process.',
        steps: ['Identify the exact results issue and examination.', 'Contact the responsible institution or education office for the authorised route.', 'Select the relevant query type in QMIS.', 'Complete the displayed fields and attach every item in the Required List.', 'Submit, confirm the success feedback and monitor the request through *Status*.'],
        caution: 'Do not use a generic complaint route for a formal results query.',
        next: 'Choose *What to prepare* before submission.'
      } },
      { id: 'requirements', title: '📋 What to prepare', description: 'Case-specific evidence', claimIds: ['published-query-categories','qmis-generic-route'], narrative: {
        opening: 'The evidence should match the exact problem being raised rather than a broad request to “check the results.”',
        points: ['Correct examination, year, centre and candidate identity details', 'The precise subject, paper, grade, mark or status being questioned', 'Documents displayed by the selected QMIS Required List', 'Institutional or education-office support required for the applicable route'],
        caution: 'The current universal checklist for every query category has not been confirmed, so NURU will not invent one.',
        next: 'Choose *Deadlines & penalties* before delaying submission.'
      } },
      { id: 'fees-timelines', title: '🕒 Deadlines & penalties', description: 'Published rule and unresolved conflict', claimIds: ['charter-query-window','charter-late-penalties','deadline-conflict'], showLimitations: true, narrative: {
        opening: 'The 2026 charter says examination-result queries should be raised within 30 working days after release.',
        points: ['Listed late-query penalties are KES 5,000 for KCSE, post-school and teacher examinations.', 'Listed late-query penalties are KES 3,000 for KCPE, KPSEA/KILEA and KJSEA/KPLEA.', 'An older captured page uses 30 calendar days, creating a conflict that still requires authoritative resolution.'],
        caution: 'Confirm the examination, year, query type and triggering event before applying any deadline or penalty.',
        next: 'Submit promptly through the authorised route; for clarification call 0719 093 000.'
      } },
      { id: 'tracking-support', title: '🔎 Tracking & special cases', interactiveTitle: '🔎 Special-case tracking', description: 'Follow progress and protect distinctions', claimIds: ['qmis-generic-route','deadline-conflict'], narrative: {
        opening: 'After successful submission, use QMIS Status to follow the request.',
        points: ['Keep the submission evidence and any reference generated by the portal.', 'Pending irregularity cases and appeals against cancelled results may follow different evidentiary rules.', 'A query does not guarantee that a result will be changed.'],
        caution: 'NURU cannot access an individual result record or predict the review outcome.',
        next: 'Use the institution or education-office route for case-specific follow-up.'
      } }
    ])
  }),
  'photo-amendment': Object.freeze({
    introduction: "🖼️ *Photo Amendment*\n\nIs the photograph attached to an examination record incorrect? I’ll explain the documented photo-correction journey and the limits that still require KNEC confirmation.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What it means', description: 'Understand photo amendment', claimIds: ['service','no-fixed-checklist'], narrative: {
        opening: 'Photo Amendment is a separate examination-record query used to request review of an incorrect photograph associated with a record.',
        example: 'If the photograph displayed against the located examination record belongs to the wrong person, the authorised requester may need to submit a photo-amendment query with supporting evidence.',
        caution: 'The current eligibility rules, authorised requester and photo specifications still require confirmation. A request is not automatic approval.',
        next: 'Choose *What to prepare* before using the historical QMIS route.'
      } },
      { id: 'requirements', title: '📋 What to prepare', description: 'Known preparation and open requirements', claimIds: ['historical-form-sequence','no-fixed-checklist'], narrative: {
        opening: 'The recorded screen expects the examination identity, a proposed correct photograph and documents selected from a Required List.',
        points: ['Examination, year and series details', 'The information needed to locate the examination record', 'The proposed correct photograph', 'Every supporting item displayed in the portal’s Required List'],
        caution: 'The source does not establish one current universal attachment checklist or photo specification, so NURU will not invent either.',
        next: 'Choose *QMIS roadmap* for the documented sequence.'
      } },
      { id: 'process', title: '🗺️ QMIS roadmap', description: 'Follow the documented screens', claimIds: ['historical-form-sequence'], narrative: {
        opening: 'The historical QMIS guide shows this sequence:',
        steps: ['Select *Photo Amendment*.', 'Enter the examination, year and series.', 'Use *Find* to display the existing photograph.', 'Upload the proposed correct photograph.', 'Attach each document requested by the Required List.', 'Review the details and submit.'],
        caution: 'This is historical screen evidence and must still be checked against the live portal.',
        next: 'Choose *Tracking & limits* after submission.'
      } },
      { id: 'tracking-support', title: '🔎 Tracking & limits', description: 'Monitor safely after submission', claimIds: ['generic-submission-status','no-fixed-checklist'], showLimitations: true, narrative: {
        opening: 'After submission, confirm that QMIS displayed success feedback and use *Status* to monitor the query.',
        points: ['Keep the portal submission evidence.', 'Do not interpret an unfamiliar status without current KNEC guidance.', 'No universal current fee or deadline is established by the recorded photo-amendment evidence.'],
        caution: 'NURU cannot inspect the application or promise that the photograph will be changed.',
        next: 'For current eligibility, specifications, fees or deadlines, call 0719 093 000.'
      } }
    ])
  }),
  'direct-recovery': Object.freeze({
    introduction: "📂 *Direct Recovery of Examination Documents*\n\nWas an examination document never received, delivered with incorrect details or found spoilt? I’ll help you distinguish direct recovery from replacement after loss and follow the documented query route.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What direct recovery means', interactiveTitle: '📖 Direct recovery', description: 'Understand the service boundary', claimIds: ['service','published-recovery-categories','service-boundary'], narrative: {
        opening: 'Direct Recovery is a query about an examination document that was missing, spoilt or not correctly received through the expected process.',
        example: 'If a school did not receive a candidate’s result slip or a dispatched certificate contains incorrect candidate or centre details, the appropriate route may be Direct Recovery.',
        points: ['It can concern result slips, certificates or examination printouts.', 'It covers non-receipt, spoilage and documented detail problems.', 'It is not the service for an original certificate lost after the owner collected it.'],
        next: 'Choose *Which service do I need?* before starting an application.'
      } },
      { id: 'eligibility', title: '🧭 Which service do I need?', interactiveTitle: '🧭 Choose your service', description: 'Choose recovery or certification', claimIds: ['published-recovery-categories','service-boundary'], narrative: {
        opening: 'The key question is what happened to the document and when.',
        points: ['Never received through the expected channel → explore Direct Recovery.', 'Received with incorrect candidate or centre details → explore the applicable recovery query.', 'Spoilt before proper receipt or use → confirm the Direct Recovery route.', 'Collected and later lost or destroyed → use the separate Certification Letter service.'],
        caution: 'Direct Recovery must not be presented as a promise to replace a certificate that was lost after collection.',
        next: 'Choose *Submission roadmap* for the documented route.'
      } },
      { id: 'process', title: '🗺️ Submission roadmap', description: 'Institutional route and QMIS steps', claimIds: ['official-query-route','qmis-generic-route'], narrative: {
        opening: 'The documented journey combines the responsible institution or education office with the Direct Recovery form in QMIS.',
        steps: ['Identify the exact document and the problem: missing, spoilt or incorrect details.', 'Begin through the head of institution or Sub-County Director of Education where the public query route requires it.', 'Open *Query* in QMIS and select *Direct Recovery*.', 'Complete the generated form and attach every item displayed in the Required List.', 'Review the captured details and attachments.', 'Submit, check for success feedback and monitor the query through *Status*.'],
        caution: 'The current attachment and payment requirements differ by document type and have not been universally confirmed.',
        next: 'Choose *Deadlines & evidence gaps* before delaying the query.'
      } },
      { id: 'fees-timelines', title: '🕒 Deadlines & evidence gaps', interactiveTitle: '🕒 Deadlines & gaps', description: 'Published window and its limits', claimIds: ['certificate-window','service-boundary'], showLimitations: true, narrative: {
        opening: 'The 2026 charter says certificate queries should be raised within 60 working days after dispatch of certificates.',
        points: ['The starting event is dispatch of certificates.', 'This does not automatically establish the same deadline for result slips or every printout.', 'It does not govern a certificate that was collected and later lost.'],
        caution: 'The exact deadline, evidence and any payment must be confirmed for the document and examination involved.',
        next: 'Raise the query promptly through the authorised route or call 0719 093 000 for clarification.'
      } },
      { id: 'tracking-support', title: '🔎 Tracking & safe follow-up', interactiveTitle: '🔎 Safe follow-up', description: 'Monitor without exposing records', claimIds: ['qmis-generic-route','service-boundary'], narrative: {
        opening: 'After a successful submission, use QMIS Status and retain the portal’s submission evidence.',
        points: ['Confirm that the portal displayed successful submission feedback.', 'Use the examination and query details requested by Status.', 'Follow up through the responsible institution or education office where applicable.', 'Move to the Certification Letter service if the facts show loss after collection.'],
        caution: 'NURU cannot inspect an individual query, retrieve a document or guarantee the outcome.',
        next: 'For case-specific clarification, call the KNEC switchboard on 0719 093 000.'
      } }
    ])
  }),
  'professional-payment-query': Object.freeze({
    introduction: "💳 *Contracted Professional Payment Query*\n\nWere you engaged for examination work and need to raise a nonpayment, underpayment or overpayment query? I’ll explain the documented QMIS route while protecting your identity and payment information.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What this query covers', interactiveTitle: '📖 Query coverage', description: 'Understand payment-query categories', claimIds: ['service','contract-obligations'], narrative: {
        opening: 'This service is for contracted examination professionals raising a query about payment connected to documented examination work.',
        example: 'A contracted professional who completed assigned examination duties but believes the recorded payment is missing or differs from the expected amount may need a payment query.',
        points: ['Nonpayment', 'Underpayment', 'Overpayment'],
        caution: 'Submitting a query does not prove entitlement or establish the amount payable. KNEC must review the contract and supporting facts.',
        next: 'Choose *What to prepare* before opening QMIS.'
      } },
      { id: 'requirements', title: '📋 What to prepare', description: 'Work and payment facts shown by QMIS', claimIds: ['historical-form-fields','historical-attachments','contract-obligations'], narrative: {
        opening: 'Prepare accurate facts that connect the work performed, the examination and the payment concern.',
        points: ['Examination, year and series', 'Position or role worked', 'Nature of the query', 'Amount expected and amount received', 'Institution where the work was performed', 'A clear factual description', 'Documents displayed by the portal’s Required List'],
        caution: 'The historical guide illustrates a declaration form and attendance register, but they are not confirmed as a universal current checklist.',
        next: 'Choose *QMIS roadmap* for the documented form sequence.'
      } },
      { id: 'process', title: '🗺️ QMIS roadmap', description: 'Complete the payment-query form', claimIds: ['historical-form-fields','historical-attachments'], narrative: {
        opening: 'The historical QMIS screen follows a fact-by-fact investigation format.',
        steps: ['Sign in to the official QMIS portal.', 'Open *Payment Queries* for contracted professionals.', 'Enter the examination, year, series and position worked.', 'Select the nature of the query.', 'Enter the expected and received amounts exactly as documented.', 'Identify the institution and provide a concise factual description.', 'Attach the documents requested by the Required List, then submit.'],
        caution: 'The live fields and attachment list still require current confirmation.',
        next: 'Choose *Privacy & security* before entering personal information.'
      } },
      { id: 'safety-support', title: '🔒 Privacy & security', description: 'Keep identity and payment data safe', claimIds: ['privacy-boundary'], narrative: {
        opening: 'Payment queries can involve sensitive identity and financial facts. Enter them only inside the official QMIS portal.',
        points: ['Do not send a national ID number through WhatsApp.', 'Do not send passwords, OTPs, payment credentials or private records to NURU.', 'Do not share screenshots containing personal or banking information.', 'Use the official portal address and verify it before signing in.'],
        caution: 'NURU can explain the process but cannot receive, store or investigate your private payment record.',
        next: 'Choose *Tracking & expectations* after submission.'
      } },
      { id: 'tracking-support', title: '🔎 Tracking & expectations', interactiveTitle: '🔎 Track expectations', description: 'Follow up without false promises', claimIds: ['contract-obligations','privacy-boundary'], showLimitations: true, narrative: {
        opening: 'Retain the submission evidence and monitor the query through the official portal or authorised KNEC channel.',
        points: ['Provide accurate, adequate, factual and timely supporting information.', 'Keep the query focused on the documented work and payment difference.', 'No verified payment-query resolution period is established by the recorded evidence.'],
        caution: 'NURU must not promise payment, calculate entitlement or predict an investigation outcome.',
        next: 'For the current escalation owner or processing expectations, call 0719 093 000.'
      } }
    ])
  }),
  'qmis-navigation': Object.freeze({
    introduction: "🌐 *QMIS Navigation & Status Guide*\n\nNew to QMIS or unsure where to find an application, attachment, payment prompt or status? I’ll guide you through the documented screens without asking for your password or private records.\n\n✨ What would you like to explore?",
    topics: Object.freeze([
      { id: 'overview', title: '📖 What QMIS does', description: 'Understand the portal and its limits', claimIds: ['purpose','home-menu','query-menu'], narrative: {
        opening: 'QMIS is KNEC’s online query-management system. It lets clients raise supported examination queries, attach evidence and monitor progress while KNEC staff process the request internally.',
        example: 'Instead of sending documents through an ordinary chat, a user selects the correct QMIS service, completes its form, uploads the requested evidence and later checks Status.',
        points: ['Documented home controls include Query, Status, Confirmation, Certification and Equation.', 'The Query area includes amendment, recovery, results and payment-query services.', 'NURU explains navigation but cannot enter, view, approve or alter an application.'],
        next: 'Choose *Create an account* if you have not registered.'
      } },
      { id: 'registration', title: '🆕 Create an account', description: 'Follow the current public registration screen', claimIds: ['access-url','current-public-login','registration-fields','credential-warning'], narrative: {
        opening: 'Start at the secure QMIS address: *https://qmis.knec.ac.ke*. The live public page currently shows *Register here* beneath the Online Services Portal sign-in area.',
        steps: ['Open the secure HTTPS QMIS address in your browser.', 'Select *Register here*.', 'On *Create Account*, enter the requested full name, mobile number and postal address.', 'Complete the selectable field shown by the portal.', 'Enter a valid email address and confirm it carefully.', 'Review the details before selecting *Create Account*.'],
        caution: 'Use an email and phone you control. Never send the resulting username, password or OTP to NURU.',
        next: 'Choose *Login & password help* for the next stage.'
      } },
      { id: 'login-security', title: '🔐 Login & password help', description: 'Use the current public access choices safely', claimIds: ['current-public-login','login','password-recovery','credential-warning'], narrative: {
        opening: 'The live public page currently accepts *Username / Email* and *Password* and also provides *Continue with eCitizen*.',
        steps: ['Open the official QMIS portal.', 'Choose the appropriate displayed sign-in route.', 'If using QMIS credentials, enter them privately and continue.', 'If access is lost, use *Forgot password?* and the *Reset Password* panel for the registered email address.', 'Follow only instructions displayed by the official portal.'],
        caution: 'The current labels are verified, but NURU has not tested the outcome of sign-in, eCitizen or password reset. NURU will never ask you to disclose credentials or an OTP.',
        next: 'Choose *Choose the right service* after signing in.'
      } },
      { id: 'service-map', title: '🧭 Choose the right service', interactiveTitle: '🧭 Choose a service', description: 'Understand the documented home menu', claimIds: ['home-menu','query-menu'], narrative: {
        opening: 'Choose the service by the outcome you need—not simply because all services appear inside QMIS.',
        points: ['*Query* — amendments, direct recovery, results and payment concerns', '*Status* — follow an already-submitted query', '*Confirmation* — verify results to a receiving institution', '*Certification* — certification letter after loss or damage', '*Equation* — evaluation of an eligible foreign qualification', '*Change Password / Logout* — account security controls'],
        caution: 'Similar-looking services have different evidence, fees and recipients. Choose carefully before uploading documents.',
        next: 'Choose *Submit an application* for the common workflow.'
      } },
      { id: 'process', title: '📤 Submit an application', description: 'Complete forms and attachments', claimIds: ['generic-submission','attachments'], narrative: {
        opening: 'Although each service has its own fields, the documented submission pattern is consistent.',
        steps: ['Open the appropriate service or query type.', 'Complete every displayed field using accurate information.', 'Review the service-specific Required List.', 'Select each required item and attach the corresponding file.', 'Check the form and uploaded documents.', 'Select *Submit* and read the resulting feedback carefully.'],
        caution: 'The Required List changes by service. Do not reuse a checklist from another application or upload private documents through WhatsApp.',
        next: 'Choose *Payments & notifications* to understand what happens after verification.'
      } },
      { id: 'payments-notifications', title: '💳 Payments & notifications', interactiveTitle: '💳 Payments & notices', description: 'Follow official prompts after verification', claimIds: ['post-verification-payment','document-notification'], narrative: {
        opening: 'The documented process places payment after document verification—not before the portal or KNEC provides the applicable instructions.',
        steps: ['Submit the application and wait for verification.', 'Check QMIS Status and official messages.', 'Follow the stated amount, pay-bill and account details only after they are issued through the documented channel.', 'Keep payment evidence.', 'Watch for email or SMS notification when documents are ready for collection.'],
        caution: 'Do not send payment credentials to NURU and do not trust payment instructions from an unverified chat.',
        next: 'Choose *Track an application* for status guidance.'
      } },
      { id: 'tracking-support', title: '🔎 Track an application', description: 'Use Status and understand limits', claimIds: ['status-tracking','credential-warning'], showLimitations: true, narrative: {
        opening: 'Use the documented *Status* control to monitor a submitted query.',
        steps: ['Sign in to QMIS.', 'Select *Status*.', 'Enter the examination and query details requested by the screen, such as examination, index number and year.', 'Review the displayed result and any official next instruction.', 'Keep the submission and payment evidence for follow-up.'],
        caution: 'The historical guides do not define every possible status label. NURU cannot inspect your account or safely interpret an undocumented label as approval, rejection or completion.',
        next: 'For an unfamiliar status or current portal problem, call 0719 093 000 without sharing your password or OTP.'
      } }
    ])
  })
});

const FAMILIES = Object.freeze({
  registration: Object.freeze([
    { id: 'overview', title: '📖 Service overview', description: 'Understand this examination service', kinds: ['orientation'] },
    { id: 'eligibility', title: '🎓 Eligibility & scope', description: 'Who and what the evidence covers', kinds: ['requirement','orientation'] },
    { id: 'requirements', title: '📋 Requirements', description: 'Documents and information to prepare', kinds: ['requirement'] },
    { id: 'process', title: '🗺️ Registration roadmap', interactiveTitle: '🗺️ How to register', description: 'Follow the documented steps', kinds: ['step'] },
    { id: 'fees-timelines', title: '🗓️ Dates & fees', description: 'Scoped dates, charges and cautions', kinds: ['timeline','fee'] },
    { id: 'exceptions', title: '⚠️ Special situations', description: 'Exceptions and unresolved conditions', kinds: ['exception'] },
    SOURCE_TOPIC
  ]),
  certificates: Object.freeze([
    { id: 'overview', title: '📖 Service overview', description: 'Understand the document service', kinds: ['orientation'] },
    { id: 'requirements', title: '📋 What to prepare', description: 'Supported application requirements', kinds: ['requirement'] },
    { id: 'process', title: '🗺️ Application roadmap', description: 'Follow the documented procedure', kinds: ['step'] },
    { id: 'fees-timelines', title: '🕒 Fees & timelines', description: 'Verified charges and estimates', kinds: ['fee','timeline'] },
    { id: 'delivery-support', title: '☎️ Delivery & support', description: 'Collection, delivery and assistance', kinds: ['contact','exception'] },
    SOURCE_TOPIC
  ]),
  verifications: Object.freeze([
    { id: 'overview', title: '📖 What this service does', description: 'Purpose and important distinctions', kinds: ['orientation'] },
    { id: 'eligibility', title: '👥 Who can apply', description: 'Supported applicants and scope', kinds: ['requirement','orientation'] },
    { id: 'requirements', title: '📋 What to prepare', description: 'Evidence-backed requirements', kinds: ['requirement'] },
    { id: 'process', title: '🗺️ Application roadmap', description: 'Follow the documented procedure', kinds: ['step'] },
    { id: 'fees-timelines', title: '🕒 Fees & timelines', description: 'Scoped charges and processing guidance', kinds: ['fee','timeline'] },
    { id: 'delivery-support', title: '☎️ Delivery & support', description: 'Delivery, tracking and escalation', kinds: ['contact','exception'] },
    SOURCE_TOPIC
  ]),
  queries: Object.freeze([
    { id: 'overview', title: '📖 What this query covers', interactiveTitle: '📖 Query coverage', description: 'Understand the service boundary', kinds: ['orientation'] },
    { id: 'requirements', title: '📋 What to prepare', description: 'Supported documents and details', kinds: ['requirement'] },
    { id: 'process', title: '🗺️ Submission roadmap', description: 'Follow the documented procedure', kinds: ['step'] },
    { id: 'fees-timelines', title: '🕒 Fees & deadlines', description: 'Verified rules and conflicts', kinds: ['fee','timeline'] },
    { id: 'tracking-support', title: '☎️ Tracking & support', description: 'Follow-up, exceptions and help', kinds: ['contact','exception'] },
    SOURCE_TOPIC
  ]),
  faqs: Object.freeze([
    { id: 'overview', title: '📖 What you should know', interactiveTitle: '📖 What to know', description: 'Key evidence-backed information', kinds: ['orientation'] },
    { id: 'process', title: '🧭 How to proceed', description: 'Available documented steps', kinds: ['step'] },
    { id: 'requirements', title: '📋 What to prepare', description: 'Available supported requirements', kinds: ['requirement'] },
    { id: 'safety-support', title: '🔒 Safety & support', description: 'Exceptions and official assistance', kinds: ['exception','contact'] },
    SOURCE_TOPIC
  ])
});

function profileFor(article) {
  if (article.id === 'biodata-amendment') return BIODATA_PROFILE;
  if (SERVICE_PROFILES[article.id]) return SERVICE_PROFILES[article.id];
  const candidates = FAMILIES[article.category] || FAMILIES.faqs;
  const kinds = new Set(article.claims.map(claim => claim.kind));
  const topics = candidates.filter(topic => topic.id === 'sources' || topic.kinds.some(kind => kinds.has(kind)));
  return Object.freeze({
    introduction: `✨ *${article.title}*\n\nI can guide you through the information supported by the recorded KNEC sources.\n\nWhat would you like to explore?`,
    topics: Object.freeze(topics.length ? topics : [SOURCE_TOPIC])
  });
}

const TOPIC_IDS = Object.freeze(new Set([
  ...BIODATA_PROFILE.topics.map(topic => topic.id),
  ...Object.values(SERVICE_PROFILES).flatMap(profile => profile.topics.map(topic => topic.id)),
  ...Object.values(FAMILIES).flat().map(topic => topic.id)
]));

module.exports = { BIODATA_PROFILE, SERVICE_PROFILES, FAMILIES, TOPIC_IDS, profileFor };
