// 單字: every word (6,000-odd) and the ones to go back over, in one place
// (複習 folded in here, Jay 12-22 "re-organize freely"). Searched in English
// or Chinese; 拍照找單字 under the search; then where the words stand as chips
// (答錯, 該複習, 學習中, 收藏 with their counts, 新字, 精熟) beside the
// levels. A list to go back over leads with its card in the app's colour: how
// many, its flash cards (10, 20, 50 or all) and a test on them, the words
// weakest first. Each row opens the word's sheet; wide, the word opened sits
// beside the list.
import * as kitUI from '#kit/ui.mjs';
import * as kit from '#kit/orbit.mjs';
import { el, put, chips, searchField, pagedList } from '../ui.js';
import { state, t, hooks, levelName, dueText } from '../shell.js';
import { speakButton } from '../audio.js';
import { LEVELS, shortMeaning, stateOf, stats } from '../lib/words.mjs';
import { CATS, SORTS, catCounts, reviewList, browse, flashDeck, wordInfo, isMarked } from '../lib/review.mjs';
import { startFlash, startRound } from './session.js';
import { openWord, missNote, wordPane, forgetPane } from './sheet.js';
import { photoWords } from './photo.js';
import { hero, heroPill, heroBtn, big, section, menuButton, ico, columns, row, rowCard } from './chrome.js';

// show: 'all', a list to go back over (CATS: wrong, due, learning, marked), or 'new' / 'mastered'.
const view = { show: 'all', level: 0, sort: 'weak', query: '', deck: 20 };
const SHOWS = ['all', ...CATS, 'new', 'mastered'];
const DECKS = [10, 20, 50];
const CAT_ICON = { wrong: 'x', due: 'clock', learning: 'spark', marked: 'star' };
const isCat = s => CATS.includes(s);
const showName = s => t(isCat(s) ? `cat_${s}` : `filter_${s}`);

// Returns the title's line: how many words, and how many learnt.
export function renderBrowse(box) {
  const total = state.words.length;
  const seen = stats(state.words, state.progress).all.seen;
  // (A level picked narrows every count, list and deck to its words.)
  const pool = view.level ? state.words.filter(w => w.level === view.level) : state.words;
  const n = catCounts(pool, state.progress, { marks: state.marks });
  const cat = isCat(view.show);
  const listBox = el('div');
  const head = el('h2');
  let items = [];
  const draw = () => {
    items = wordsShown(pool);
    // (Under a list's card, which says how many: its words, else how many the search found.)
    head.textContent = cat && !view.query ? t('theseWords') : view.show === 'all' && !view.level && !view.query ? t('listAll') : t('wordsCount', { n: items.length.toLocaleString() });
    put(listBox, pagedList(items, wordRow, { more: t('showMore'), empty: t('noMatch'), keep: `list:${view.show}:${view.level}:${view.sort}:${view.query}` }));
  };
  draw();
  const search = searchField(view.query, t('searchWords', { n: total.toLocaleString() }), q => ((view.query = q), draw()));
  // 拍照找單字 (Jay 11-10): a page's words starred from a photo (views/photo.js). Read by
  // Orbit AI: shown locked with none on the account, a tap says why (kit aiLock).
  const snap = photoTile();
  // (The lists to go back over carry their counts, the kit's badge on a chip.)
  const shows = chips(SHOWS.map(s => ({ id: s, label: showName(s), count: isCat(s) ? n[s] : 0 })), view.show, s => ((view.show = s), forgetPane(), hooks.render()), 'show-chips');
  const levels = chips([{ id: 0, label: t('allLevels') }, ...LEVELS.map(l => ({ id: l, label: levelName(l) }))], view.level, l => ((view.level = l), forgetPane(), hooks.render()), 'level-chips');
  // A list to go back over: its card, and the words weakest first (the sort in the head).
  const sort = cat ? menuButton(SORTS.map(s => ({ id: s, label: t(`sort_${s}`) })), view.sort, s => ((view.sort = s), hooks.render())) : null;
  const list = section('', listBox, sort);
  list.querySelector('h2').replaceWith(head);
  // (A list to go back over with nothing in it: its empty card, and no list head under it.)
  const none = cat && !n[view.show];
  const lead = cat ? (none ? emptyCard() : deckHero(n[view.show], pool)) : null;
  // Wide: the list beside the word opened (the first, until one is tapped); an empty
  // list's card takes that side when no word has been opened, never an empty half.
  const wide = kit.screenFit().wide;
  const pane = wide ? wordPane(items[0]) : null;
  const side = wide && none && !pane;
  put(box, ...columns([[search, snap, shows, levels, ...(none ? [side ? null : lead] : [lead, list])], [pane || (side ? lead : null)]]));
  return seen ? t('listLine', { n: total.toLocaleString(), seen: seen.toLocaleString() }) : t('wordsCount', { n: total.toLocaleString() });
}

