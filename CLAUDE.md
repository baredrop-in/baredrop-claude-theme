# baredrop-claude-theme

<!-- canon:start -->
## BareDrop Canon (read first)

This folder follows the **BareDrop Canon**. `D:\bareDrop\canon\manifest.json` is the master record of every decision, design,
art file, artifact and game look; the readable pages are the claude.ai hub linked in it (`doc.hub`). **The canon wins** over
this file, the code, artifacts and memory.

- Write a new decision to the canon first (the `canon-write` skill), show the owner the changed line, then build.
- Designs come only from the cowork session as the artifact the canon names; a code session ports, never designs.
- `canon.lock.json` here says which canon things this folder uses. `node D:/bareDrop/canon/canon.mjs check` lists what is out
  of date or retired here; after updating a file, `node D:/bareDrop/canon/canon.mjs pin <id>`.
- Hooks refuse writes that add retired words, files or links, and a session cannot finish while its changes add them.
<!-- canon:end -->

