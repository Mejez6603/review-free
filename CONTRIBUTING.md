# Contributing to Review Free

Thank you for helping. By taking part, you agree to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

| What | How |
|---|---|
| A wrong or unclear question | Press **Report this question** on the website |
| A bug or an idea | Use the **Feedback** tab in the About window (the **?** button), or open a GitHub issue |
| A code or quiz file change | Open a pull request |
| A security problem | Follow [SECURITY.md](SECURITY.md). Don't open a public issue. |

For a large change, describe your idea first so you don't spend time on work that may not be used.

A good bug report says what you did, what you expected, what happened, and which device and browser you used.

## Warning: the live database

The Firebase settings in `src/lib/database/firebase-client.ts` point to the **live website's database**. Creating, changing, deleting or submitting anything while running the project on your computer changes the real site.

**Put your own Firebase project's settings there before testing anything that saves data**, and publish `firestore.rules` to your project. Don't include your own settings in a pull request.

## Set up

Follow [Getting Started](README.md#getting-started). The folders are explained in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Making a change

1. Fork the repository and create a branch for your change.
2. Keep each pull request about one thing.
3. Run `npm run typecheck`. It must finish without errors.
4. Check your change on a wide screen and a phone-sized one, in light and dark mode.
5. Add an entry at the top of [UPDATE_LOG.txt](UPDATE_LOG.txt).
6. In the pull request, say what changed, why, and how you tested it. Add a screenshot for visual changes.

## Code

- Follow the naming conventions in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#naming-conventions) and match the code around your change.
- Folder names under `src/app/` become web addresses. Renaming one breaks saved links.
- If you add an outside service, add its address to the Content-Security-Policy list in `next.config.ts`.
- If you change `firestore.rules`, say so clearly in the pull request. The owner has to publish it by hand.
- AI quiz generation is turned off on purpose. Don't turn it on in a pull request.

## Quiz content

The file format is explained in [content/README.md](content/README.md).

- **Compare every new or changed question and explanation with an official source**, such as the law itself or the responsible agency. List your sources in the pull request, and say which items you could not confirm.
- Write questions in your own words. Don't copy real exam items, leaked papers or paid review books.
- Laws and rules change. Check that your source is the current version.
- Check the files with `npx tsx scripts/upload-quizzes.ts`. Run it without extra options: this only checks the files and uploads nothing.
- Only the owner uploads quizzes to the website.

## Never commit

- Anything in `content/private/` (quiz edit keys and links)
- Passwords, private keys or `.env` files
- Other people's personal information

## License

Your contributions are provided under the project's [MIT License](LICENSE.md). Only send work that you have the right to share.
