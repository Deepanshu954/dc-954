# Prompts

Paste one at a time into a Claude Code session on this repository. Check the result yourself on a laptop and a phone before you go on.

## Add what's missing

```
Here is what section 9 of SPEC.md is waiting for:
- Email address for the page: ...
- Résumé: attached as a PDF
- Where I used C++: ...
- Where I used Docker: ...

Add what I've filled in, and leave out the rest. Update section 2 and section 9 of SPEC.md first, then content/facts.ts.
Check that nothing in the PDF gives away my phone number, date of birth, enrolment number or home address before you add it.

Run every test, show me screenshots at 390 and 1440 wide, and open a pull request.
```

## Add or change a project

```
Read SPEC.md. I want to add this project: ...

Update section 2 first, in my words, and show me the change. Then build it to match the rest of the page. TinyScale stays first and largest.

Run every test, show me screenshots at 390 and 1440 wide, and open a pull request.
```

## Ready to launch

```
Go through section 10 of SPEC.md line by line. For each line, test it, show the evidence, and mark it passed or failed. Don't mark anything passed that you haven't tested.

Then check section 2 against the site: list every number and claim a visitor can see, with where it came from.

Fix what failed and run the list again. Finish with the exact steps to put the site live, including the environment variables I need to set myself.
```

## When something looks weak

```
Take screenshots at three sizes. Compare them with sections 4 and 8 of SPEC.md.

List the five weakest things, worst first, with the exact cause of each. Fix the top three. Don't add anything new.

Show before and after.
```

## When it gets stuck

```
Stop changing code. Tell me what you expected, what happened, and what you've already tried. Make the smallest page that shows the problem on its own, find the cause there, then fix it in the site.
```
