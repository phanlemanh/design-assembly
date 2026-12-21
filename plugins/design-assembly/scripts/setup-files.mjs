// Files the setup holds apart from the rest of a repository, named once for every step that needs
// them: a file that looks like a secret, which no setup commits and the draft never copies
// (issue #347), and the files git may pass over that the setup merges into.
import path from "node:path";

// .env and its kin, keys and stores of keys, captures of browser traffic (they carry cookies and
// tokens), and data files named for credentials. A file named for credentials in a language of
// code (src/screens/credentials.tsx) is the repository's own. Examples kept beside a secret
// (.env.example) are the repository's own.
const SECRET_NAMES = [
  /^\.env(\..+)?$/,
  /\.(pem|key|p12|pfx|jks|keystore)$/i,
  /\.har$/i,
  /^id_(rsa|dsa|ecdsa|ed25519)(\.pub)?$/,
  /^\.?(credentials|secrets?)(\.(json|ya?ml|toml|ini|txt|env|xml|cfg|conf|properties))?$/i,
  /^\.npmrc$/,
];
const KEPT_EXAMPLES = /^\.env\.(example|sample|template)$/;

// Whether a file, by its name, looks like a secret. Asked of files only: a folder named secrets/
// holds the repository's code as often as it holds a secret, and its files are asked one by one.
export function looksSecret(file) {
  const name = path.posix.basename(file.split(path.sep).join("/"));
  return !KEPT_EXAMPLES.test(name) && SECRET_NAMES.some((pattern) => pattern.test(name));
}

// Files at the root git may pass over that the setup merges into: a commit cannot hold them, so
// a commit that undoes the setup cannot take them back, and they are named for a person to see.
// The draft copies them although git ignores them, since the run reads them to merge.
export const MERGED_IGNORED = [".claude/settings.json", ".mcp.json"];
