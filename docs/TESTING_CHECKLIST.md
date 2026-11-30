# Review Free: Testing and Review Checklist

Website: <https://review-free.vercel.app/>

**How to use:** copy this list for each round of testing (a printout or a GitHub issue works). Tick an item only when it works. If it doesn't, note the page, device, browser, what you did and what happened.

| Tester | Date | Device and browser |
|---|---|---|
| | | |

**Be careful:** anything saved on the website, or on a copy run with `start.bat`, goes to the live database. Use your own test quiz, name it `TEST - please ignore`, and delete it when you finish. Don't edit or delete other quizzes.

A quick check on 30 November 2026 found no problems with page loading, the logo, security headers, one quick-round answer, or phone-width layout in a simulated screen. It did not test anything that sends or saves.

---

## Part 1: Test first

These have not been tested on the live website. Do them in this order, so the test quiz still exists when you need it.

### Create a test quiz
- [ ] Create a quiz with at least one multiple choice, one true or false and one identification question
- [ ] Add an explanation to at least one question
- [ ] The new quiz appears in the quiz list

### Leaderboard
- [ ] Take the full test quiz using the name `Tester`
- [ ] The score and time appear on its leaderboard
- [ ] Take it again with a different score. The higher score ranks first.

### Edit
- [ ] Change a question, save, and see the change on the quiz
- [ ] **Copy Edit Link**, open it on another device, and edit from there
- [ ] A browser without the edit link can't edit or delete the quiz
- [ ] Leaving the editor with unsaved changes shows a warning when you close or reload the tab

### Duplicate and delete
- [ ] **Duplicate** the test quiz. The copy can be edited.
- [ ] **Delete** both test quizzes. They disappear from the list.

### Messages
Tell the owner before sending test messages, and start each one with `TEST`.
- [ ] Send one **Feedback** message. It arrives by email.
- [ ] Send one **Report this question**. The email shows the quiz, question, choices and marked answer.
- [ ] Add your own email to one message. The owner can see it and reply.

---

## Part 2: Features

### Start and layout
- [ ] The splash animation plays once when the site opens, and a tap or key skips it
- [ ] The logo is visible in light and dark mode
- [ ] The chosen mode stays after reloading
- [ ] The browser tab shows the new icon
- [ ] **About** opens, and its text is correct
- [ ] **Generate with AI** shows as unavailable

### Finding and sharing quizzes
- [ ] Search works with a title, a subject and a tag
- [ ] The subject filter works
- [ ] **Share** gives a working link
- [ ] The QR code opens the right quiz when scanned
- [ ] A link pasted in a chat app shows the quiz title and picture (apps may keep an old picture for a while)

### Taking a quiz
- [ ] The full quiz asks for a name
- [ ] Questions and choices come in a different order on a new attempt
- [ ] A right answer shows green, and a wrong answer shows the correct one
- [ ] Identification ignores capital letters, extra spaces and a final period
- [ ] A misspelled identification answer is marked wrong
- [ ] An explanation appears after checking, and again in the results review
- [ ] Reloading in the middle of a quiz keeps your progress
- [ ] **Retry Missed** asks only the missed questions

### Quick round (quizzes with more than 20 questions)
- [ ] It has 20 questions and needs no name
- [ ] The score does **not** appear on the leaderboard
- [ ] **New Round** and **Take Full Quiz** work
- [ ] Reloading in the middle of a round keeps your progress

### Importing questions
Use the test quiz.
- [ ] **Download Template** works
- [ ] Import works from Excel (only the first sheet is read)
- [ ] Import works from CSV
- [ ] Import works from pasted text
- [ ] A row with a mistake gives a clear message

### Mascots and sound
- [ ] Mascots move, and react to a tap or click
- [ ] They react to right answers, wrong answers and final scores
- [ ] They don't cover text or buttons
- [ ] Music volume and mute work, and the setting stays after reloading

---

## Part 3: Devices

| Check | Android phone | iPhone | Tablet | Computer |
|---|---|---|---|---|
| Pages fit without sideways scrolling | [ ] | [ ] | [ ] | [ ] |
| Buttons are easy to press | [ ] | [ ] | [ ] | [ ] |
| A full quick round works | [ ] | [ ] | [ ] | [ ] |
| The keyboard doesn't hide the answer box | [ ] | [ ] | [ ] | n/a |
| Splash, mascots and music work | [ ] | [ ] | [ ] | [ ] |

