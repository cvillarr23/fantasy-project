const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {test} = require('node:test');

const script = path.resolve(__dirname, '../.github/actions/check-front-matter/check.py');

function check(pages) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-front-matter-test-'));
  try {
    for (const [name, content] of Object.entries(pages)) {
      const file = path.join(dir, name);
      fs.mkdirSync(path.dirname(file), {recursive: true});
      fs.writeFileSync(file, content);
    }
    return {...spawnSync('python3', [script, dir], {encoding: 'utf8'}), dir};
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
}

const page = (description) => `---\ntitle: A page\ndescription: ${description}\nsidebar_position: 1\n---\n\nBody.\n`;

test('passes pages with valid front matter, including quoted colons', () => {
  const result = check({
    'a.md': page('Plain sentence.'),
    'nested/b.mdx': page('"Quoted: with a colon."'),
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /Checked front matter in 2 page\(s\); 0 problem\(s\)/);
});

test('fails on a description with an unquoted colon and names the file', () => {
  const result = check({
    'good.md': page('Fine.'),
    'bad.md': page('Reads the queue: one message at a time.'),
  });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /::error file=.*bad\.md::invalid YAML front matter at line 3/);
  assert.doesNotMatch(result.stdout, /good\.md/);
});

test('fails on a page with no front matter', () => {
  const result = check({'plain.md': '# Heading\n'});
  assert.equal(result.status, 1);
  assert.match(result.stdout, /missing front matter/);
});

test('fails when title or description is missing', () => {
  const result = check({'thin.md': '---\ntitle: Only a title\n---\n'});
  assert.equal(result.status, 1);
  assert.match(result.stdout, /missing: description/);
});

test('fails on a folder that does not exist', () => {
  const result = spawnSync('python3', [script, '/nonexistent-docs-folder'], {encoding: 'utf8'});
  assert.equal(result.status, 2);
});
