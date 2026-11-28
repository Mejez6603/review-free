# Security Policy

## Supported version

Only the latest version, on the `main` branch and the [live website](https://review-free.vercel.app/), receives fixes.

## Reporting a security problem

**Don't open a public issue or post the details anywhere public.**

1. Open the [website](https://review-free.vercel.app/), press the **?** button, and choose the **Feedback** tab.
2. Choose **Bug** and start your message with `SECURITY`.
3. Say which page or file is affected, what could happen, and the steps to repeat it.
4. Add your email so the owner can reply. It is optional, but without it nobody can ask you for details.

A message holds up to 1000 characters. If you need more space, send a short summary with your email.

If the repository's **Security** tab shows a **Report a vulnerability** button, you can use that instead.

This is a small project without a guaranteed response time. Please allow time for a fix before sharing details. There is no paid bug bounty.

## Testing safely

- Test on your own copy with your own Firebase project. The settings in this repository point to the live database.
- Don't change or delete other people's quizzes or leaderboard entries, or collect their information.
- Don't flood the website or its services, send spam through the feedback form, or run heavy automated scans.
- If you come across data you should not see, stop and report it.

These limits also cover Vercel, Firebase and Web3Forms. This policy cannot give permission to test their services.

## Worth reporting

- Changing or deleting a quiz without its edit key
- Reading edit keys or other data that should be private
- Running scripts in another visitor's browser
- A way around `firestore.rules` that damages quizzes or leaderboards
- A private key or password committed to the repository

## Public by design

- The Firebase web settings and the Web3Forms access key are sent to every visitor's browser, so finding them is not by itself a problem. A way to misuse them is worth reporting.
- There are no user accounts. Anyone can create quizzes, take them and appear on a leaderboard under any name.
- Whoever has a quiz's edit link can edit or delete that quiz. Treat the link like a password.