// The words the chips and the search pick (of a level's, when one is): a list
// to go back over sorted its way, else the list in its own order (by level, then A to Z).
function wordsShown(pool) {
  if (isCat(view.show)) return reviewList(pool, state.progress, view.show, { marks: state.marks, sort: view.sort, query: view.query });
  return browse(state.words, state.progress, { level: view.level, state: view.show, query: view.query, marks: state.marks });
}

// 拍照找單字 as a tile (the kit's tileGrid, one tile on its side), else as the row it was.
function photoTile() {
  const item = { icon: 'camera', color: 'var(--q-accent)', name: t('photoRow'), line: t('photoRowSub'), data: { way: 'photo' }, onTap: () => photoWords() };
  const box = kitUI.tileGrid?.([item], { cls: 'photo-tile' }) || rowCard([row({ title: item.name, sub: item.line, icon: 'camera', color: item.color, onClick: item.onTap })], 'photo-tile');
  (box.firstElementChild || box).setAttribute('data-ai-tap', '');
  return box;
}

// A list to go back over: how many, its flash cards (10, 20, 50 or all of
// them, up to 50; the pill moves through them) and a test on the same deck.
function deckHero(n, pool) {
  const sizes = DECKS.filter(d => d < n).concat(n <= 50 ? [n] : []);
  const size = sizes.includes(view.deck) ? view.deck : sizes.filter(d => d <= view.deck).at(-1) ?? sizes[0];
  const deck = () => flashDeck(pool, state.progress, view.show, { n: size, marks: state.marks });
  const next = sizes[(sizes.indexOf(size) + 1) % sizes.length];
  const pill = sizes.length > 1 ? heroPill('swap', t('cardsN', { n: size }), () => ((view.deck = next), hooks.render()), t('deckSize')) : null;
  return hero(CAT_ICON[view.show], t(`cat_${view.show}`), pill, [
    big(n.toLocaleString(), ` ${t('wordsUnit')}`),
    el('div', { class: 'q-hc-row' }, [heroBtn(t('flashStart'), () => startFlash(deck(), t(`cat_${view.show}`)), { icon: 'cards' }), heroBtn(t('testThese'), () => startRound({ from: 'flash', list: deck() }), { ghost: true })])
  ]);
}
// A list with nothing in it: the kit's empty state (a mark and the words), not a bare sentence;
// 收藏's says how a word gets there.
const emptyCard = () =>
  el('div', { class: 'q-card empty-card' }, [
    kitUI.empty(view.show === 'marked' ? { icon: 'star', tint: 'var(--q-yellow)', title: t('catEmpty_marked'), body: t('catHow_marked') } : { icon: 'check', tint: 'var(--q-green)', body: t(`catEmpty_${view.show}`) })
  ]);

// A word in a list: its sound, the word and its meaning (or how it went
// wrong last time), and where it stands.
function wordRow(w) {
  const p = state.progress[w.key];
  const info = wordInfo(p);
  const side = info.state === 'new' ? t('state_new') : info.dueIn != null && info.dueIn <= 0 ? dueText(info.dueIn) : t(`state_${stateOf(p)}`);
  const overdue = info.dueIn != null && info.dueIn <= 0;
  const star = isMarked(state.marks, w.key) ? el('i', { class: 'mini-star', 'aria-label': t('mark') }) : null;
  if (star) star.innerHTML = ico('star');
  return el('button', { class: 'q-ritem wr', type: 'button', 'data-key': w.key, onclick: () => openWord(w) }, [
    speakButton(w),
    el('span', { class: 'wr-main' }, [el('span', { class: 'wr-top' }, [el('strong', { lang: 'en', class: 'q-fit', text: w.word }), star]), (p?.o === 2 && missNote(w, p)) || el('small', { lang: 'zh-Hant', class: 'muted', text: shortMeaning(w.zh) })]),
    overdue ? el('small', { class: 'q-tag orange', text: side }) : el('small', { class: 'wr-side', text: side })
  ]);
}
