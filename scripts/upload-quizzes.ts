/**
 * Loads the starter quizzes in content/quizzes (see content/README.md).
 *
 *   npx tsx scripts/upload-quizzes.ts                       check the files only (offline)
 *   npx tsx scripts/upload-quizzes.ts --upload --site https://my.site   add them to the LIVE database
 *
 * Deploy the app and publish firestore.rules BEFORE uploading.
 *
 * Line formats in the question files:
 *   M|question|correct choice|wrong|wrong|wrong
 *   T|statement|True or False
 *   I|question|answer|other accepted answer|...
 * Any line may end with |Why: explanation
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { quizDataSchema, type QuizData } from '../src/lib/quiz/schema';

const QUESTIONS_PER_TOPIC = 100;
const CONTENT_FOLDER = path.join(__dirname, '..', 'content');
// One sub-folder per exam category.
const QUESTION_FOLDER = path.join(CONTENT_FOLDER, 'quizzes');
const PRIVATE_FOLDER = path.join(CONTENT_FOLDER, 'private');
// Both files are private (anyone with a key can edit or delete that quiz) and ignored by git.
const KEY_FILE = path.join(PRIVATE_FOLDER, 'edit-keys.local.json');
const LINK_FILE = path.join(PRIVATE_FOLDER, 'edit-links.local.txt');

type Uploaded = Record<string, { id: string; editKey: string; title: string }>;

/** Reorders the choices the same way on every run, so the correct one isn't always first. */
function shuffle(choices: string[], seed: string): string[] {
  const rank = (choice: string) => createHash('sha256').update(`${seed}\n${choice}`).digest('hex');
  return [...choices].sort((a, b) => rank(a).localeCompare(rank(b)));
}

type Topic = QuizData & { identificationQuestions: NonNullable<QuizData['identificationQuestions']> };

function readTopic(file: string, problems: string[]): Topic {
  const quiz: Topic = {
    title: '',
    subject: '',
    tags: [],
    multipleChoiceQuestions: [],
    trueFalseQuestions: [],
    identificationQuestions: [],
  };
  const seen = new Set<string>();

  readFileSync(path.join(QUESTION_FOLDER, file), 'utf8').split(/\r?\n/).forEach((line, index) => {
    if (!line.trim()) return;
    const report = (message: string) => problems.push(`${file} line ${index + 1}: ${message}`);

    if (line.startsWith('@')) {
      const [name, ...rest] = line.slice(1).split(' ');
      const value = rest.join(' ').trim();
      if (name === 'title') quiz.title = value;
      else if (name === 'subject') quiz.subject = value;
      else if (name === 'tags') quiz.tags = value.split(',').map(tag => tag.trim()).filter(Boolean);
      else report(`unknown setting @${name}`);
      return;
    }

    const [type, question, ...rest] = line.split('|').map(part => part.trim());
    const hasExplanation = rest.length > 0 && /^why:/i.test(rest[rest.length - 1]);
    const explanation = hasExplanation ? rest.pop()!.replace(/^why:\s*/i, '') : undefined;
    if (!question || rest.length === 0 || rest.some(part => !part) || explanation === '') return report('a field is missing or empty');
    if (rest.some(part => /^why:/i.test(part))) return report('"Why:" must be the last field');
    const explained = explanation ? { explanation } : {};
    if (seen.has(question.toLowerCase())) report('this question appears twice');
    seen.add(question.toLowerCase());

    if (type === 'M') {
      if (rest.length !== 4) return report('needs one correct and three wrong choices');
      if (new Set(rest.map(choice => choice.toLowerCase())).size !== 4) report('two choices are the same');
      const options = shuffle(rest, question);
      quiz.multipleChoiceQuestions.push({ question, options, correctAnswerIndex: options.indexOf(rest[0]), ...explained });
    } else if (type === 'T') {
      if (rest.length !== 1 || !['True', 'False'].includes(rest[0])) return report('the answer must be True or False');
      quiz.trueFalseQuestions.push({ question, correctAnswer: rest[0] === 'True', ...explained });
    } else if (type === 'I') {
      quiz.identificationQuestions.push({ question, answers: rest, ...explained });
    } else {
      report(`unknown question type "${type}"`);
    }
  });

  return quiz;
}

