# One run without Mario: the end of the Permian, the Jurassic, the Cretaceous (2027-01-02)

Mario, 2027-01-02: he is away from his computer and cannot look at anything until this run is over. In his
words: "It should work without waiting and do all of the steps in one go", "there should be no questions for
me, just do everything", "afterwards I am going to verify them". So this run builds 18 steps, one after the
other, and asks nobody anything. Where this file and a plan differ, this file wins, for this run only.

## The order

| # | Plan | Steps |
|---|---|---|
| 1 and 2 | `permian-plan.md`, with `era-permian.md` | 6 (Helicoprion), 7 (the trilobite, a full reef, texts, last checks) |
| 3 to 10 | `jurassic-plan.md`, with `era-jurassic.md` | 1 to 8 |
| 11 to 18 | `cretaceous-plan.md`, with `era-cretaceous.md` | 1 to 8 |

The Permian is built up to its step 5b. Each step is done as its plan says, with the rules of that plan,
and with the changes below.

## What is different in this run

1. **Nobody looks between steps.** A step starts from the files as the step before left them, not from a
   commit. Where a plan says that Mario looks, accepts or commits first, go on without it.
2. **No question and no waiting, in any form.** `CLAUDE.md` says "Ask when unclear"; for this run Mario has
   taken that back. Where a plan or a brief says "ask Mario", "stop" or "let Mario look", and where
   something is unclear, take the reading that the sources support and that changes least, write it under
   "What I chose" in the note of the step, and go on. Three of these are decided here already:
   - the test animals (`muraenosaurus`, `tylosaurus`): no stop after them; the plans say what to do instead;
   - the plesiosaur stays in `today`; nothing of `today` is changed in this run;
   - what is above the water in the Cretaceous: as step 7 of its plan decides.
3. **The loop ends after two rounds, always.** When a kind has failed the critic twice, work in what it
   named, look at the result yourself, write down what is still open, and go on. No third round.
4. **Rule 11 of the plans ("if the context runs short ... stop there") does not hold.** This run will outlast
   its context more than once. The state is in files, not in your memory: the "As built" note of each step
   and the log of the run (below). Write both before the next step starts.
5. **Rule 12 of the plans:** the hand-over of a step is its "As built" note in the plan and its entry in the
   log. Write no hand-over into the chat and do not wait for an answer.
6. **A check that cannot be run** (a tool fails, the test Chrome does not start): mend it as `CLAUDE.md`,
   "Verification", says. If it still cannot be run after honest tries, say so in the note with the error,
   and go on. Never write a result that was not measured. The load of the graphics card never stops
   anything.
7. **A source that cannot be opened:** an estimate, named as one, and on.
8. **Git is Mario's, now as ever:** no commit, push, branch, checkout, merge, stash, reset or tag, and no
   `git add`. Read-only Git (`status`, `diff`, `log`, `show`, `ls-files`) is fine.

## The log of the run

`docs/briefs/run-log.md`. Make it at the start if it is not there.

- **When a step begins,** add its heading with "begun" and the time.
- **When a step ends,** write under it: "done" and the time; what is in, in five lines at most; every check
  with its result; what is open; what you chose; what is not verified; the files it changed; one proposed
  commit message.
- **After every step, after every compaction of your context, and whenever you are not sure where you are:**
  read "The order" above, then the log, then go on at the first step that is not "done". A step that is
  "begun" and not "done" is finished, not started again: look at what is there first (the files, a build,
  its checks).
- **If you are started again with the same prompt,** do exactly that.

## After each step

1. Both builds (`cd source; npm run build; npm run build:dev; cd ..`), and the page of the era opens with an
   empty console (`accept.mjs <era>`). **Never build a step on a page that does not load.**
2. The other eras have the same shaders and the same worlds (`shaders.cjs`, `generator.cjs`), unless the
   step changed the engine on purpose and says what and why.
3. The reference pictures of the step, its "As built" note, its entry in the log.
4. **A copy of the state,** because there are no commits in this run: every file that Git shows as changed
   or new (`git status --porcelain -uall`, read-only) is copied with its folders into
   `tools/out/run/<two digits>-<era>-step<N>/`, with a text file that lists what was deleted. `tools/out/`
   is ignored by Git. From such a copy Mario, or you, can go back to the end of any step.

## When a step goes wrong

- A step that cannot be brought to a page that loads and passes `accept`, after honest tries: copy the files
  of this era and of the engine back from the last copy of the state (by copying, not with Git), write what
  happened and what you tried into the log as "not done", and go on with the next step that does not need
  it. If every later step of the era needs it, go on with the next era.
- **The one reason to stop the run:** the engine is broken for every era and cannot be put back from a copy.
  Then write why at the top of the log, and stop.
- Do not delete anything outside the era folders of this run and `tools/out/`.

## Keeping the run short enough to end

- Read for a step only what it needs: its plan, its brief, the notes it names, the files it changes.
- Subagents read sources and write research notes, nothing else; the critic is the `visual-critic`, as
  always. Meshes, shaders and motion are never handed to a smaller model.
- Do each step as fully as its plan asks, and no further. What could be better is written down as open.
- Long results of tools go into files under `tools/out/`, not into the conversation.

## At the very end

Put a section "For Mario" at the top of `docs/briefs/run-log.md`:

1. A table of the 18 steps: done, done in part, or not done, each with one line.
2. For each of the three eras: the three things to open and look at first (page, key, what to see), and
   what you would mend first yourself.
3. Everything you chose where Mario would have been asked, in one list.
4. Everything that is not verified, in one list: facts, looks no critic saw, checks that did not run.
5. The cost and the load time of each era against `today`, and how free the card was.
6. **How to commit it era by era:** for the Permian, the Jurassic and the Cretaceous each a proposed commit
   message and the list of paths that belong to it; the files that several eras share (engine, tools,
   `TODO.md`, `CLAUDE.md`) in a list of their own, with the message for them.

Then bring `TODO.md` up to date (items 15, 17, 18) and stop. The last thing you write in the chat is four
lines: how many steps are done, where the log is, what Mario should open first, and that nothing is committed.
