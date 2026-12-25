---
name: build-component
description: Build a new design system component from Figma in Storybook, or bring an existing one back in line with Figma. Use when asked to build, add, create or rebuild a component in this repository, with or without a Figma link. Answers the design questions as a product designer first, then builds, documents and reviews it.
---

# Build a component from Figma

The order of work for one component at a time: check its tokens, define its rules,
build and document it, review it. `AGENTS.md` holds the rules for code, stories and
Figma; this file only says what to do when. Adapted from The Design Project's
[Figma to Storybook guide](https://designproject.io/figma-to-storybook-guide/).

| Step | When |
| --- | --- |
| Before you start | Always |
| 1–2. Audit and clean up tokens | Only if the token check finds a gap |
| 3. Define the component | Always, before any code |
| 4. Build it in Storybook | Always |
| 5. Review before repeating | Always |

## Before you start

1. **Get the Figma component.** Ask for a link if there is none. Read it with the Figma
   MCP tools and say which file, node and component set you inspected. If you cannot
   open it, stop and say so. Never fill in from the codebase what should come from Figma.
2. **Check what exists.** Look in `src/components` and `DECISIONS.md` for the same or an
   overlapping component. Extending one may be better than adding one.
3. **Check the tokens.** The foundations are already built, so do not audit them again.
   List the variables this component uses (`get_variable_defs`) and find each in
   `docs/tokens.md`. If all are there with matching light and dark values, go to step 3.

## 1–2. Audit and clean up tokens (only if needed)

Run these steps only when a variable the component uses is missing from the code, has a
different value there, or is a raw value in Figma. Keep to the affected tokens.

1. Report each one: token name, current value or reference, proposed change, reason.
   Keep findings apart from recommendations. Two tokens with the same color can have
   different roles, so do not merge them on value alone.
2. Wait for the owner to agree to the changes.
3. Apply them in `tokens/*.tokens.json`, run `npm run tokens:build`, and check the
   affected tokens again in light and dark. List anything unresolved. Do not delete
   other tokens.
4. Change variables in Figma only if the owner asks for that.

A value with no variable in Figma (often padding or gaps) is not a gap when a token
with the same value exists. Use that token and record the mapping in `DECISIONS.md`.

## 3. Define the component

Act as a world-class product designer and answer these questions yourself, following best
practice for a general-purpose design system that people and coding agents both use. The
owner gave this role to you (25 Dec 2026), so do not ask for it again.

Base each answer on evidence, in this order:

1. **Figma:** descriptions, guidelines, properties, variants, states and bindings. Count
   the real instances in the file too: which variants, icons and places are used most.
2. **This system:** existing components, `docs/api-conventions.md` and `DECISIONS.md`.
   Stay consistent with them unless there is a strong reason not to.
3. **Best practice:** WCAG 2.2, WAI-ARIA patterns and established design systems.

| Define | Questions |
| --- | --- |
| Purpose and usage | What is it for? When should someone pick it, or something else? |
| Anatomy | What are its named parts? |
| Properties and defaults | What can be set, to which values, and what is the default? |
| Variants and states | Which sizes, appearances and interaction states exist? |
| Invalid combinations | What is unsupported, and why? |
| Composition | Does it contain other components or accept content? |
| Accessibility | Which native element, role, name and keyboard behavior? Does text reach 4.5:1? |
| Examples | What does good use look like in a product? Which mistakes are likely? |

Then show the owner a short definition, before writing code:

- **Confirmed:** each rule with its source (Figma node, code file or owner decision).
- **Decided:** your answer where the sources are silent, with the reason. Include the code
  prop for each Figma property, using `docs/api-conventions.md`.
- **Conflicts:** where Figma, code and docs disagree, and which one you followed.

**Then go on to step 4 without waiting.** The owner can change any decision afterwards.
Stop and ask only when the choice is not a design question or is hard to undo:

- It changes or removes something in a component that already exists.
- It needs a new or changed token (steps 1–2), or a change in Figma.
- It depends on facts only the owner has, such as legal text, brand rules or a business
  policy. Never make these up.

## 4. Build it in Storybook

1. For a new component, run
   `npm run new:component -- <Name> --category <category> --figma <node-id>`.
2. Fill in every TODO from the definition:

   | From step 3 | Goes in |
   | --- | --- |
   | Purpose, properties and defaults | JSDoc in `<Name>.tsx`, and `<Name>.defaults.ts` |
   | Invalid combinations | TypeScript types, or `<Name>.contract.ts` when types cannot say it |
   | When to use it, alternatives, mistakes and reasons | `<Name>.mdx` |
   | Real uses | Visible stories, and `examples/` |
   | Variants, sizes and states | `test-only` stories with play tests |
   | Decisions (yours or the owner's, with the date and reason) and differences from Figma | `DECISIONS.md` |

3. Add the component to the Figma table in `AGENTS.md` and to
   `src/visual/components.visual.test.tsx`.

## 5. Review before repeating

1. Compare the result with the step 3 definition and with Figma, side by side: every
   variant, state and token, in light and dark.
2. Run `npm run verify`, and the visual tests in the CI image.
3. Report what you verified with evidence, what does not match, and what you could not
   check. A check that did not run is not a pass.
4. Give the owner this checklist, with the state of each item:
   - [ ] Tokens are connected and render correctly in light and dark.
   - [ ] Properties, variants and behavior follow the definition.
   - [ ] Examples show correct use, and unsupported combinations are explained.
   - [ ] Documentation matches the code, and `DECISIONS.md` records the key decisions.
   - [ ] Open questions are listed, and a person has reviewed the changes.

   Name the decisions from step 3 that most deserve a second look.
5. If the owner's feedback would apply to the next component too, propose adding it to
   this file or to `AGENTS.md`.

Finish the review before starting another component.
