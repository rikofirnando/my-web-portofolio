/* Studio projection of the shared skills array. Public rendering still uses toolGroup. */
(() => {
  'use strict';

  function mapSkillsTools(items) {
    const groups = { skill: [], tool: [] };
    items.forEach((item, index) => {
      const type = item.type === 'skill' || item.type === 'tool'
        ? item.type
        : item.toolGroup ? 'tool' : 'skill';
      groups[type].push(index);
    });
    return groups;
  }

  function moveSkillItem(items, type, from, to) {
    const indices = mapSkillsTools(items)[type];
    const reordered = indices.map(index => items[index]);
    const [item] = reordered.splice(from, 1);
    reordered.splice(to, 0, item);
    const result = items.slice();
    indices.forEach((index, position) => { result[index] = reordered[position]; });
    return result;
  }

  const api = Object.freeze({ mapSkillsTools, moveSkillItem });
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.StudioSkillsTools = api;
})();
