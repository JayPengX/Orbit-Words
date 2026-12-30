# Features kept

Every feature a person uses in this app, with the code that makes it.
`tests/features.test.mjs` fails if any mark below disappears, so a refactor cannot
drop a feature silently (2026-11-03, after the lost-features audit).
To remove a feature on purpose, delete its line here in the same commit and say why.
- 今天's 練習模式 list, the round following the chosen mode — `public/views/today.js`: `練習模式`
- 拼字比賽 with three paper sizes — `public/views/contest.js`: `拼字比賽`
- 單字卡 and flash cards — `public/views/today.js`, `public/views/browse.js`: `單字卡`, `startFlash`
- 複習 lists (答錯, 該複習, 學習中) and 收藏 bookmarks, in 單字 since 12-22 — `public/views/browse.js`, `public/lib/review.mjs`: `複習`, `收藏`, `reviewList`, `deckHero`
- 繼續 as tiles with their counts: 該複習 starts a review, 背新字, 弱點快測, 用新字聊天 — `public/views/today.js`: `continueTiles`, `dueOnly`
- 進度's 精熟 with a ring of its share — `public/views/progress.js`: `masteredHero`, `progressRing`
- 背新字 and 不認識 — `public/lib/i18n.mjs`, `public/views/session.js`: `背新字`, `不認識`
- 句子填空 — `public/views/session.js`: `句子填空`
- A word's 學習紀錄 — `public/views/sheet.js`: `學習紀錄`
- 最常忘的字 and the review forecast — `public/lib/i18n.mjs`, `public/views/progress.js`: `最常忘的字`, `forecast`
- 進度 after a quiet spell: when you last practised and the answers in all — `public/views/progress.js`, `public/lib/i18n.mjs`: `chartQuiet`, `stLastDay`
- Streaks — `public/views/today.js`: `streak`
- 用新字聊天 (a chat in English using the new words, each line fixed) — `public/lib/i18n.mjs`, `public/views/chat.js`: `用新字聊天`, `words-chat`
- A word's sound plays with the iPhone on silent (loud while it's said, ambient again after, music only dipping; Jay 12-13) — `public/lib/sound.mjs`, `public/audio.js`: `loud`, `quiet`
- A phone on its side: today's card with 開始 whole on the screen; 今天 and 進度 in two set columns — `public/styles.css`: `q-side`
