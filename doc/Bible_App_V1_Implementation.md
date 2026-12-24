# Bible learning app | V1 implementation brief

**Assignment for the coding agent**  
Build a working mobile prototype for Christian learners on iOS and Android with React Native, Expo and strict TypeScript. Use the existing project if present. Otherwise initialize a minimal Expo project. Deliver runnable code, bilingual fixtures, tests and setup instructions. Start with one complete day before building the remaining screens. Do not stop at a design mockup.

## 1. Product decision

Help someone who instinctively opens a social app during a short break discover something about Scripture, recall it and finish with a sense of progress. Test whether that person voluntarily comes back tomorrow.

Use a finite daily deck with familiar vertical swipes. Give each session a clear ending and an optional review. A learner should be able to finish in about three minutes, even after a wrong answer. Measure completion, recall and return visits. Time spent scrolling is a poor success measure here.

**Scope.** Christianity only. Ship English and Brazilian Portuguese together. Keep content, social data and identity local. Make learning, scoring, persistence and language switching fully functional. Simulate interactions that require other devices. Defer accounts, backend, push reminders, monetization, chat, user posts, AI generation, church administration and other subjects.

**Proposed test defaults.** Seven daily decks, three facts and two questions per deck. These quantities, the scoring values and the pilot thresholds below are adjustable product decisions. Keep them in one configuration module. Use a replaceable working title, “Bible Break” / “Pausa Bíblica”.

## 2. What the learner experiences

| Surface      | Required behavior                                                                                                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First launch | Suggest the device language, show both language names, allow a change and offer one primary Start button. Create a local guest with an editable nickname. No registration.                               |
| Today        | Open directly on the first unfinished item. Show compact streak, XP, mission progress and item position. Restore the same item after a restart.                                                          |
| Fact         | Show a short hook, one specific discovery and a visible Scripture reference. Tapping the reference opens a sheet with the full localized citation and brief passage context. Preserve position on close. |
| Quiz         | Show one question and three choices. Select, then confirm. Lock the answer and show the correct choice, a short explanation, reference and Continue. Provide encouraging feedback for either result.     |
| Completion   | Show first-attempt score out of two, XP earned today, current streak, completed missions and newly earned badges. Make Done primary. Allow review of all five items, highlighting mistakes.              |
| Friends      | Show connected friends, pending requests, invite controls and the weekly friends leaderboard. Label the entire social area as a demo.                                                                    |
| Profile      | Show lifetime XP, streak, badges with unlock conditions, nickname, language, local pilot summary and a confirmed reset of local data.                                                                    |

Use three tabs **Today / Friends / Profile** and **Hoje / Amigos / Perfil**. Place missions in a sheet accessible from Today. Opening a sheet or switching tabs must preserve learning state. After Done, Today shows a compact completed state with Review and the next availability. Never auto-start another deck.

### Daily sequence and navigation

1. Read facts A, B and C in order. Swipe up or press Next to acknowledge each fact. A partially completed swipe changes nothing. Swipe down or use Back to revisit previous items.
2. Answer one question about A and one about B or C. Ask for recall in fresh wording. Do not reveal the answer in the question. Unanswered questions block forward swipes. Allow going back to read the facts.
3. Commit each confirmed answer once. Preserve the feedback screen if the app closes. Continue after the second answer opens the summary. Completion is recorded at the second confirmation, even if the learner exits before viewing the summary.
4. Review allows fresh attempts with feedback. Keep the first result, XP and mission counts unchanged. No timers, lives, penalties or pressure to keep scrolling.

**Visual direction.** Borrow the clarity, short lessons and playful feedback of Duolingo. Create original artwork, typography and navigation. Use warm ivory backgrounds, deep green text, gold accents, generous spacing and large rounded controls. Keep the reference legible. Use simple original illustrations where useful. Avoid imitating a recognizable mascot. A wrong answer should feel like an invitation to learn.