- [ ] Tried in Chrome, and in Safari or Firefox
- [ ] Tried on mobile data or a slow connection

---

## Part 4: Quiz content review

### For each question
- [ ] The marked answer matches a **current official source**, such as the law itself or the responsible agency
- [ ] Only one choice can be argued as correct
- [ ] The question is clear, with correct spelling and grammar
- [ ] The law, rule or guideline has not been replaced or amended
- [ ] Identification questions list other fair spellings and abbreviations
- [ ] Any explanation is also supported by the source
- [ ] It is an original practice question, not copied from an exam or paid review book

Record each problem like this:

| Quiz | Question | Problem | Correct answer | Official source (link) | Checked by and date |
|---|---|---|---|---|---|
| | | | | | |

**Fixing a file does not change the live quiz.** See [the editor guide](../content/README.md). Ask the owner to apply the change to the website.

Only mark a quiz as fully checked when **every** question has been compared. If you check only some, write down which ones.

### Where each quiz stands (28 November 2026)

"Partly checked" means some questions have **not** been compared with a source. No quiz is recorded here as fully checked.

**Priority 1: no source comparison yet**
- [ ] 4. Physician: Anatomy and Physiology
- [ ] 5. Psychometrician: General Psychology
- [ ] 7. Civil Service: Verbal Ability

**Priority 2: spot checks only**
- [ ] 6. TESDA: Computer Systems Servicing NC II
- [ ] 12. Physician: Biochemistry
- [ ] 19. Physician: Pharmacology
- [ ] 20. TESDA: Electrical Installation and Maintenance NC II

**Priority 3: calculation and logic checked, not fully compared with sources**
- [ ] 8. Civil Service: Numerical Ability
- [ ] 17. Civil Service: Analytical Ability

**Priority 4: partly checked**
- [ ] 1. LTO: Road Rules and Safety
- [ ] 2. Civil Service: General Information
- [ ] 3. Bar: Criminal Law
- [ ] 9. Bar: Constitutional Law
- [ ] 10. Nursing: Fundamentals of Nursing (key items only)
- [ ] 11. Bar: Civil Law
- [ ] 13. Psychometrician: Abnormal Psychology (key items only)
- [ ] 14. Teachers: Professional Education (key items only)
- [ ] 15. TESDA: Cookery NC II (key items only)
- [ ] 16. LTO: Motorcycle Safety and Road Signs
- [ ] 18. Bar: Remedial Law

**Priority 5: compared and corrected before upload (confirm which questions were covered)**
- [ ] 26. For Lawyers: Legal Ethics
- [ ] 27. Physician: Pathology
- [ ] 28. Psychometrician: Developmental Psychology
- [ ] 29. Criminology: Law Enforcement

**Not on the website**
- [ ] 30. TESDA: Housekeeping NC II. On hold until it can be compared with the official TESDA document.

**Rule changes to watch** (noted during the review; check related questions against the current text)
- Rule 138 of the Rules of Court was amended, effective 3 November 2025.
- A 2025 Code of Judicial Conduct and Accountability replaced the 2004 judicial conduct code.

Other quizzes on the website, including ones made by visitors, are not in this list.

---

## Part 5: Owner checks

- [ ] "MEJEZ STUDIO" is the correct copyright holder in [LICENSE.md](../LICENSE.md)
- [ ] You may use and publicly share `public/audio/background-music.mp3`
- [ ] The README looks right on GitHub, including its pictures
- [ ] Edit keys in `content/private/` are backed up somewhere safe and private, and are not on GitHub
- [ ] The published rules in the Firebase console match `firestore.rules`
- [ ] Vercel shows the latest deployment as successful
- [ ] Firebase and Web3Forms usage is within your plan limits
- [ ] Decide whether to turn on private vulnerability reporting in the GitHub security settings

---

## After testing

1. List what failed, with the details noted above.
2. Fix problems that lose data or show wrong answers first.
3. Test the fixed items again.
4. Record changes in [UPDATE_LOG.txt](../UPDATE_LOG.txt).
