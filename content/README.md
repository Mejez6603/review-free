# Quiz Content: Guide for Editors

| Folder or file | What it holds |
|---|---|
| `quizzes/<exam category>/` | Finished question files, one quiz per file |
| `on-hold/` | Written but waiting for a source check. Never uploaded. |
| `incomplete/` | Unfinished and unreviewed. Never uploaded. |
| `private/` | Edit keys and links. Exists only on the owner's computer and is never committed. |
| `QUIZ_CATALOG.md` | List of planned topics and their status |

## Question file format

Each file starts with three settings:

```
@title Civil Service Exam: Verbal Ability
@subject Civil Service Exam
@tags practice, english, grammar
```

Then one question per line. Do not use the `|` character inside a question or answer.

| Type | Format |
|---|---|
| Multiple choice | `M\|question\|correct answer\|wrong\|wrong\|wrong` |
| True or false | `T\|statement\|True` or `False` |
| Identification | `I\|question\|answer\|other accepted answer` |

For multiple choice, always put the correct answer first. The choices are reordered automatically.

### Explanations (optional)

To tell players why an answer is correct, end the line with `|Why:` and the explanation (up to 500 characters):

```
T|The sun rises in the east.|True|Why: Earth spins from west to east.
```

`Why:` must be the last part of the line. Explanations need the same official-source check as the questions.

## Naming a new file

Put it in the folder for its exam category and name it after the topic, in lowercase with hyphens, for example `bar-exam/labor-law.txt`. Don't add numbers to the front.

**Don't rename or move a file that has already been uploaded** without also updating its entry in `private/edit-keys.local.json`, which is matched by file path.

## Checking your work

From the project folder:

```
npx tsx scripts/upload-quizzes.ts
```

This only checks the files. Each file needs exactly 100 questions.

**Editing a file does not change a quiz that is already on the website.** The upload skips any title that is already live, so changes to a live quiz must be made separately. Changing a `@title` and uploading would create a second quiz.

Compare every new or changed question with an official source before it is published.