function readAll() {
  const problems: string[] = [];
  // Paths are relative to content/quizzes and always use "/", so saved keys match on any computer.
  const topics = readdirSync(QUESTION_FOLDER, { recursive: true, encoding: 'utf8' })
    .map(file => file.split(path.sep).join('/'))
    .filter(file => file.endsWith('.txt'))
    .sort()
    .map(file => {
      const quiz = readTopic(file, problems);
      const parsed = quizDataSchema.safeParse(quiz);
      if (!parsed.success) {
        problems.push(`${file}: ${parsed.error.issues[0].path.join('.')} ${parsed.error.issues[0].message}`);
      }

      const mc = quiz.multipleChoiceQuestions;
      const tf = quiz.trueFalseQuestions;
      const total = mc.length + tf.length + quiz.identificationQuestions.length;
      if (total !== QUESTIONS_PER_TOPIC) problems.push(`${file}: has ${total} questions, expected ${QUESTIONS_PER_TOPIC}`);
      const positions = [0, 1, 2, 3].map(i => mc.filter(q => q.correctAnswerIndex === i).length);
      console.log(
        `${file}: ${total} questions (${mc.length} MC, ${tf.length} TF, ${quiz.identificationQuestions.length} ID); ` +
          `MC answers A-D ${positions.join('/')}; TF true ${tf.filter(q => q.correctAnswer).length}/${tf.length}`,
      );
      return { file, quiz: parsed.success ? parsed.data : quiz };
    });

  const titles = topics.map(topic => topic.quiz.title);
  if (new Set(titles).size !== titles.length) problems.push('Two files have the same title.');
  return { topics, problems };
}

async function upload(topics: ReturnType<typeof readAll>['topics'], site: string) {
  // Imported here so that checking the files never connects to the database.
  const { saveQuiz, getAllQuizzes } = await import('../src/lib/database/quiz-repository');
  const uploaded: Uploaded = existsSync(KEY_FILE) ? JSON.parse(readFileSync(KEY_FILE, 'utf8')) : {};
  const liveTitles = new Set((await getAllQuizzes()).map(quiz => quiz.title));

  mkdirSync(PRIVATE_FOLDER, { recursive: true });
  for (const { file, quiz } of topics) {
    // Running again must not create duplicates.
    if (liveTitles.has(quiz.title)) {
      console.log(`Skipped (a quiz with this title is already live): ${quiz.title}`);
      continue;
    }
    const saved = await saveQuiz(quiz);
    uploaded[file] = { id: saved.quiz.id, editKey: saved.editKey, title: quiz.title };
    // Written after every quiz so a key is never lost if a later one fails.
    writeFileSync(KEY_FILE, JSON.stringify(uploaded, null, 2));
    writeFileSync(
      LINK_FILE,
      Object.values(uploaded)
        .map(item => `${item.title}\n${site}/quiz/${item.id}/edit#key=${item.editKey}\n`)
        .join('\n'),
    );
    console.log(`Added: ${quiz.title}`);
  }
  console.log(`\nPrivate edit links are in ${LINK_FILE}. Back this file up and do not share it.`);
}

async function main() {
  const args = process.argv.slice(2);
  const { topics, problems } = readAll();
  if (problems.length > 0) {
    console.error(`\n${problems.length} problem(s):\n${problems.join('\n')}`);
    process.exit(1);
  }
  console.log(`\nAll ${topics.length} files passed the checks.`);

  if (!args.includes('--upload')) {
    console.log('Nothing was uploaded.');
    return;
  }
  const site = args[args.indexOf('--site') + 1]?.replace(/\/+$/, '');
  if (!args.includes('--site') || !site?.startsWith('https://')) {
    console.error('Add your website address: --upload --site https://your-site');
    process.exit(1);
  }
  await upload(topics, site);
}

main().then(
  () => process.exit(0),
  error => {
    console.error(error);
    process.exit(1);
  },
);