**Accessibility.** Provide labeled buttons for every gesture, screen-reader announcements for results, visible focus order, text plus icons for status, reduced-motion support and touch targets of at least 48 logical units. With large text, let the card body scroll and use explicit navigation buttons to avoid gesture conflicts. Test small screens, safe areas and longer Portuguese strings.

## 3. Learning content and bilingual delivery

Bundle 21 distinct facts and 14 distinct single-answer questions in both languages for the seven-day test. Suggested themes in order are creation, Joseph, the Exodus, Ruth, David, Jesus' parables and the early church. Give every question a parent fact ID. Each answer must be learnable from that day's cards.

- Keep the hook to one short line where possible, the fact to about 40 words and feedback to one or two sentences. Use plain language for people new to the Bible.
- Paraphrase Scripture. Include a precise book, chapter and verse range on every card and answer. Store book codes and verse numbers separately from display labels. Avoid unsupported trivia, ambiguous questions and contested interpretations presented as facts.
- Mark draft content explicitly. A human reviewer must check each claim, citation, correct option and translation before a community pilot. Allow drafts in development with a visible preview label. Fail pilot validation if any required item is unreviewed. Never mark generated content human-approved.
- Separate UI translation catalogs from learning content. Register locales centrally. Map Portuguese device variants to `pt-BR`, English variants to `en`, and fall back to English for unsupported locales. Persist manual choice. Use locale-aware pluralization and formatting. Never use translated text as an identifier.
- Switch language in place, including a selected option, committed explanation, mission and badge. Preserve IDs, order, progress and XP. Validate complete translations before bundling. If a runtime translation is missing, render the entire affected item in English and flag it in development.

### Example fixture for the first development build

```json
{
  "id": "ruth-01",
  "reference": { "book": "RUT", "chapter": 2, "from": 2, "to": 3 },
  "review": "draft",
  "copy": {
    "en": {
      "hook": "How did Ruth find food?",
      "fact": "Ruth gathered leftover grain behind the harvesters. She ended up in a field belonging to Boaz.",
      "context": "Ruth asked Naomi for permission to go out and gather grain."
    },
    "pt-BR": {
      "hook": "Como Rute conseguiu alimento?",
      "fact": "Rute recolheu as espigas que sobravam atrás dos trabalhadores da colheita. Ela acabou em um campo que pertencia a Boaz.",
      "context": "Rute pediu permissão a Noemi para sair e recolher espigas."
    }
  }
}
```

| Question field             | English                                              | Português do Brasil                              |
| -------------------------- | ---------------------------------------------------- | ------------------------------------------------ |
| Prompt                     | Whose field did Ruth enter?                          | A quem pertencia o campo onde Rute entrou?       |
| Options in stable ID order | Boaz · Jesse · Saul                                  | Boaz · Jessé · Saul                              |
| Feedback                   | The field belonged to Boaz, a relative of Elimelech. | O campo pertencia a Boaz, parente de Elimeleque. |
| Citation                   | Ruth 2:2–3                                           | Rute 2:2–3                                       |

Use question ID `ruth-q01`, parent `ruth-01`, option IDs `boaz`, `jesse`, `saul` and correct ID `boaz`. Vary the correct position across the deck. Validate unique IDs, valid links, one correct choice, three distinct options, ordered verse ranges and locale parity in an automated test.

## 4. Progress rules

| Event                |  XP | Award condition                                          |
| -------------------- | --: | -------------------------------------------------------- |
| Acknowledge a fact   |   5 | First forward advance per fact in today's deck           |
| Confirm an answer    |   5 | First submission per question, regardless of accuracy    |
| Correct answer bonus |   5 | Correct on first submission                              |
| Finish today's deck  |  10 | All three facts acknowledged and both questions answered |

**Expected totals** are 35, 40 or 45 XP for zero, one or two correct answers. No XP for invitations, retries, missions or badges. Display daily XP separately from the lifetime total. Acknowledge progress without equating a score with faithfulness.

