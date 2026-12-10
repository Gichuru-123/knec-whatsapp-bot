'use strict';
const { buildList, buildQuickReply, buildMenuQuickReply, buildIntakeInteractive, buildJourneyInteractive,
  buildJourneyNavigation } = require('./interactivePayload');

const MAX_RENDERED_LENGTH = 1600;

function commandFooter(commands) {
  const available = [];
  if (commands?.back) available.push('BACK');
  if (commands?.mainMenu) available.push('MAIN MENU');
  if (commands?.help) available.push('HELP');
  if (commands?.cancel) available.push('CANCEL');
  return available.length ? `\n_${available.join('  •  ')}_` : '';
}

function clip(value, limit) {
  const chars = Array.from(String(value));
  return chars.length <= limit ? chars.join('') : chars.slice(0, limit - 1).join('') + '…';
}

function renderNarrative(narrative) {
  if (!narrative) return '';
  const lines = [narrative.opening];
  if (narrative.example) lines.push('', `💡 *Simple example*`, narrative.example);
  if (Array.isArray(narrative.points) && narrative.points.length) {
    lines.push('', ...narrative.points.map(value => `• ${value}`));
  }
  if (Array.isArray(narrative.steps) && narrative.steps.length) {
    lines.push('', ...narrative.steps.map((value, index) => `*${index + 1}.* ${value}`));
  }
  if (narrative.caution) lines.push('', `⚠️ *Important*`, narrative.caution);
  if (narrative.next) lines.push('', `🧭 *What next?*`, narrative.next);
  return lines.join('\n');
}

function renderMenu(menu, { welcome = false } = {}) {
  if (!menu || typeof menu.title !== 'string' || !Array.isArray(menu.options)) throw new Error('INVALID_MENU_RESPONSE');
  const lines = [];
  if (welcome) {
    lines.push("👋 *Welcome! I'm NURU ✨, your KNEC digital assistant.*");
    lines.push('');
    lines.push('How can I help you today?');
  } else if (menu.nodeId === 'root') {
    lines.push('✨ *KNEC NURU — Main Menu*');
  } else {
    lines.push(menu.prompt || `✨ *What would you like help with?*`);
  }
  lines.push('');
  for (const option of menu.options) {
    lines.push(`• ${option.emoji ? `${option.emoji} ` : ''}${option.title}`);
    if (menu.nodeId !== 'root' && option.description) lines.push(`   ${option.description}`);
  }
  lines.push('');
  if (menu.nodeId === 'root') {
    lines.push('Tap *VIEW SERVICES* to choose a service.');
    lines.push('');
    lines.push('HELP • MAIN MENU');
    return lines.join('\n');
  }
  lines.push('Tap *VIEW SERVICES* to continue, or type the service name.');
  return lines.join('\n') + commandFooter(menu.commands);
}

