'use strict';

const LIST_LIMIT = 10;
const COMMANDS = Object.freeze([
  { title: 'BACK', id: 'nuru:command:back' },
  { title: 'MAIN MENU', id: 'nuru:command:main-menu' },
  { title: 'HELP', id: 'nuru:command:help' }
]);

function shorten(value, limit) {
  const chars = Array.from(String(value).replace(/\s+/g, ' ').trim());
  const normalized = chars.join('');
  if (normalized.length <= limit) return normalized;
  let shortened = '';
  for (const char of chars) {
    if ((shortened + char).length > limit - 1) break;
    shortened += char;
  }
  return shortened.trimEnd() + '…';
}

function validateList(payload) {
  if (!payload || payload.kind !== 'list' || typeof payload.body !== 'string' || payload.body.length < 1 || payload.body.length > 1024 ||
      typeof payload.button !== 'string' || !payload.button || !Array.isArray(payload.items) || payload.items.length < 1 || payload.items.length > LIST_LIMIT) {
    throw new Error('INVALID_INTERACTIVE_LIST');
  }
  const ids = new Set();
  for (const item of payload.items) {
    if (!item || typeof item.item !== 'string' || item.item.length < 1 || item.item.length > 24 ||
        typeof item.id !== 'string' || item.id.length < 1 || item.id.length > 200 || ids.has(item.id) ||
        typeof item.description !== 'string' || item.description.length < 1 || item.description.length > 72) {
      throw new Error('INVALID_INTERACTIVE_LIST');
    }
    ids.add(item.id);
  }
  return payload;
}

function validateQuickReply(payload) {
  if (!payload || payload.kind !== 'quick-reply' || typeof payload.body !== 'string' || payload.body.length < 1 || payload.body.length > 1024 ||
      !Array.isArray(payload.actions) || payload.actions.length < 1 || payload.actions.length > 3) throw new Error('INVALID_QUICK_REPLY');
  const ids = new Set();
  for (const action of payload.actions) {
    if (!action || typeof action.title !== 'string' || action.title.length < 1 || action.title.length > 20 ||
        typeof action.id !== 'string' || action.id.length < 1 || action.id.length > 200 || ids.has(action.id)) throw new Error('INVALID_QUICK_REPLY');
    ids.add(action.id);
  }
  return payload;
}

function buildList(menu, body) {
  if (!menu || !Array.isArray(menu.options) || menu.options.length > LIST_LIMIT) return null;
  const items = menu.options.map(option => ({
    item: option.interactiveTitle || `${option.emoji ? `${option.emoji} ` : ''}${option.title}`,
    id: `nuru:select:${option.nodeId}`,
    description: option.description || `Open ${option.title}`
  }));
  if (menu.nodeId !== 'root') {
    const controls = [
      menu.commands?.back && { item: '↩️ Back', id: 'nuru:command:back', description: 'Return to the previous menu' },
      menu.commands?.mainMenu && { item: '🏠 Main Menu', id: 'nuru:command:main-menu', description: 'Return to all NURU services' },
      menu.commands?.help && { item: 'ℹ️ Help', id: 'nuru:command:help', description: 'Show navigation and contact help' }
    ].filter(Boolean);
    items.push(...controls.slice(0, LIST_LIMIT - items.length));
  }
  return validateList({ kind: 'list', body: shorten(body, 1024), button: 'VIEW SERVICES', items });
}

function buildQuickReply(body, commands) {
  const enabled = COMMANDS.filter(command => commands?.includes(command.title));
  return enabled.length ? validateQuickReply({ kind: 'quick-reply', body: shorten(body, 1024), actions: enabled }) : null;
}

function buildMenuQuickReply(menu, body) {
  if (!menu || !Array.isArray(menu.options) || menu.options.length < 1 || menu.options.length > 3) return null;
  return validateQuickReply({ kind: 'quick-reply', body: shorten(body, 1024), actions: menu.options.map(option => ({
    title: option.interactiveTitle || `${option.emoji ? `${option.emoji} ` : ''}${option.title}`,
    id: `nuru:select:${option.nodeId}`
  })) });
}

function buildIntakeInteractive(response) {
  if (!response || !Array.isArray(response.options) || response.options.length < 1 || response.options.length > LIST_LIMIT) return null;
  if (response.options.length <= 3) {
    return validateQuickReply({ kind: 'quick-reply', body: shorten(response.message, 1024), actions: response.options.map(option => ({
      title: option.interactiveTitle || option.title, id: `nuru:intake:${option.value}`
    })) });
  }
  return validateList({ kind: 'list', body: shorten(response.message, 1024), button: 'CHOOSE OPTION',
    items: response.options.map(option => ({ item: option.interactiveTitle || option.title, id: `nuru:intake:${option.value}`,
      description: option.description })) });
}

function buildJourneyInteractive(response) {
  if (!response || !Array.isArray(response.options) || response.options.length < 1 || response.options.length > LIST_LIMIT) return null;
  const mapped = response.options.map(option => ({ title: option.interactiveTitle || option.title,
    id: `nuru:knowledge:${option.value}`, description: option.description }));
  if (mapped.length <= 3) return validateQuickReply({ kind: 'quick-reply', body: shorten(response.message, 1024),
    actions: mapped.map(item => ({ title: item.title, id: item.id })) });
  return validateList({ kind: 'list', body: shorten(response.message, 1024), button: 'EXPLORE SERVICE',
    items: mapped.map(item => ({ item: item.title, id: item.id, description: item.description })) });
}

function buildJourneyNavigation(navigation) {
  if (!navigation || typeof navigation.articleId !== 'string' || typeof navigation.currentTopicId !== 'string' ||
      !Array.isArray(navigation.availableActions)) throw new Error('INVALID_JOURNEY_NAVIGATION');
  const controls = {
    'previous-topic': { title: '⬅️ Previous' },
    next: { title: 'Next ➡️' },
    topics: { title: '📚 All Topics' }
  };
  const actions = navigation.availableActions.map(action => ({
    ...controls[action], id: `nuru:knowledge-nav:${navigation.articleId}:${navigation.currentTopicId}:${action}`
  }));
  if (actions.some(action => !action.title)) throw new Error('INVALID_JOURNEY_NAVIGATION');
  return validateQuickReply({ kind: 'quick-reply', body: '🧭 Navigate this guide', actions });
}

module.exports = { LIST_LIMIT, buildList, buildQuickReply, buildMenuQuickReply, buildIntakeInteractive,
  buildJourneyInteractive, buildJourneyNavigation, validateList, validateQuickReply };