- **Daily missions.** Read three facts, answer two questions and finish today's deck. Derive counts from committed activity. Mark them complete automatically. No claim buttons.
- **Streak.** Count consecutive local calendar dates with a completed deck. One completion starts at one. Yesterday's streak remains visible until today ends. After a missed date, show zero until the next completion starts a new streak. Avoid guilt-based messaging.
- **Badges.** First Steps for one completed deck, Sharp Eye for two first-try correct answers in one deck, Steady Learner for a three-day streak and One Week for seven consecutive days. Unlock each once and persist its earned date. Show locked criteria.
- **Calendar.** Use a clock abstraction. On launch, foreground and before any write, check the device-local date. At midnight close unfinished sessions, retain earned XP and start the next deck. Explain rollover if someone was mid-session. Reject stale submissions. Use calendar dates rather than elapsed 24-hour windows. Reopening an existing date restores its saved state.
- **Deck assignment.** Assign the next unused deck on the first visit of a new date. Missed days consume no content. After seven assigned days, cycle in order with a visible revision label. A newly assigned revision day earns normal daily rewards. Same-day review earns none.
- **Weekly leaderboard.** Monday 00:00 through Sunday local time. Sum XP earned within the week, including partial days. Show the learner and accepted demo friends only. Equal XP shares rank, with nickname then ID for stable display. Reset weekly totals without affecting badges, streaks or lifetime XP.

## 5. Friends and invitations

Seed three accepted friends, one incoming request and one discoverable demo user with code `LIGHT7`. Generate deterministic example XP by day, bounded by the daily maximum. Display “Demo friends and scores” / “Amigos e pontuações de demonstração”.

- Let the learner enter a demo code, preview the matching nickname and send a simulated invitation. Show pending, allow cancellation and provide a clearly marked Simulate acceptance action. Accept or decline the seeded incoming request. Persist transitions and refresh rankings immediately.
- Trim and normalize codes. Handle unknown, self, duplicate, already connected and pending codes with localized feedback. Keep declined requests out of rankings.
- Show a personal demo code and a preview of the invitation text. Explain that codes work only in the simulation. Do not send messages, request contacts or imply that another device received anything.

## 6. Architecture and API migration

Use Expo Router for navigation, TypeScript strict mode, a small translation layer such as i18next with react-i18next, Expo Localization and Expo SQLite for durable local state. Select compatible packages for the installed Expo SDK and commit the lockfile. Keep presentation state local. Avoid a second persistent store for the same data.

| Directory       | Responsibility                                                        |
| --------------- | --------------------------------------------------------------------- |
| `src/app/`      | Thin routes, layouts and modal entry points                           |
| `src/features/` | Learning, progress, friends and profile screens and hooks             |
| `src/domain/`   | Pure scoring, date rules, missions, badges and invitation transitions |
| `src/data/`     | Repository interfaces, local adapters, SQLite migrations and fixtures |
| `src/i18n/`     | Locale registry, UI catalogs and Bible book labels                    |
| `src/ui/`       | Shared controls, color tokens, spacing and feedback                   |
| `tests/`        | Domain, fixture, repository and user-flow tests                       |

Define asynchronous boundaries before connecting screens. The following signatures describe intent. Implement concrete typed inputs and outputs.

```ts
interface LearningRepository {
  getToday(): Promise<Session>
  acknowledgeFact(sessionId: string, factId: string): Promise<Session>
  submitAnswer(sessionId: string, questionId: string, optionId: string): Promise<AnswerResult>
  getProgress(): Promise<Progress>
}
interface SocialRepository {
  getFriends(): Promise<FriendState>
  invite(code: string): Promise<Invitation>
  respond(id: string, action: 'accept' | 'decline' | 'cancel'): Promise<FriendState>
  getWeeklyBoard(): Promise<RankEntry[]>
}
```

Keep demo acceptance in a separate test adapter. Provide a profile repository for nickname and locale. Inject adapters at the app root. Screens must never read fixtures or SQL directly.