function renderResponse(response) {
  if (!response || typeof response.type !== 'string') throw new Error('INVALID_CONVERSATION_RESPONSE');
  let text;
  if (response.type === 'menu') {
    text = renderMenu(response.menu, { welcome: response.reason === 'welcome' });
  } else if (response.type === 'help') {
    text = `ℹ️ *HELP*\n${response.message}\n\n${renderMenu(response.menu)}`;
  } else if (response.type === 'invalid' || response.type === 'fallback') {
    text = `💬 *Let's find the right option.*\n${response.message}\n\n${renderMenu(response.menu)}`;
  } else if (response.type === 'placeholder') {
    text = response.message;
  } else if (response.type === 'knowledge_lookup') {
    text = '🧭 *SERVICE SELECTED*\nI am checking the approved guidance for this service.';
  } else if (response.type === 'knowledge_clarification') {
    const options = Array.isArray(response.options) && response.options.length > 0
      ? `\n\n${response.options.map(value => `• ${value}`).join('\n')}`
      : '';
    text = `❓ *ONE DETAIL NEEDED*\n${response.message}${options}` + commandFooter(response.commands);
  } else if (response.type === 'knowledge_escalation') {
    text = `⚠️ *FURTHER ASSISTANCE NEEDED*\n${response.message}\n\n_MAIN MENU  •  HELP_`;
  } else if (response.type === 'knowledge_answer') {
    const claims = response.answer.claims.map(claim => `• ${claim.text}`).join('\n');
    const citations = [];
    const seen = new Set();
    for (const claim of response.answer.claims) {
      for (const citation of claim.citations) {
        const key = `${citation.title}|${citation.url}|${citation.locator}`;
        if (!seen.has(key)) {
          seen.add(key);
          citations.push(`• ${citation.title} — ${citation.locator}\n  ${citation.url}`);
        }
      }
    }
    text = `✅ *${response.answer.title}*\n${claims}\n\n📚 *Sources*\n${citations.join('\n')}\n\n_BACK  •  MAIN MENU  •  HELP_`;
  } else if (response.type === 'feedback_intake') {
    text = `${response.stage === 'privacy' ? '🔒' : response.stage === 'description' ? '✍️' : '📩'} *${response.submissionType === 'complaint' ? 'COMPLAINT' : 'FEEDBACK'} INTAKE*\n${response.message}` + commandFooter(response.commands);
  } else if (response.type === 'feedback_cancelled') {
    text = `ℹ️ *NOT SUBMITTED*\n${response.message}\n\n_MAIN MENU  •  HELP_`;
  } else if (response.type === 'feedback_acknowledgement') {
    const noun = response.submissionType === 'complaint' ? 'complaint' : 'feedback';
    text = `✅ *${response.recovered ? 'SUBMISSION REFERENCE RECOVERED' : 'SUBMISSION RECEIVED'}*\n\nYour ${noun} reference is:\n*${response.reference}*\n\nThis reference confirms receipt in NURU's internal feedback register. It does not mean that an official KNEC case has been opened, and no response or resolution timeframe is promised.\n\nKeep this reference for authorised follow-up.\n\n_MAIN MENU  •  HELP_`;
  } else if (response.type === 'feedback_limit') {
    text = `⚠️ *SUBMISSION LIMIT REACHED*\n${response.message}\n\nNo reference was generated. For direct clarification, call the KNEC switchboard on 0719 093 000. This is a telephone contact.\n\n_MAIN MENU  •  HELP_`;
  } else if (response.type === 'knowledge_journey_menu') {
    text = `${response.message}\n\nℹ️ _Controlled review guidance. Time-sensitive requirements remain subject to source verification._`;
    if (response.notice) text += `\n\nℹ️ ${response.notice}`;
    text += '\n\n_BACK  •  MAIN MENU  •  HELP_';
  } else if (response.type === 'knowledge_journey_content') {
    const content = response.content;
    if (!content || typeof content !== 'object' || Array.isArray(content)) throw new Error('INVALID_KNOWLEDGE_CONTENT');
    const claims = content.claims.slice(0, 2).map(value => `• ${clip(value, 260)}`).join('\n');
    const limits = content.limitations.slice(0, 2).map(value => `• ${clip(value, 220)}`).join('\n');
    const citations = content.citations.slice(0, 2).map(value => `• ${clip(value.title, 100)} — ${clip(value.locator, 100)}\n  ${clip(value.url, 140)}`).join('\n');
    const narrative = renderNarrative(content.narrative);
    text = `*THE KENYA NATIONAL EXAMINATIONS COUNCIL*\n\n${content.section}\n*${content.title}*\n\n${narrative || claims || limits || 'The governed article does not currently establish information for this section.'}`;
    if (!narrative && (content.claims.length > 2 || content.limitations.length > 2)) text += '\n\nℹ️ Additional governed evidence remains under review.';
    if (citations) text += `\n\n📚 *Recorded sources*\n${citations}`;
    text += '\n\nℹ️ _Time-sensitive requirements should be confirmed against the cited KNEC source._';
    text += '\n\n☎️ Where the evidence is incomplete, call the KNEC switchboard on 0719 093 000. This is a telephone contact.';
  } else {
    throw new Error('UNSUPPORTED_CONVERSATION_RESPONSE');
  }
  if (text.length > MAX_RENDERED_LENGTH) throw new Error('CONVERSATION_RESPONSE_TOO_LONG');
  return text;
}

function renderOutbound(response) {
  const fallbackText = renderResponse(response);
  let interactive = null;
  if (response.type === 'menu' && response.menu.options.length <= 10) {
    const body = response.reason === 'welcome'
      ? "👋 Welcome! I'm NURU ✨, your KNEC digital assistant.\n\nHow can I help you today?"
      : response.menu.nodeId === 'root'
        ? '✨ KNEC NURU — Main Menu\n\nHow can I help you today?'
        : (response.menu.prompt || '✨ Let’s get you to the right service.').replace(/\*/g, '');
    interactive = response.menu.options.length <= 3
      ? buildMenuQuickReply(response.menu, body)
      : buildList(response.menu, body);
  } else if (['help', 'invalid', 'fallback'].includes(response.type) && response.menu?.options?.length <= 10) {
    const body = response.message.replace(/\*/g, '');
    interactive = response.menu.options.length <= 3
      ? buildMenuQuickReply(response.menu, body)
      : buildList(response.menu, body);
  } else if (response.type === 'placeholder') {
    interactive = buildQuickReply(response.message, ['MAIN MENU', 'HELP']);
  } else if (response.type === 'knowledge_answer' || response.type === 'knowledge_escalation') {
    interactive = buildQuickReply(fallbackText, ['BACK', 'MAIN MENU', 'HELP']);
  } else if (response.type === 'feedback_intake' && response.options) {
    interactive = buildIntakeInteractive(response);
  } else if (['feedback_cancelled','feedback_acknowledgement','feedback_limit'].includes(response.type)) {
    interactive = buildQuickReply(fallbackText, ['MAIN MENU', 'HELP']);
  } else if (response.type === 'knowledge_journey_menu') {
    interactive = buildJourneyInteractive(response);
  } else if (response.type === 'knowledge_journey_content') {
    interactive = null;
  }
  return Object.freeze({ kind: interactive?.kind || 'text', fallbackText, ...(interactive ? { interactive } : {}) });
}

function renderOutboundMessages(response) {
  const content = renderOutbound(response);
  if (response.type !== 'knowledge_journey_content') return Object.freeze([content]);
  const navigation = buildJourneyNavigation(response.navigation);
  return Object.freeze([
    content,
    Object.freeze({ kind: navigation.kind, fallbackText: '🧭 Navigate this guide\n\n' +
      navigation.actions.map(action => `• ${action.title}`).join('\n'), interactive: navigation })
  ]);
}

module.exports = { MAX_RENDERED_LENGTH, renderMenu, renderResponse, renderOutbound, renderOutboundMessages };
