# Worst-case content

The site rendered with the hardest content it could plausibly be asked to
publish: unbroken identifiers, CJK, a dozen tags, missing fields, wide tables,
45 posts. Production never reads this folder.

```bash
hugo server --renderToMemory                                        # real content
hugo server --renderToMemory --contentDir fixtures/worst-case       # worst case
```

`posts/obsidian-note.md` has no date, so it should be missing. Add `-F` to see it.

Check 320px, 390px and 1440px, both colour schemes, and 200% text size.
