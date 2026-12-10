'use strict';

/**
 * Phase 5 Menu Tree
 *
 * This file defines conversation navigation only.
 * It does NOT publish or render KNEC knowledge-base answers.
 *
 * Leaf nodes may expose semantic hooks that Phase 6 will later
 * connect to approved knowledge-base records.
 */

const MENU_TREE = Object.freeze({
  id: 'root',
  type: 'menu',
  title: 'KNEC NURU',
  children: [
    {
      id: 'registration',
      type: 'menu',
      title: 'Examinations & Registration',
      interactiveTitle: '📝 Exams & Registration',
      emoji: '📝',
      description: 'Assessment registration, examination series and programme guidance',
      prompt: "✨ *Great choice!*\n\nLet's find the examination service you're looking for.\n\n*Which category would you like to explore?*",
      children: [
        {
          id: 'registration.kcse',
          type: 'knowledge_hook',
          title: 'KCSE Registration',
          emoji: '🎓',
          action: { type: 'knowledge_lookup', articleId: 'reg-kcse' }
        },
        {
          id: 'registration.kpsea',
          type: 'knowledge_hook',
          title: 'KPSEA Registration',
          emoji: '📘',
          action: { type: 'knowledge_lookup', articleId: 'reg-kpsea' }
        },
        {
          id: 'registration.kjsea',
          type: 'knowledge_hook',
          title: 'KJSEA Registration',
          emoji: '📗',
          action: { type: 'knowledge_lookup', articleId: 'reg-kjsea' }
        },
        {
          id: 'registration.kilea',
          type: 'knowledge_hook',
          title: 'KILEA Registration',
          emoji: '🧩',
          action: { type: 'knowledge_lookup', articleId: 'reg-kilea' }
        },
        {
          id: 'registration.kplea',
          type: 'knowledge_hook',
          title: 'KPLEA Registration',
          emoji: '🌟',
          action: { type: 'knowledge_lookup', articleId: 'reg-kplea' }
        },
        {
          id: 'registration.business-technical',
          type: 'menu',
          title: 'Business & Technical Examinations',
          interactiveTitle: '🛠️ Business & Technical',
          emoji: '🛠️',
          children: [
            {
              id: 'registration.business-technical.registration',
              type: 'knowledge_hook',
              title: 'General Registration Guidance',
              interactiveTitle: '🧭 Registration Guide',
              emoji: '🧭',
              action: { type: 'knowledge_lookup', articleId: 'reg-tvet' }
            },
            {
              id: 'registration.business-technical.business',
              type: 'menu',
              title: 'Business Examinations',
              emoji: '📚',
              children: [
                {
                  id: 'registration.business-technical.business.stage-i',
                  type: 'knowledge_hook',
                  title: 'Business Stage I',
                  emoji: '📕',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-business-stage-i' }
                },
                {
                  id: 'registration.business-technical.business.stage-ii',
                  type: 'knowledge_hook',
                  title: 'Business Stage II',
                  emoji: '📙',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-business-stage-ii' }
                },
                {
                  id: 'registration.business-technical.business.stage-iii',
                  type: 'knowledge_hook',
                  title: 'Business Stage III',
                  emoji: '📗',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-business-stage-iii' }
                },
                {
                  id: 'registration.business-technical.business.tep-certificate',
                  type: 'knowledge_hook',
                  title: 'TEP Certificate',
                  emoji: '📜',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-business-tep-certificate' }
                },
                {
                  id: 'registration.business-technical.business.tep-diploma',
                  type: 'knowledge_hook',
                  title: 'TEP Diploma',
                  emoji: '🎓',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-business-tep-diploma' }
                }
              ]
            },
            {
              id: 'registration.business-technical.technical',
              type: 'menu',
              title: 'Technical Examinations',
              interactiveTitle: '🧰 Technical Exams',
              emoji: '🧰',
              children: [
                {
                  id: 'registration.business-technical.technical.artisan',
                  type: 'knowledge_hook',
                  title: 'Artisan',
                  emoji: '🔧',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-technical-artisan' }
                },
                {
                  id: 'registration.business-technical.technical.craft',
                  type: 'knowledge_hook',
                  title: 'Craft',
                  emoji: '🛠️',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-technical-craft' }
                },
                {
                  id: 'registration.business-technical.technical.diploma',
                  type: 'knowledge_hook',
                  title: 'Diploma',
                  emoji: '🎓',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-technical-diploma' }
                },
                {
                  id: 'registration.business-technical.technical.higher-diploma',
                  type: 'knowledge_hook',
                  title: 'Higher Diploma',
                  emoji: '🏅',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-technical-higher-diploma' }
                },
                {
                  id: 'registration.business-technical.technical.old-higher-diploma',
                  type: 'knowledge_hook',
                  title: 'Old Higher Diploma',
                  emoji: '🗂️',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-technical-old-higher-diploma' }
                }
              ]
            },
            {
              id: 'registration.business-technical.series',
              type: 'menu',
              title: 'Examination Series',
              emoji: '🗓️',
              children: [
                {
                  id: 'registration.business-technical.series.2026-11',
                  type: 'knowledge_hook',
                  title: 'November 2026',
                  emoji: '📅',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-series-2026-11' }
                },
                {
                  id: 'registration.business-technical.series.2027-03',
                  type: 'knowledge_hook',
                  title: 'March 2027',
                  emoji: '📅',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-series-2027-03' }
                },
                {
                  id: 'registration.business-technical.series.2027-07',
                  type: 'knowledge_hook',
                  title: 'July 2027',
                  emoji: '📅',
                  action: { type: 'knowledge_lookup', articleId: 'tvet-series-2027-07' }
                }
              ]
            }
          ]
        }
      ]
    },
    {
      id: 'online-services',
      type: 'menu',
      title: 'QMIS Applications & Queries',
      interactiveTitle: '🌐 QMIS Services',
      emoji: '🌐',
      description: 'Applications, amendments, queries, recovery and portal guidance.',
      prompt: '🌐 *QMIS APPLICATIONS & QUERIES*\n\nChoose the service you need.',
      children: [
        {
          id: 'certificates',
          type: 'menu',
          title: 'Certificates & Verification',
          interactiveTitle: '📄 Certificates',
          emoji: '📄',
          description: 'Certification letters, results confirmation and qualification equation.',
          children: [
            {
              id: 'certificates.replacement',
              type: 'knowledge_hook',
              title: 'Certification Letter (Lost Certificate)',
              interactiveTitle: '📜 Lost Certificate',
              description: 'Certification Letter for a lost or damaged certificate.',
              emoji: '📜',
              action: { type: 'knowledge_lookup', articleId: 'cert-replacement' }
            },
            {
              id: 'verification.results',
              type: 'knowledge_hook',
              title: 'Confirmation of Results',
              interactiveTitle: '✅ Confirm Results',
              description: 'Official confirmation of KNEC examination results.',
              emoji: '✅',
              action: { type: 'knowledge_lookup', articleId: 'ver-results' }
            },
            {
              id: 'verification.foreign-equation',
              type: 'knowledge_hook',
              title: 'Equation of Foreign Qualifications',
              interactiveTitle: '🌍 Foreign Equation',
              description: 'Equation of eligible foreign qualifications.',
              emoji: '🌍',
              action: { type: 'knowledge_lookup', articleId: 'foreign-equation' }
            }
          ]
        },
        {
          id: 'online-services.amendments',
          type: 'menu',
          title: 'Amendments & Corrections',
          interactiveTitle: '✏️ Amendments',
          emoji: '✏️',
          description: 'Biodata and photo amendments.',
          children: [
            {
              id: 'queries.biodata',
              type: 'knowledge_hook',
              title: 'Biodata Amendment',
              interactiveTitle: '🪪 Biodata',
              emoji: '🪪',
              action: { type: 'knowledge_lookup', articleId: 'biodata-amendment' }
            },
            {
              id: 'queries.photo',
              type: 'knowledge_hook',
              title: 'Photo Amendment',
              interactiveTitle: '📸 Photo',
              emoji: '📸',
              action: { type: 'knowledge_lookup', articleId: 'photo-amendment' }
            }
          ]
        },
        {
          id: 'queries.results',
          type: 'knowledge_hook',
          title: 'Examination Results Query',
          interactiveTitle: '📊 Exam Queries',
          emoji: '📊',
          description: 'Missing marks, pending results and examination queries.',
          action: { type: 'knowledge_lookup', articleId: 'results-query' }
        },
        {
          id: 'queries.direct-recovery',
          type: 'knowledge_hook',
          title: 'Direct Recovery',
          interactiveTitle: '📂 Direct Recovery',
          emoji: '📂',
          description: 'Recovery of eligible examination documents.',
          action: { type: 'knowledge_lookup', articleId: 'direct-recovery' }
        },
        {
          id: 'queries.professional-payment',
          type: 'knowledge_hook',
          title: 'Professional Payment Queries',
          interactiveTitle: '💼 Professional Pay',
          emoji: '💼',
          description: 'Contracted professional payment queries.',
          action: { type: 'knowledge_lookup', articleId: 'professional-payment-query' }
        },
        {
          id: 'online-services.qmis',
          type: 'knowledge_hook',
          title: 'QMIS Portal Assistance',
          interactiveTitle: '🌐 Portal Help',
          emoji: '💻',
          description: 'Access QMIS, submit applications and track application status.',
          action: { type: 'knowledge_lookup', articleId: 'qmis-navigation' }
        }
      ]
    },
    {
      id: 'queries',
      type: 'menu',
      title: 'Complaints & Feedback',
      interactiveTitle: '📩 Complaints & Feedback',
      emoji: '📩',
      description: 'Public complaints and feedback support.',
      prompt: '📩 *How can we help with your complaint or feedback?*',
      children: [
        {
          id: 'queries.lodge-complaint',
          type: 'intake_hook',
          title: 'Lodge a Complaint',
          interactiveTitle: '📝 Lodge Complaint',
          emoji: '📝',
          description: 'Record a concern in NURU’s internal feedback register.',
          action: { type: 'feedback_intake', submissionType: 'complaint' }
        },
        {
          id: 'queries.share-feedback',
          type: 'intake_hook',
          title: 'Share Feedback',
          interactiveTitle: '💬 Share Feedback',
          emoji: '💬',
          description: 'Share a compliment, suggestion or general feedback.',
          action: { type: 'feedback_intake', submissionType: 'feedback' }
        },
        {
          id: 'queries.complaints',
          type: 'knowledge_hook',
          title: 'Complaints Information',
          interactiveTitle: '📖 Complaints Info',
          emoji: '📖',
          action: { type: 'knowledge_lookup', articleId: 'public-complaints' }
        }
      ]
    },
    {
      id: 'information',
      type: 'menu',
      title: 'Information & Support',
      interactiveTitle: 'ℹ️ Information & Support',
      emoji: 'ℹ️',
      description: 'Official contacts, public information and scam awareness.',
      prompt: '✨ *How can we support you?*',
      children: [
        {
          id: 'information.general',
          type: 'knowledge_hook',
          title: 'KNEC Contact & Customer Support',
          interactiveTitle: '☎️ KNEC Contacts',
          emoji: '☎️',
          action: { type: 'knowledge_lookup', articleId: 'faq-general' }
        },
        {
          id: 'information.public',
          type: 'knowledge_hook',
          title: 'Requests for Public Information',
          interactiveTitle: '📢 Public Info',
          emoji: '📢',
          action: { type: 'knowledge_lookup', articleId: 'public-information' }
        },
        {
          id: 'information.scam-awareness',
          type: 'knowledge_hook',
          title: 'Fraud & Scam Awareness',
          interactiveTitle: '🛡️ Scam Awareness',
          emoji: '🛡️',
          action: { type: 'knowledge_lookup', articleId: 'faq-scam-awareness' }
        }
      ]
    },
    {
      id: 'ict-support',
      type: 'placeholder',
      title: 'ICT Support & Fault Reporting',
      interactiveTitle: '💻 ICT Support',
      emoji: '💻',
      description: 'Workplace technology fault reporting — Coming Soon.',
      message: "💻 *ICT Support & Fault Reporting*\n\nSoon, KNEC staff will be able to report computer, printer, network and other workplace technology faults through NURU, receive a genuine ticket reference and track progress.\n\n🚧 *Coming Soon*\nThis service is not active yet. No report has been submitted and no ticket has been issued.\n\nMAIN MENU • HELP",
      returnTo: 'root'
    },
    {
      id: 'general-administration',
      type: 'placeholder',
      title: 'General Administration (GA) — Coming Soon',
      interactiveTitle: '🏢 General Admin (GA)',
      emoji: '🏢',
      description: 'Facilities and maintenance reporting — Coming Soon.',
      message: "🏢 *General Administration (GA)*\n\nSoon, users will be able to report facility faults involving taps, washrooms, lighting, furniture and building maintenance, receive a genuine reference number and track progress.\n\n🚧 *Coming Soon*\nThis service is not active yet. No report has been submitted and no reference number has been issued.\n\nMAIN MENU • HELP",
      returnTo: 'root'
    }
  ]
});

module.exports = {
  MENU_TREE
};