Persist guest ID, preferences, session date and deck version, item position, selections, first answers, feedback state, completion date, XP events, badge unlocks and social state. Use a unique session per guest and local date. Commit answer, reward events and completion atomically. Enforce unique reward keys using guest, date, event kind and item ID. Double taps and replayed writes must return the stored outcome. If a save fails, keep the selection visible, explain the issue and offer Retry. Never silently wipe progress.

**Future API.** Replace local adapters with HTTP implementations behind the same interfaces. Move scoring, date authority, answer checking, invitation validation and ranks to the server. Send stable IDs and idempotency keys. Return authoritative progress. Keep simulated friends and XP out of live accounts. Decide guest migration and offline conflict handling before introducing sign-in. Do not build that infrastructure in V1.

## 7. Build order and acceptance

1. **Foundation.** Inspect the repository, preserve existing conventions, configure routes, theme, locale switch, fixture validator, storage and injectable clock. Verify a fresh offline launch in both languages.
2. **One complete day.** Build the fact-to-quiz flow, feedback, summary and review. Force-quit after the first answer and verify exact restoration with no extra XP.
3. **Full week.** Add the remaining content, missions, badges, streaks and date simulation. Test seven days, a missed day, midnight rollover and Monday reset.
4. **Social demo.** Add Friends, invitations and weekly ranks. Exercise every transition and a tie. Verify that only accepted users appear.
5. **Pilot preparation.** Add the local summary, verify accessibility and finish content review tracking. Keep date controls and seed reset shortcuts in development builds only.

### Release checklist for the coding agent

- [ ] Run type checking, lint, fixture validation and automated tests. Report actual results and untested platforms.
- [ ] Test scores of 35, 40 and 45 XP, duplicate taps, a failed save followed by retry, review, date change and a seven-day badge. Seven perfect completed days yield 315 lifetime XP.
- [ ] Verify a fresh guest can complete the full flow without network access in a standalone build. No login, live API, remote images or analytics service required.
- [ ] Switch languages mid-quiz and after feedback. Verify the same choice, citation and score. Check large type, reduced motion, screen-reader labels and gesture alternatives.
- [ ] Exercise small-screen Android and iOS layouts. Document any device checks that could not be run. Verify reset requires confirmation and clears only this app's local data.
- [ ] Deliver source, lockfile, bilingual seed data, tests and a README with exact install, run, test and reset commands, demo codes, clock controls, content review status and API replacement points. State clearly which behaviors are simulated.

## 8. Seven-day community pilot

Recruit 12–20 volunteers from church or Bible study groups, including speakers of both languages. First observe one new learner per language without coaching. Fix navigation and comprehension issues before the wider pilot. Begin the pilot only after human content review.

Store a small on-device summary of first session date, daily starts, completions, elapsed active time and first-attempt accuracy. Exclude background time. Show the summary in Profile so volunteers can choose to share totals manually. No automatic uploads, contact collection or third-party tracking.

| Pilot question                  | Proposed decision threshold                                                                    |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| Can people finish unaided?      | At least 80% of first-day starters finish their first deck.                                    |
| Is it short enough for a break? | Median active time for completed first decks is at most three minutes.                         |
| Do people return?               | At least 40% of first-day starters complete a deck on day seven.                               |
| Does it replace scrolling?      | At least half of all starters report choosing the app over social media on three or more days. |

At the end ask “When did you open the app instead of social media?”, “What fact can you still explain without reopening it?” and “What would make you come back next week?” Record raw counts, missing responses and language-specific friction. Treat these targets as early hypotheses. Self-reports cannot prove reduced screen time, and simulated friends cannot validate real invitation conversion or social retention.

If completion is low, simplify the first session. If completion is high but return visits are weak, test stronger daily topics and review prompts before building a backend. If volunteers return and ask to involve friends, prioritize real invitations and shared progress in the next version.
