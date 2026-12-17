const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { mapSkillsTools, moveSkillItem } = require('../assets/js/admin/skills-tools.js');

const readAsset = path => readFileSync(join(__dirname, '../assets/js', path), 'utf8');
const context = { window: {}, URL };
vm.runInNewContext(readAsset('content-model.js'), context);
const model = context.window.PortfolioContentModel;

function roundTrip(original) {
  const loaded = model.validate(JSON.parse(JSON.stringify(original)));
  mapSkillsTools(loaded.skills);
  const files = model.serializeAll(loaded);
  assert.deepEqual(JSON.parse(files.get(model.contentPath)), original);
  const published = { window: { PORTFOLIO_DATA: { ui: {} } } };
  vm.runInNewContext(files.get('assets/js/data/skills.js'), published);
  assert.deepEqual(JSON.parse(JSON.stringify(published.window.PORTFOLIO_DATA.skills)), original.skills);
}

test('maps legacy and typed items to source indices in their original order', () => {
  const items = Object.freeze([
    {},
    { toolGroup: true },
    { type: 'tool', toolGroup: false },
    { type: 'skill', toolGroup: true },
    { type: 'other', toolGroup: true },
    { toolGroup: false }
  ].map(Object.freeze));
  assert.deepEqual(mapSkillsTools(items), { skill: [0, 3, 5], tool: [1, 2, 4] });
  assert.deepEqual(mapSkillsTools([]), { skill: [], tool: [] });
});

test('moves an item within its tab and leaves the other tab in the same slots', () => {
  const first = { id: 'a' };
  const second = { id: 'b', type: 'skill' };
  const third = { id: 'c', toolGroup: false };
  const hammer = { id: 'hammer', type: 'tool' };
  const drill = { id: 'drill', toolGroup: true };
  const items = Object.freeze([first, hammer, second, drill, third]);
  assert.deepEqual(moveSkillItem(items, 'skill', 0, 2), [second, hammer, third, drill, first]);
  assert.deepEqual(moveSkillItem(items, 'tool', 1, 0), [first, drill, second, hammer, third]);
});

test('projects and serializes the real content snapshot without edits', () => {
  const original = JSON.parse(readAsset('data/content.json'));
  const { skills } = original;
  const { skill, tool } = mapSkillsTools(skills);
  assert.deepEqual(skill.map(index => skills[index]), skills.filter(item => !item.toolGroup));
  assert.deepEqual(tool.map(index => skills[index]), skills.filter(item => item.toolGroup));
  roundTrip(original);
});

test('preserves absent flags, explicit types and other properties on round-trip', () => {
  const original = JSON.parse(readAsset('data/content.json'));
  const title = { id: 'Contoh', en: 'Example' };
  original.skills = [
    { title, id: 'legacy' },
    { title, items: { id: ['SSH'], en: ['SSH'] }, toolGroup: true },
    { title, type: 'skill', toolGroup: true, hidden: true },
    { title, type: 'tool' }
  ];
  roundTrip(original);
});
