import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const js=readFileSync(new URL('../lab/lab.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../lab/studio.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../lab/image-studio.css',import.meta.url),'utf8');

test('filter headings do not imply selecting All when nothing is filtered',()=>{
  for(const label of ['Moods','Models','Characters'])assert.match(html,new RegExp('<strong>'+label+'</strong>'));
  for(const id of ['history-filter-mood-current','history-filter-model-current','history-filter-character-current'])
    assert.match(html,new RegExp('<small id="'+id+'" hidden></small>'));
  assert.doesNotMatch(html,/All moods|All models|All generations/);
  assert.match(js,/current.hidden=!value/);
  assert.doesNotMatch(js,/\['','All moods'\]|\['','All models'\]|\['','All generations'\]/);
});
test('repeating a selected option clears only that category',()=>{
  const begin=js.indexOf('function currentFilterValue(which){');
  const end=js.indexOf('\nfunction syncGalleryFilterChrome(){',begin);
  assert.ok(begin>0&&end>begin);
  const logic=js.slice(begin,end);
  const make=new Function('action','loadHistory',`
    let historyMoodFilter='',historyModelFilter='',historyCharacterFilter='',keepHistoryDuringFilter=false,moodDiscoveryOpen=false;
    const syncGalleryFilterChrome=()=>{},setHistorySelectMode=()=>{},setMoodDiscoveryOpen=()=>{};
    ${logic}
    return {selectGalleryFilter,values:()=>({mood:historyMoodFilter,model:historyModelFilter,character:historyCharacterFilter})};
  `);
  const filters=make(fn=>fn(),()=>Promise.resolve());
  filters.selectGalleryFilter('mood','night-flash');
  filters.selectGalleryFilter('model','Seedream 5.5');
  assert.deepEqual(filters.values(),{mood:'night-flash',model:'Seedream 5.5',character:''});
  filters.selectGalleryFilter('mood','night-flash');
  assert.deepEqual(filters.values(),{mood:'',model:'Seedream 5.5',character:''});
});
test('Mood names carry the only color accent and choices use a two-column grid',()=>{
  assert.match(js,/'night-flash':'#ebece8'/);
  assert.match(js,/'hong-kong-nights':'#91ae9c'/);
  assert.doesNotMatch(js,/document\.createElement\('span'\);swatch\.className='gallery-filter-mood-swatch'/);
  assert.doesNotMatch(css,/\.gallery-filter-mood-swatch/);
  assert.match(js,/button\.append\(title,marker\)/);
  assert.match(js,/button\.setAttribute\('aria-pressed','false'\)/);
  assert.match(css,/grid-template-columns:repeat\(2,minmax\(0,1fr\)\)/);
  assert.match(css,/#history-filter-mood-options \.gallery-filter-choice-title\{/);
  assert.match(css,/font:600 13px\/1\.3 'DM Sans'/);
  assert.match(css,/color:var\(--gallery-mood-tone,#d9dce2\)/);
  assert.match(css,/\.gallery-filter-choice\[data-filter-group="mood"\]:hover \.gallery-filter-choice-title/);
  assert.match(css,/#history-filter-mood-options \.gallery-filter-choice\.is-selected/);
  assert.match(html,/image-studio\.css\?v=20261123-dropdown-compact-hoverclose1/);
  assert.match(html,/lab\.js\?v=20261123-gallery-dropdown-hoverclose1/);
});
