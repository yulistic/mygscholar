const test = require('node:test');
const assert = require('node:assert');
const G = require('../src/lib.js');

test('venue short names', () => {
  const cases = {
    '20th USENIX Symposium on Operating Systems Design and Implementation (OSDI 26)': 'OSDI',
    'Proceedings of the ACM SIGOPS 28th Symposium on Operating Systems Principles, 2021': 'SOSP',
    'Proceedings of the 19th Workshop on Hot Topics in Operating Systems, 2023': 'HotOS',
    'Proceedings of the 28th ACM International Conference on Architectural Support for Programming Languages and Operating Systems': 'ASPLOS',
    'Proceedings of the Nineteenth European Conference on Computer Systems': 'EuroSys',
    '2021 USENIX Annual Technical Conference (USENIX ATC 21)': 'USENIX ATC',
    '21st USENIX Conference on File and Storage Technologies (FAST 23)': 'FAST',
    'arXiv preprint arXiv:2401.01234, 2024': 'arXiv',
    'ACM Transactions on Storage (TOS) 17 (4), 1-32': 'TOS',
    'IEEE Micro 42 (4), 2022': 'IEEE Micro',
    'MICRO-54: 54th Annual IEEE/ACM International Symposium on Microarchitecture': 'MICRO',
    '2024 IEEE Symposium on Security and Privacy (SP)': 'S&P',
    '33rd USENIX Security Symposium (USENIX Security 24)': 'USENIX Security',
    'US Patent 11,123,456': 'Patent',
  };
  for (const [raw, want] of Object.entries(cases)) assert.strictEqual(G.shortVenue(raw), want, raw);
  assert.strictEqual(G.shortVenue('Journal of Fast Cars 3 (2), 2020'), null);
  assert.strictEqual(G.shortVenue(''), null);
});

test('custom rules win and tolerate bad regexes', () => {
  const rules = G.parseCustomRules('ATC = usenix annual technical\nX = a(b\nbroken line\n');
  assert.strictEqual(rules.length, 2);
  assert.strictEqual(G.shortVenue('2021 USENIX Annual Technical Conference', rules), 'ATC');
  assert.strictEqual(G.shortVenue('about a(b things', rules), 'X');
});

test('owner matching', () => {
  const owners = G.ownerNames('Jongyul Kim (김종율)', 'Jong-Yul Kim');
  assert.deepStrictEqual(owners, ['jongyul kim', '김종율']);
  for (const a of ['J Kim', 'Jongyul Kim', 'Jong-Yul Kim', 'J. Kim', '김종율']) assert.ok(G.isOwner(a, owners), a);
  for (const a of ['Y Kim', 'Jongmin Kim', 'J Kimura', 'Kim', '...', 'TE Anderson']) assert.ok(!G.isOwner(a, owners), a);
});

test('misc helpers', () => {
  assert.deepStrictEqual(G.splitAuthors('J Kim, I Jang, ...'), ['J Kim', 'I Jang', '...']);
  assert.ok(G.isTruncated('J Kim, ...') && G.isTruncated('Proceedings of the …, 2021') && !G.isTruncated('J Kim'));
  assert.strictEqual(G.citationId('/citations?view_op=view_citation&hl=ko&user=abc&citation_for_view=abc:u5HHmVD_uO8C'), 'abc:u5HHmVD_uO8C');
  assert.deepStrictEqual(G.pickDetails({ Authors: 'A B', Conference: 'OSDI' }), { authors: 'A B', venue: 'OSDI' });
});

test('venue database fallback', () => {
  const cases = {
    'Proceedings of the IEEE/CVF conference on computer vision and pattern recognition': 'CVPR',
    'Proceedings of the 61st ACM/IEEE Design Automation Conference': 'DAC',
    'Journal of Medical Internet Research 28, e85651, 2026': 'J. Med. Internet Res.',
    'Journal of Medical Internet Research': 'J. Med. Internet Res.',
    'IEEE Design & Test, 2026': 'IEEE Des. Test',
    'ACM Transactions on Computing for Healthcare 8 (1), 1-25, 2026': 'ACM Trans. Comput. Healthcare',
    'Nature 612 (7940), 2022': 'Nature',
    '2nd Workshop on Made-Up Things (WMUT 24)': 'WMUT',
  };
  for (const [raw, want] of Object.entries(cases)) assert.strictEqual(G.shortVenue(raw), want, raw);
  // A journal name must be the whole text or be followed by a volume number.
  assert.strictEqual(G.shortVenue('Computer Vision and Things Nobody Indexed'), null);
  assert.strictEqual(G.fullVenue('IEEE Design & Test, 2026'), 'IEEE Design & Test');
});

test('PACM journals: conference issue first, journal acronym otherwise', () => {
  const cases = {
    'Proceedings of the ACM on Software Engineering 1 (FSE), 1-22, 2024': 'FSE',
    'Proceedings of the ACM on Software Engineering': 'PACMSE',
    'Proceedings of the ACM on Programming Languages 8 (OOPSLA1), 1-28, 2024': 'OOPSLA',
    'Proceedings of the ACM on Human-Computer Interaction 7 (CSCW2), 1-30, 2023': 'CSCW',
    'Proceedings of the ACM on Measurement and Analysis of Computing Systems 7 (1), 2023': 'POMACS',
    'Proceedings of the ACM on Interactive, Mobile, Wearable and Ubiquitous Technologies 7 (3), 2023': 'IMWUT',
  };
  for (const [raw, want] of Object.entries(cases)) assert.strictEqual(G.shortVenue(raw), want, raw);
});
