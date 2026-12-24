# theworcoder-pwa

A Progressive Web app for converting an arbitrary string into a sequence of mnemonic words and back, with an RS1024 checksum appended to detect errors.

<!-- jooray-links:start -->
### More from me

**Related projects**

- [worcoder](https://github.com/jooray/worcoder): Python library to encode strings as mnemonic words
- [worcoder-js](https://github.com/jooray/worcoder-js): JavaScript library to encode strings as mnemonic words
- [theworcoder-desktop](https://github.com/jooray/theworcoder-desktop): desktop app to turn a string into a mnemonic phrase and back

**Full project showcase:** [all my projects](https://juraj.bednar.io/showcase/).

I write about building things on [my blog](https://juraj.bednar.io/en/blog-en/). I also wrote a cypherpunk novel, [Tamers of Entropy](https://tamersofentropy.net/), and there is a [trailer](https://tamersofentropy.net/#trailer).
<!-- jooray-links:end -->

App is [deployed here, give it a try](https://cypherpunk.today/theworcoder/index.html)

## Other implementations

JavaScript version: [worcoder-js](https://github.com/jooray/worcoder-js)

Python library: [worcoder](https://github.com/jooray/worcoder)

Desktop app: [theworcoder-desktop](https://github.com/jooray/theworcoder-desktop)

## Building

```bash
git submodule update --remote
npm install
npm run build
```

The resulting files in dist/ can be copied to a webserver.

## Releasing

Raise the version first (`npm version 1.2.0 --no-git-tag-version`). Open pages compare it with
`version.json` and load the new release by themselves, once both text fields are empty. Copy
`index.html` after the scripts and styles, then `service-worker.js`, and `version.json` last.
