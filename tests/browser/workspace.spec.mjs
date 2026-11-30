import AxeBuilder from '@axe-core/playwright';
import {test,expect} from '@playwright/test';
const origin='http://127.0.0.1:5316';
async function expectNoHorizontalOverflow(page){
 const layout=await page.evaluate(()=>{
  const width=document.documentElement.clientWidth;
  const scrollWidth=document.documentElement.scrollWidth;
  const overflowing=scrollWidth<=width+1?[]:Array.from(document.querySelectorAll('body *'))
   .map(element=>({element,right:Math.round(element.getBoundingClientRect().right+window.scrollX)}))
   .filter(({right})=>right>width+1)
   .sort((a,b)=>b.right-a.right)
   .slice(0,12)
   .map(({element,right})=>({tag:element.localName,id:element.id,className:element.getAttribute('class'),right}));
  return {width,scrollWidth,overflowing};
 });
 expect(layout.scrollWidth,JSON.stringify(layout)).toBeLessThanOrEqual(layout.width+1);
}

test.beforeEach(async({context,page})=>{
 const external=[];test.info()._externalAttempts=external;expect((await context.request.post('/__test/reset',{headers:{'X-CC-Fictional-Test':'reset-in-memory-only'}})).status()).toBe(204);await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===origin)return route.continue();external.push(u.origin);return route.abort();});
 page.on('pageerror',error=>{throw error;});
 await page.goto('/dev-dashboard.html');await page.getByRole('textbox',{name:'Email',exact:true}).fill('demo@example.test');await page.getByRole('textbox',{name:'Password',exact:true}).fill('fictional-only');await page.getByRole('button',{name:'Sign in',exact:true}).click();await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();
 test.info()._externalAttempts=external;
});
test.afterEach(async({page},info)=>{if(info.status==='passed'&&await page.getByRole('button',{name:'Sign out',exact:true}).count()){await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('button',{name:'Sign in',exact:true})).toBeVisible();}expect(test.info()._externalAttempts).toEqual([]);});
test('common project browser keeps manual and academic records distinct and details selected-only',async({page})=>{
 await page.goto('/dev-tasks.html');let lists=0,reads=0;page.on('request',r=>{if(r.url().endsWith('/projects/references-list'))lists++;if(r.url().endsWith('/projects/references-read'))reads++;});await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();const panel=page.locator('#private-project-references-panel');await expect(panel).toContainText('5 matching saved records');expect(reads).toBe(0);await expect(panel.getByText('Exact fictional course notes',{exact:true})).toHaveCount(0);await panel.getByLabel('Title contains',{exact:true}).fill('Values');await panel.getByLabel('Title contains',{exact:true}).press('Enter');await expect(panel).toContainText('1 matching saved records');await panel.getByRole('button',{name:'Open saved record',exact:true}).click();await expect(panel.locator('pre')).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(panel).toContainText('Official order');await expect(panel).toContainText('Academic status');expect(reads).toBe(1);expect(lists).toBe(2);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await panel.getByRole('button',{name:'Back to project management',exact:true}).click();await expect(page.getByRole('button',{name:'Add a project',exact:true})).toBeVisible();await expect(panel).toHaveCount(0);
});
test('reviewed School metadata preserves academic structure and exact notes through reload',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();const notes='\nFictional revised notes\n<literal> preserved.';await page.getByLabel('Notes',{exact:true}).fill(notes);await page.getByLabel('Study order',{exact:true}).fill('2');await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await expect(page.locator('#private-school-edit-panel')).toContainText('Before');await expect(page.getByRole('button',{name:'Fetch latest',exact:true})).toBeDisabled();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('School metadata saved.');await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText(notes);await expect(page.locator('#private-school-panel')).toContainText('Fictional objective assessment');await expect(page.locator('#private-school-panel')).toContainText('Fictional study block');await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await expect(page.getByLabel('Notes',{exact:true})).toHaveValue(notes);await expect(page.getByLabel('Official order',{exact:true})).toHaveValue('4');await expect(page.getByLabel('Study order',{exact:true})).toHaveValue('2');await page.getByLabel('Title',{exact:true}).fill('Fictional unsaved draft');await page.getByRole('button',{name:'Cancel School metadata changes',exact:true}).click();await expect(page.getByRole('heading',{name:'Fictional Values-Based Leadership',exact:true})).toBeVisible();
});
test('universal School title search stays sparse and saves a read-only reusable shortcut',async({page})=>{
 let reads=0,details=0;page.on('request',r=>{if(r.url().endsWith('/auth/workspace/search'))reads++;if(r.url().endsWith('/search/school-read'))details++;});await page.getByRole('combobox',{name:'Record type',exact:true}).selectOption('school');await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('Values');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();const results=page.locator('[aria-labelledby="private-search-results-title"]');await expect(results).toContainText('Fictional Values-Based Leadership');expect(details).toBe(0);await results.getByRole('button',{name:'Open School record',exact:true}).click();const panel=page.locator('#private-search-school-panel');await expect(panel.locator('pre')).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(panel).toContainText('Fictional objective assessment');await expect(panel.getByRole('button',{name:'Edit saved School record',exact:true})).toHaveCount(0);expect(details).toBe(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await panel.getByRole('button',{name:'Close School details',exact:true}).click();await page.getByRole('button',{name:'Name this search',exact:true}).click();await page.getByLabel('Search name',{exact:true}).fill('Fictional School shortcut');await page.getByRole('button',{name:'Review shortcut',exact:true}).click();await page.getByRole('button',{name:'Approve saving this search',exact:true}).click();await page.getByRole('button',{name:'Saved searches',exact:true}).click();await page.getByRole('button',{name:'Run search',exact:true}).click();await expect(results).toContainText('Fictional Values-Based Leadership');expect(reads).toBe(2);await expect(panel).toHaveCount(0);
});
test('academic identities require a clean draft and explicit additive approval',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByLabel('Title',{exact:true}).fill('Fictional retained dirty draft');await expect(page.getByRole('button',{name:'Prepare academic record identities',exact:true})).toBeDisabled();await page.getByLabel('Title',{exact:true}).fill('Fictional Values-Based Leadership');await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await expect(page.locator('#private-school-edit-panel')).toContainText('Review academic record identities');await expect(page.locator('#private-school-edit-panel')).toContainText('Content, order and program association stay unchanged');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('Academic record identities saved.');await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText('Exact fictional course notes\n<literal> detail.');await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await expect(page.getByLabel('Official order',{exact:true})).toHaveValue('4');await expect(page.getByLabel('Study order',{exact:true})).toHaveValue('1');await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await expect(page.locator('#private-school-edit-status')).toContainText('No academic records need new identities.');await page.getByRole('button',{name:'Cancel School metadata changes',exact:true}).click();
});
test('existing academic assessment and step edits preserve the rest of the course',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByRole('button',{name:'Edit assessments and steps',exact:true}).click();await expect(page.locator('#private-school-academic-panel')).toContainText('Assign academic record identities');await page.getByRole('button',{name:'Back to School draft',exact:true}).click();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByRole('button',{name:'Edit assessments and steps',exact:true}).click();await page.getByLabel('Assessment title',{exact:true}).fill('Reviewed fictional assessment <literal>');await page.getByLabel('Assessment status',{exact:true}).selectOption('Submitted');await page.getByLabel('Step title',{exact:true}).fill('Reviewed fictional step');await page.getByLabel('Step completed',{exact:true}).check();await page.getByRole('button',{name:'Review assessment and step changes',exact:true}).click();await expect(page.locator('#private-school-academic-panel')).toContainText('Review academic changes');await page.getByRole('button',{name:'Back to academic draft',exact:true}).click();await expect(page.getByLabel('Step title',{exact:true})).toHaveValue('Reviewed fictional step');await page.getByRole('button',{name:'Review assessment and step changes',exact:true}).click();await expect(page.getByRole('button',{name:'Discard academic draft and return',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Approve assessment and step changes',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('Assessments and steps saved.');await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('Reviewed fictional assessment <literal>');await expect(page.locator('#private-school-panel')).toContainText('Completed: Reviewed fictional step');await expect(page.getByLabel('Course notes',{exact:true})).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(page.locator('#private-school-panel')).toContainText('Fictional study block');
});
test('reviewed Brief section settings survive reload without hiding source records or changing appearance',async({page})=>{
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
 const initialTheme=await page.locator('body').getAttribute('data-theme');let projectReads=0;page.on('request',request=>{if(request.url().endsWith('/projects/overview'))projectReads++;});await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();for(let i=0;i<6;i++)await page.getByRole('button',{name:'Move Notes up',exact:true}).click();await page.getByLabel('Due tasks',{exact:true}).selectOption('hidden');await page.getByLabel('Completed tasks',{exact:true}).selectOption('expanded');await page.getByLabel('Today’s events',{exact:true}).selectOption('collapsed');await page.getByLabel('Projects',{exact:true}).selectOption('hidden');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await expect(page.getByRole('heading',{name:'Review Daily Brief layout',exact:true})).toBeVisible();await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();await expect(page.getByRole('heading',{name:'Recent note titles',exact:true})).toBeVisible();await expect(page.getByText('Fictional plan for today',{exact:true})).toHaveCount(0);await expect(page.locator('#private-project-overview')).toHaveCount(0);expect(projectReads).toBe(0);
 await page.reload();await expect(page.getByRole('heading',{name:'Completed tasks',exact:true})).toBeVisible();await expect(page.getByText('Fictional plan for today',{exact:true})).toHaveCount(0);const firstCoreHeading=await page.locator('[data-private-brief-section] h2').first().textContent();expect(firstCoreHeading).toBe('Recent note titles');await page.locator('#private-brief-section-eventsToday summary').click();await expect(page.getByText('Fictional check-in',{exact:true})).toBeVisible();await page.goto('/dev-tasks.html');await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Customize Daily Brief',exact:true})).toHaveCount(0);
 await page.goto('/dev-dashboard.html');await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByRole('button',{name:'Reset layout to defaults',exact:true}).click();await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();await expect(page.locator('#private-completed-tasks')).toHaveJSProperty('open',false);await expect(page.locator('body')).toHaveAttribute('data-theme',initialTheme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('saved School section contributes verified Brief facts only when explicitly included',async({page})=>{
 let reads=0,details=0;page.on('request',r=>{if(r.url().endsWith('/school/overview'))reads++;if(r.url().endsWith('/school/read'))details++;});expect(reads).toBe(0);await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByLabel('School',{exact:true}).selectOption('expanded');await page.getByLabel('Brief length',{exact:true}).selectOption('detailed');await page.getByLabel('Brief detail',{exact:true}).selectOption('titles');await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();expect(reads).toBe(0);await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();const source=page.locator('#private-brief-school-source');await expect(source).toContainText('4 course(s)');await expect(source).toContainText('3 currently marked complete');expect(reads).toBe(1);expect(details).toBe(0);await expect(page.locator('#private-brief-narrative')).toContainText('4 saved courses');await page.getByRole('link',{name:'View saved School progress',exact:true}).click();await expect(source).toBeVisible();await expect(page.getByLabel('Course notes',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'View saved School',exact:true}).click();expect(reads).toBe(1);await source.getByRole('button',{name:'Open School record: Fictional course 1',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toContainText('Exact fictional course notes');expect(details).toBe(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Hide saved School',exact:true}).click();await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByLabel('School',{exact:true}).selectOption('hidden');await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();await expect(source).toHaveCount(0);expect(reads).toBe(1);await page.reload();await expect(source).toHaveCount(0);expect(reads).toBe(1);
});
test('saved School reads current program progress and preserves official versus study order',async({page})=>{
 let inventories=0,details=0;page.on('request',r=>{if(r.url().endsWith('/school/overview'))inventories++;if(r.url().endsWith('/school/read'))details++;});expect(inventories).toBe(0);await page.getByRole('button',{name:'View saved School',exact:true}).click();const school=page.locator('#private-school-panel');await expect(school).toContainText('1 / 2 (50%)');await expect(school).toContainText('4 courses');expect(inventories).toBe(1);expect(details).toBe(0);await expect(school.getByLabel('Course notes',{exact:true})).toHaveCount(0);await school.getByLabel('Course order',{exact:true}).selectOption('studyOrder');const courseTitles=await school.locator('ul').last().locator('li > strong').allTextContents();expect(courseTitles[0]).toBe('Fictional Values-Based Leadership');await school.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(school.getByLabel('Course notes',{exact:true})).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(school).toContainText('Fictional objective assessment');await expect(school).toContainText('Fictional study block');expect(details).toBe(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await school.getByRole('button',{name:'Hide saved School',exact:true}).click();await expect(school).toHaveCount(0);
});
test('interpreted title search previews explicit filters and keeps ordinary searches literal',async({page})=>{
 let reads=0;page.on('request',r=>{if(r.url().endsWith('/auth/workspace/search'))reads++;});await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('tasks due today in Work with status open');await page.getByRole('button',{name:'Interpret search',exact:true}).click();await expect(page.getByRole('heading',{name:'Interpreted search filters',exact:true})).toBeVisible();await expect(page.locator('#private-search-intent-panel')).toContainText('These proposed filters have not been searched');expect(reads).toBe(0);await page.getByRole('button',{name:'Search interpreted filters',exact:true}).click();await expect(page.locator('[aria-labelledby="private-search-results-title"]')).toContainText('Fictional plan for today');expect(reads).toBe(1);await expect(page.getByRole('combobox',{name:'Record type',exact:true})).toHaveValue('task');await expect(page.getByRole('combobox',{name:'Task status',exact:true})).toHaveValue('open');
 await page.getByRole('button',{name:'Clear search',exact:true}).click();await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('open work tasks due today');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();await expect(page.getByText('No matching saved titles. Try another word or filter.',{exact:true})).toBeVisible();expect(reads).toBe(2);
 await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('find everything except private records');await page.getByRole('button',{name:'Interpret search',exact:true}).click();await expect(page.locator('#private-search-intent-status')).toContainText('could not be interpreted');expect(reads).toBe(2);await page.getByRole('button',{name:'Cancel interpreted search',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('Calendar day schedule preserves its month and opens protected details only on selection',async({page})=>{
 await page.goto('/dev-calendar.html');await page.getByRole('button',{name:'Add a workspace event',exact:true}).click();await page.getByLabel('Event title',{exact:true}).fill('Fictional drawer detail category: Work');await page.getByRole('button',{name:'Interpret title details',exact:true}).click();await expect(page.getByLabel('Event title',{exact:true})).toHaveValue('Fictional drawer detail');await expect(page.getByLabel('Calendar category (optional)',{exact:true})).toHaveValue('Work');await page.getByLabel('Event location (optional)',{exact:true}).fill('Fictional room');await page.getByLabel('Event details (optional)',{exact:true}).fill('Exact fictional detail\n<literal> second line');const day=await page.getByLabel('Event date',{exact:true}).inputValue();await page.getByRole('button',{name:'Review event creation',exact:true}).click();await page.getByRole('button',{name:'Approve event creation',exact:true}).click();const from=await page.locator('[name="search-dateFrom"]').inputValue(),through=await page.locator('[name="search-dateTo"]').inputValue();let reads=0,details=0;page.on('request',r=>{if(r.url().endsWith('/calendar-day/list'))reads++;if(r.url().endsWith('/calendar-day/read'))details++;});await page.locator('[data-private-calendar-day="'+day+'"]').click();const drawer=page.locator('#private-calendar-day-panel');await expect(drawer.getByText('Fictional drawer detail',{exact:true})).toBeVisible();await expect(drawer.getByText('Manual calendar · Work',{exact:true})).toBeVisible();await expect(drawer.getByText('Exact fictional detail\n<literal> second line',{exact:true})).toHaveCount(0);expect(reads).toBe(1);expect(details).toBe(0);await expect(page.locator('[name="search-dateFrom"]')).toHaveValue(from);await expect(page.locator('[name="search-dateTo"]')).toHaveValue(through);await drawer.getByRole('button',{name:'Open schedule event: Fictional drawer detail',exact:true}).click();await expect(drawer.locator('#private-calendar-day-details').getByText('Manual calendar · Work',{exact:true})).toBeVisible();await expect(drawer.getByLabel('Schedule event details',{exact:true})).toHaveText('Exact fictional detail\n<literal> second line');expect(details).toBe(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await drawer.getByRole('button',{name:'Close event details',exact:true}).click();await expect(drawer.getByRole('button',{name:'Open schedule event: Fictional drawer detail',exact:true})).toBeFocused();await drawer.getByRole('button',{name:'Close day schedule',exact:true}).click();await expect(drawer).toHaveCount(0);await expect(page.locator('[name="search-dateFrom"]')).toHaveValue(from);await page.locator('.private-month-grid').getByRole('button',{name:/, 0 matching events$/}).first().click();await expect(drawer).toContainText('No matching saved events were verified for this date.');await drawer.getByRole('button',{name:'Close day schedule',exact:true}).click();
});
test('calendar favorite hands off a filtered day to one original and returns focus to its date',async({page})=>{
 page.setDefaultTimeout(7000);
 await page.goto('/dev-calendar.html');
 const grid=page.locator('.private-month-grid');
 const search=page.locator('#private-title-search');
 await search.locator('[name="search-query"]').fill('Fictional check-in');
 await search.locator('[name="search-eventKind"]').selectOption('timed');
 await search.locator('[name="search-query"]').press('Enter');
 await expect(grid).toContainText('Fictional check-in');
 const date=grid.getByRole('button',{name:/Fictional check-in/}).first();
 const range=await search.locator('[name="search-dateFrom"],[name="search-dateTo"]').evaluateAll(fields=>fields.map(field=>field.value));
 const selectedDate=await date.getAttribute('data-private-calendar-day');
 await test.step('Open the filtered Calendar day',async()=>{await date.click();});
 const drawer=page.locator('#private-calendar-day-panel');
 await drawer.getByRole('button',{name:'Open schedule event: Fictional check-in',exact:true}).click();
 await test.step('Open the selected event’s Favorites editor',async()=>{await drawer.getByRole('button',{name:'Manage event favorite'}).click();});
 await page.getByLabel('Save this event in Favorites').check();
 await page.getByRole('button',{name:'Review favorite event change'}).click();
 await test.step('Save the event favorite',async()=>{await page.getByRole('button',{name:'Approve favorite event change'}).click();});
 const list=page.getByRole('region',{name:'Favorite events'});
 const title='Fictional check-in',original=page.locator('[aria-labelledby="private-event-details-title"]');
 await page.route('**/favorites/events-open',route=>route.fulfill({json:{readOnly:true,title:'Unverified'}}),{times:1});
 await test.step('Reject invalid favorite details while keeping the calendar day open',async()=>{
  await list.getByRole('button',{name:title,exact:true}).click();
  await expect(page.getByRole('alert').filter({hasText:'Event details could not be verified'})).toBeVisible();
  await expect(drawer.getByRole('heading',{name:title,exact:true})).toBeVisible();
  await expect(original).toHaveCount(0);
 });
 await test.step('Reopen the saved favorite and hand off to the original event',async()=>{
  const favorite=list.getByRole('button',{name:title,exact:true});
  const viewFavorites=page.getByRole('button',{name:'View favorite events',exact:true});
  // The Calendar day drawer remains open during the keyboard handoff.
  if(!await viewFavorites.isVisible())await page.getByRole('button',{name:'Favorites',exact:true}).press('Enter');
  await viewFavorites.press('Enter');
  await favorite.press('Enter');
  await expect(original.getByRole('heading',{name:title,exact:true})).toBeFocused();
 });
 await expect(drawer).toHaveCount(0);
 await expect(original.getByRole('heading',{name:title,exact:true})).toBeFocused();
 await expect(drawer).toHaveCount(0);
 await expect(original.getByRole('button',{name:/edit this event|change event color/i})).toHaveCount(0);
 await test.step('Close the original event',async()=>{await original.getByRole('button',{name:'Close event',exact:true}).click();});
 await expect(grid.locator('[data-private-calendar-day="'+selectedDate+'"]')).toBeFocused();
 await expect(search.locator('[name="search-query"]')).toHaveValue(title);
 await expect(search.locator('[name="search-eventKind"]')).toHaveValue('timed');
 expect(await search.locator('[name="search-dateFrom"],[name="search-dateTo"]').evaluateAll(fields=>fields.map(field=>field.value))).toEqual(range);
});
test('Favorites widget opens a saved original and updates after its removal',async({page,isMobile})=>{
 await page.goto('/dev-notes.html');
 const note='Fictional planning note';
 await page.locator('li').filter({has:page.getByText(note,{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();
 const original=page.locator('[aria-labelledby="private-note-title"]');
 await expect(original.getByRole('heading',{name:note})).toBeVisible();
 await original.getByRole('button',{name:'Manage note favorite'}).click();
 await page.getByLabel('Save this note in Favorites').check();
 await page.getByRole('button',{name:'Review favorite note change'}).click();
 await page.getByRole('button',{name:'Approve favorite note change'}).click();
 await expect(page.getByRole('button',{name:note,exact:true})).toBeVisible();
 await page.goto('/dev-curation.html');
 await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();
 const settings=page.getByRole('region',{name:'The Curation layout settings'});
 await settings.getByLabel('Screen layout').selectOption(isMobile?'phone':'desktop');
 await settings.getByLabel('Widget type').selectOption('favorites');
 await settings.getByRole('button',{name:'Add widget',exact:true}).click();
 await settings.getByRole('button',{name:'Review widget layout'}).click();
 await settings.getByRole('button',{name:'Approve widget layout save'}).click();
 const widget=page.getByRole('article',{name:'Favorites',exact:true});
 await widget.getByRole('button',{name:note,exact:true}).click();
 await expect(original.getByRole('heading',{name:note})).toBeVisible();
 await original.getByRole('button',{name:'Manage note favorite'}).click();
 await page.getByLabel('Save this note in Favorites').uncheck();
 await page.getByRole('button',{name:'Review favorite note change'}).click();
 await expect(widget.getByRole('button',{name:note,exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Approve favorite note change'}).click();
 await expect(widget).toContainText('No favorites in this view.');
 await page.reload();await expect(widget).toContainText('No favorites in this view.');
});
test('reviewed Calendar dots persist without hiding records from the schedule list',async({page})=>{
 await page.goto('/dev-calendar.html');const grid=page.locator('.private-month-grid');await expect(grid).toContainText('Fictional check-in');await page.getByRole('button',{name:'Customize Calendar display',exact:true}).click();await page.getByLabel('Month event display',{exact:true}).selectOption('dots');await page.getByRole('button',{name:'Review Calendar display',exact:true}).click();await expect(page.getByRole('button',{name:'Approve Calendar display',exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve Calendar display',exact:true}).click();await expect(grid).not.toContainText('Fictional check-in');await expect(grid.locator('.private-calendar-event-dot').first()).toBeVisible();expect(await grid.getByRole('button').evaluateAll(rows=>rows.every(row=>!row.getAttribute('aria-label').includes('Fictional')))).toBe(true);await expect(page.getByText('Fictional check-in',{exact:true})).toBeVisible();
 await page.reload();await expect(grid).not.toContainText('Fictional check-in');await page.getByRole('button',{name:'Customize Calendar display',exact:true}).click();await expect(page.getByLabel('Month event display',{exact:true})).toHaveValue('dots');await page.getByLabel('Month event display',{exact:true}).selectOption('details');await page.getByRole('button',{name:'Review Calendar display',exact:true}).click();await page.getByRole('button',{name:'Approve Calendar display',exact:true}).click();await expect(grid).toContainText('Fictional check-in');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('reviewed narrative preferences persist without exposing hidden sections or changing theme',async({page})=>{
 const body=page.locator('body');
 await expect(page.locator('#private-brief-narrative')).toContainText('saved');
 await expect(body).toHaveAttribute('data-theme','coastal');
 const beforeTheme=await body.getAttribute('data-theme');
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByLabel('Brief length',{exact:true}).selectOption('detailed');await page.getByLabel('Brief detail',{exact:true}).selectOption('titles');await page.getByLabel('Brief tone',{exact:true}).selectOption('professional');await page.getByLabel('Notes',{exact:true}).selectOption('hidden');await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await expect(page.locator('[aria-labelledby="private-brief-layout-review-title"]')).toContainText('Professional');await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 const summary=page.locator('#private-brief-narrative');await expect(summary).toContainText('Fictional plan for today');await expect(summary).not.toContainText('Fictional planning note');await expect(summary).toContainText('supporting records');await expect(page.locator('body')).toHaveAttribute('data-theme',beforeTheme);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.reload();await expect(summary).toContainText('Fictional plan for today');
 await expect(summary).not.toContainText(/saved notes?\s+(is|are) included/);
 await expect(page.locator('body')).toHaveAttribute('data-theme',beforeTheme);
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await expect(page.getByLabel('Brief tone',{exact:true})).toHaveValue('professional');await expect(page.getByLabel('Brief length',{exact:true})).toHaveValue('detailed');await expect(page.getByLabel('Brief detail',{exact:true})).toHaveValue('titles');await page.getByRole('button',{name:'Reset layout to defaults',exact:true}).click();await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();await expect(summary).not.toContainText('Fictional plan for today');await expect(page.getByText('Fictional planning note',{exact:true})).toBeVisible();
});
test('saved strip and detailed week navigate current records and preserve reviewed date preferences',async({page})=>{
 let weekReads=0;page.on('request',request=>{if(request.url().endsWith('/brief-week'))weekReads++;});const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const anchor=await date.inputValue();
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByLabel('Date view',{exact:true}).selectOption('strip');await page.getByLabel('Date range',{exact:true}).selectOption('calendar');await page.getByLabel('Week starts on',{exact:true}).selectOption('1');await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Seven-day strip',exact:true})).toBeVisible();await expect(page.locator('[data-private-brief-day]')).toHaveCount(7);expect(weekReads).toBe(0);const days=await page.locator('[data-private-brief-day]').evaluateAll(rows=>rows.map(row=>row.dataset.privateBriefDay));expect(new Date(days[0]+'T00:00:00Z').getUTCDay()).toBe(1);expect(days).toContain(anchor);
 const otherDay=days.find(day=>day!==anchor);await page.getByRole('button',{name:'Show Daily Brief for '+otherDay,exact:true}).click();await expect(page.getByLabel('Brief date',{exact:true})).toHaveValue(otherDay);expect(weekReads).toBe(0);
 await page.getByRole('button',{name:'Today',exact:true}).click();await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByLabel('Date view',{exact:true}).selectOption('week');await page.getByLabel('Date range',{exact:true}).selectOption('rolling');await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Detailed week',exact:true})).toBeVisible();await expect(page.locator('#private-brief-week')).toContainText('Fictional plan for today');await expect(page.locator('#private-brief-week')).toContainText('Fictional check-in');await expect(page.locator('#private-brief-week')).toContainText('current');expect(weekReads).toBe(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.reload();await expect(page.getByRole('heading',{name:'Detailed week',exact:true})).toBeVisible();expect(weekReads).toBe(2);await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await expect(page.getByLabel('Date view',{exact:true})).toHaveValue('week');await expect(page.getByLabel('Date range',{exact:true})).toHaveValue('rolling');await expect(page.getByLabel('Week starts on',{exact:true})).toHaveValue('1');await page.getByLabel('Due tasks',{exact:true}).selectOption('hidden');await page.getByLabel('Today’s events',{exact:true}).selectOption('hidden');await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();await expect(page.locator('#private-brief-week')).not.toContainText('Fictional plan for today');await expect(page.locator('#private-brief-week')).not.toContainText('Fictional check-in');expect(weekReads).toBe(2);
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();await page.getByRole('button',{name:'Reset layout to defaults',exact:true}).click();await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();await expect(page.locator('#private-brief-week')).toHaveCount(0);expect(weekReads).toBe(2);
 await page.reload();
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();
 await expect(page.getByLabel('Date view',{exact:true})).toHaveValue('single');
 await expect(page.locator('#private-brief-week')).toHaveCount(0);
 expect(weekReads).toBe(2);
});
test('Daily Brief uses current canonical projects with honest counts and selected details only',async({page})=>{
 // The sign-in fixture can render Sign out before the initial Brief finishes loading.
 await expect(page.locator('#private-project-overview')).toContainText('not a historical snapshot');
 let overviews=0,details=0;page.on('request',request=>{if(request.url().endsWith('/projects/overview'))overviews++;if(request.url().endsWith('/search/project-read'))details++;});
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();
 for(const [title,status]of [['Fictional open Brief project','Active'],['Fictional completed Brief project','Completed']]){await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByLabel('Project details',{exact:true}).fill('Fictional protected project\n<literal>');await page.getByLabel('Project status',{exact:true}).selectOption(status);await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();}
 expect(overviews).toBe(0);await page.goto('/dev-dashboard.html');const overview=page.locator('#private-project-overview');await expect(overview.getByText('1 open · 1 completed',{exact:true})).toBeVisible();await expect(overview.getByText('Fictional open Brief project',{exact:true})).toBeVisible();await expect(overview.getByText('Fictional completed Brief project',{exact:true})).toHaveCount(0);await expect(overview).toContainText('not a historical snapshot');expect(overviews).toBe(1);expect(details).toBe(0);
 await overview.getByRole('button',{name:'Open project',exact:true}).click();await expect(page.locator('#private-search-project-title')).toHaveText('Fictional open Brief project');await expect(page.getByText('Fictional protected project\n<literal>',{exact:true})).toBeVisible();expect(details).toBe(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(overview).toHaveCount(0);await expect(page.locator('#private-search-project-title')).toHaveCount(0);
});
test('a pending project save stays guarded across offline state and never automatically creates a second project',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional pending project');await page.getByRole('button',{name:'Review project',exact:true}).click();
 let release;const gate=new Promise(resolve=>{release=resolve;});let saves=0;await page.route('**/auth/workspace/projects/save',async route=>{saves++;await gate;await route.continue();});
 try{await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect.poll(()=>saves).toBe(1);await page.evaluate(()=>window.dispatchEvent(new Event('offline')));await expect(page.getByRole('textbox',{name:'Retained project draft',exact:true})).toHaveValue(/Fictional pending project/);await expect(page.getByRole('button',{name:'Discard draft and fetch projects',exact:true})).toBeDisabled();release();await expect(page.getByRole('button',{name:'Discard draft and fetch projects',exact:true})).toBeEnabled();await expect(page.getByRole('button',{name:'Approve project save',exact:true})).toHaveCount(0);expect(saves).toBe(1);
 await page.getByRole('button',{name:'Discard draft and fetch projects',exact:true}).click();await expect(page.getByText('1 private project(s)',{exact:true})).toBeVisible();expect(saves).toBe(1);
 }finally{release();}
});
test('saved task shortcuts retain create rename remove restore and run workflows with guarded saves',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Name this search',exact:true}).click();await page.getByLabel('Search name',{exact:true}).fill('Fictional guarded shortcut');await page.getByRole('button',{name:'Review shortcut',exact:true}).click();await page.getByRole('button',{name:'Approve saving this search',exact:true}).click();await expect(page.getByText('Search saved.',{exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Saved searches',exact:true}).click();await page.getByRole('button',{name:'Rename',exact:true}).click();await page.getByLabel('Search name',{exact:true}).fill('Fictional renamed shortcut');await page.getByRole('button',{name:'Review shortcut',exact:true}).click();await page.getByRole('button',{name:'Approve renaming this search',exact:true}).click();await page.getByRole('button',{name:'Saved searches',exact:true}).click();
 const shortcuts=page.locator('[aria-labelledby="private-saved-searches-title"]');
 await shortcuts.getByRole('button',{name:'View versions',exact:true}).click();
 await page.getByRole('button',{name:'Open earlier shortcut',exact:true}).click();
 const prior=page.getByRole('article',{name:'Earlier shortcut version'});
 await expect(prior.getByRole('heading',{name:'Fictional guarded shortcut',exact:true})).toBeVisible();
 await expect(prior).toContainText('All task titles');
 await prior.getByRole('button',{name:'Run search with earlier filters',exact:true}).click();
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
 await expect(prior).toHaveCount(0);
 await page.getByRole('button',{name:'Saved searches',exact:true}).click();
 await expect(shortcuts.getByText('Fictional renamed shortcut',{exact:true})).toBeVisible();
 await page.locator('[aria-labelledby="private-saved-searches-title"]').getByRole('button',{name:'Review removal',exact:true}).click();await page.getByRole('button',{name:'Approve shortcut removal',exact:true}).click();
 await page.getByRole('button',{name:'Undo shortcut removal',exact:true}).click();
 const restore=page.locator('[aria-labelledby="private-saved-search-review-title"]');
 await expect(restore).toContainText('Fictional renamed shortcut');
 await restore.getByRole('button',{name:'Approve shortcut restoration',exact:true}).click();
 await page.getByRole('button',{name:'Saved searches',exact:true}).click();
 await expect(shortcuts.getByText('Fictional renamed shortcut',{exact:true})).toBeVisible();
 await shortcuts.getByRole('button',{name:'Review removal',exact:true}).click();
 await page.getByRole('button',{name:'Approve shortcut removal',exact:true}).click();
 await page.getByRole('button',{name:'Saved searches',exact:true}).click();await page.getByRole('button',{name:'Removed saved searches',exact:true}).click();await page.getByRole('button',{name:'Review restoration',exact:true}).click();await page.getByRole('button',{name:'Approve shortcut restoration',exact:true}).click();await page.getByRole('button',{name:'Saved searches',exact:true}).click();await expect(page.getByText('Fictional renamed shortcut',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Run search',exact:true}).click();await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Name this search',exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('universal project search keeps details on demand and clears them on empty search and sign-out',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional searchable <project>');await page.getByLabel('Project details',{exact:true}).fill('Exact fictional text\n<script>literal</script>');await page.getByLabel('Project status',{exact:true}).selectOption('Active');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();
 await page.goto('/dev-dashboard.html');await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('searchable');await page.getByRole('combobox',{name:'Record type',exact:true}).selectOption('project');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();await expect(page.locator('[aria-labelledby="private-search-results-title"]').getByRole('button',{name:'Open project',exact:true})).toHaveCount(1);await expect(page.getByText('Exact fictional text\n<script>literal</script>',{exact:true})).toHaveCount(0);await page.locator('[aria-labelledby="private-search-results-title"]').getByRole('button',{name:'Open project',exact:true}).click();await expect(page.locator('#private-search-project-title')).toHaveText('Fictional searchable <project>');await expect(page.getByText('Exact fictional text\n<script>literal</script>',{exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'Close project details',exact:true}).click();await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('no fictional match');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();await expect(page.getByText('No matching saved titles. Try another word or filter.',{exact:true})).toBeVisible();await expect(page.locator('#private-search-project-title')).toHaveCount(0);
 await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('searchable');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();await page.locator('[aria-labelledby="private-search-results-title"]').getByRole('button',{name:'Open project',exact:true}).click();await expect(page.locator('#private-search-project-title')).toBeVisible();await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.locator('#private-search-project-title')).toHaveCount(0);await expect(page.getByText('Exact fictional text\n<script>literal</script>',{exact:true})).toHaveCount(0);
});
test('sign-out clears private views and a narrow screen has no horizontal overflow',async({page})=>{
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByText('Fictional plan for today',{exact:true})).toHaveCount(0);
 const response=await page.request.get('/auth/workspace/brief');expect([401,403]).toContain(response.status());
});
test('unverified recovery replies cannot expose removed titles or approve writes',async({page})=>{
 let saves=0;page.on('request',request=>{if(request.url().endsWith('/records/save'))saves++;});
 await page.route('**/auth/workspace/records/deleted',route=>route.fulfill({json:{retentionDays:90,offset:0,limit:50,matchCount:1,expiresAt:Date.now()+600000,records:[{title:'Fictional unverified removed title',type:'note',section:'Personal Life',recordToken:'t'.repeat(43),deletedAt:new Date().toISOString()}]}}));
 await page.getByRole('button',{name:'Recently Deleted',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Removed items could not be verified.');
 await expect(page.getByText('Fictional unverified removed title',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Review restore',exact:true})).toHaveCount(0);
 await page.unroute('**/auth/workspace/records/deleted');
 await page.getByRole('button',{name:'Recently Deleted',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Recently Deleted',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Close removed items',exact:true}).click();
 await page.route('**/auth/workspace/records/review',route=>route.fulfill({json:{retentionDays:90,title:'Fictional unverified review',type:'note',section:'Calendar',restoring:false,reviewId:'r'.repeat(43),expiresAt:Date.now()+60000}}));
 await page.locator('li').filter({has:page.getByText('Fictional planning note',{exact:true})}).getByRole('button',{name:'Review removal',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('Item review could not be verified.');
 await expect(page.getByText('Fictional unverified review',{exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Approve removal',exact:true})).toHaveCount(0);
 expect(saves).toBe(0);
});
test('task creation needs review and approval, then completion needs another review',async({page},info)=>{
 const title='Fictional browser task '+info.project.name;let saves=0;page.on('request',r=>{if(r.url().endsWith('/tasks/create-save'))saves++;});
 await page.locator('#private-task-new').click();await page.locator('[name="create-title"]').fill(title);await page.locator('[name="create-day"]').fill('');await page.locator('[name="create-description"]').fill('Fictional browser description');await page.locator('[name="create-subtaskText"]').fill('Fictional first step\nFictional second step');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();await expect(page.getByRole('heading',{name:'Create this private task?',exact:true})).toBeVisible();expect(saves).toBe(0);
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);expect(saves).toBe(1);
 await page.goto('/dev-tasks.html');const row=page.locator('li').filter({has:page.getByText(title,{exact:true})});await expect(row).toHaveCount(1);await row.getByRole('button',{name:'Review completion',exact:true}).click();await expect(page.getByRole('button',{name:'Approve completion',exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve completion',exact:true}).click();await expect(page.getByRole('button',{name:'Approve completion',exact:true})).toHaveCount(0);
});
test('note creation preserves literal markup and multiline text after approval',async({page},info)=>{
 const title='Fictional browser note '+info.project.name,body='Fictional line one\n<script>window.fixtureScriptRan=true</script>\nFictional line three';let saves=0;page.on('request',r=>{if(r.url().endsWith('/notes/create-save'))saves++;});
 await page.locator('#private-note-new').click();await page.getByLabel('Note title',{exact:true}).fill(title);await page.getByRole('textbox',{name:'Note text',exact:true}).fill(body);await page.getByRole('button',{name:'Review new note',exact:true}).click();await expect(page.getByLabel('Reviewed note text')).toContainText('<script>');expect(saves).toBe(0);await page.getByRole('button',{name:'Approve note creation',exact:true}).click();await expect(page.locator('#private-note-editor')).toHaveCount(0);expect(saves).toBe(1);expect(await page.evaluate(()=>typeof window.fixtureScriptRan)).toBe('undefined');
 await page.goto('/dev-notes.html');await expect(page.getByText(title,{exact:true})).toBeVisible();
});
test('all-day calendar event is reviewed before being saved',async({page},info)=>{
 const title='Fictional browser event '+info.project.name;let saves=0;page.on('request',r=>{if(r.url().endsWith('/events/create-save'))saves++;});
 await page.locator('#private-event-new').click();await page.locator('[name="create-title"]').fill(title);await page.locator('[name="create-all_day"]').check();await page.getByRole('button',{name:'Review event creation',exact:true}).click();await expect(page.getByRole('heading',{name:'Create this workspace event?',exact:true})).toBeVisible();await expect(page.getByRole('region',{name:'Create this workspace event?',exact:true})).toContainText('Calendar destination Private workspace');expect(saves).toBe(0);await page.getByRole('button',{name:'Approve event creation',exact:true}).click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);expect(saves).toBe(1);await expect(page.getByText(title,{exact:true})).toBeVisible();
});
test('saved source panels read only when manually opened and clear on hide',async({page})=>{
 const reads=[];page.on('request',r=>{if(/\/auth\/workspace\/(saved-mail|saved-finance-accounts|saved-finance-transactions)$/.test(r.url()))reads.push(new URL(r.url()).pathname);});
 expect(reads).toEqual([]);await page.getByRole('button',{name:'View saved transactions',exact:true}).click();await expect(page.getByText('No saved copies on this page.',{exact:true})).toBeVisible();expect(reads).toEqual(['/auth/workspace/saved-finance-transactions']);await page.getByRole('button',{name:'Hide saved transactions',exact:true}).click();await expect(page.getByText('Saved transactions have not been opened.',{exact:true})).toBeVisible();
});

test('Daily Brief links opened finance copies and pending event review',async({page})=>{
 const summary=page.locator('#private-brief-narrative');
 const account=summary.getByRole('link',{name:'View saved financial accounts',exact:true});
 const transaction=summary.getByRole('link',{name:'View saved financial transactions',exact:true});
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const selectedDay=await date.inputValue();
 await page.clock.install();
 let accountReads=0,transactionReads=0;
 const snapshot=(lifetime=120000)=>({readOnly:true,snapshot:true,providerRead:false,currency:'USD',
  checkedAt:new Date().toISOString(),expiresAt:Date.now()+lifetime});
 await page.route('**/auth/workspace/saved-finance-accounts',route=>{
  accountReads++;
  return route.fulfill({json:{...snapshot(60000),source:'Saved Chase account copies',limit:10,
   accounts:[{name:'Fictional checking',type:'depository',subtype:'checking',currentMinor:123456,availableMinor:null,savedAt:new Date().toISOString()}]}});
 });
 await page.route('**/auth/workspace/saved-finance-transactions',route=>{
  transactionReads++;
  return route.fulfill({json:{...snapshot(),source:'Saved Chase transaction copies',limit:20,offset:0,hasMore:false,browseLimitReached:false,
   transactions:[{name:'Fictional purchase',merchant:'Fictional merchant',date:selectedDay,amountMinor:123456,direction:'outflow',pending:false,savedAt:new Date().toISOString()}]}});
 });
 await expect(account).toHaveCount(0);
 await expect(transaction).toHaveCount(0);
 await page.getByRole('button',{name:'View saved accounts',exact:true}).click();
 await expect(account).toHaveAttribute('href','#private-saved-finance-panel');
 await account.click();
 await expect(page.getByText('Fictional checking',{exact:true})).toBeVisible();
 expect(accountReads).toBe(1);
 expect(transactionReads).toBe(0);
 await page.getByRole('button',{name:'View saved transactions',exact:true}).click();
 await expect(transaction).toHaveAttribute('href','#private-saved-transactions-panel');
 await transaction.click();
 await expect(page.getByText('Fictional purchase',{exact:true})).toBeVisible();
 await expect(summary).not.toContainText(/Fictional checking|Fictional purchase|1,234/);
 expect(transactionReads).toBe(1);
 await page.clock.fastForward(61000);
 await expect(page.locator('#private-finance-status')).toContainText('account view expired');
 await expect(account).toHaveCount(0);
 await expect(transaction).toBeVisible();
 await expect(date).toHaveValue(selectedDay);
 expect(accountReads).toBe(1);
 expect(transactionReads).toBe(1);
 await page.getByRole('button',{name:'Hide saved transactions',exact:true}).click();
 await expect(transaction).toHaveCount(0);
 const approvals=page.getByRole('region',{name:'Pending Approvals',exact:true});
 await expect(approvals).toHaveCount(0);
 await page.locator('#private-event-new').click();
 await page.locator('[name="create-title"]').fill('Fictional event awaiting approval');
 await page.locator('[name="create-all_day"]').check();
 await page.getByRole('button',{name:'Review event creation',exact:true}).click();
 const review=approvals.getByRole('link',{name:'Review event changes',exact:true});
 await expect(review).toHaveAttribute('href','#private-task-create-title');
 await review.click();
 await expect(page.getByRole('heading',{name:'Create this workspace event?',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Approve event creation',exact:true}).click();
 await expect(approvals).toHaveCount(0);
});

test('Daily Brief opens the exact saved Work shift from its selected date',async({page})=>{
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const today=await date.inputValue();
 const day=new Date(Date.parse(today+'T00:00:00Z')+86400000).toISOString().slice(0,10);
 const title='Fictional opening shift';
 await date.fill(day);
 await page.getByRole('button',{name:'Show date',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Workspace events on '+day,exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Add a workspace event',exact:true}).click();
 await page.getByLabel('Event title',{exact:true}).fill(title);
 await page.getByLabel('Event date',{exact:true}).fill(day);
 await page.getByLabel('Calendar category (optional)',{exact:true}).fill('Work Shift');
 await page.getByLabel('Event location (optional)',{exact:true}).fill('Fictional staff entrance');
 await page.getByRole('button',{name:'Review event creation',exact:true}).click();
 await page.getByRole('button',{name:'Approve event creation',exact:true}).click();
 await expect(page.getByText('Workspace event created and checked.',{exact:true})).toBeVisible();
 await expect(date).toHaveValue(day);
 const row=page.locator('[data-private-brief-section="eventsToday"]').getByRole('listitem').filter({
  has:page.getByText(title,{exact:true}),
 });
 await expect(row).toHaveCount(1);
 await expect(row).toContainText('Work shift');
 await expect(row).not.toContainText('Fictional staff entrance');
 await row.getByRole('button',{name:'Open event',exact:true}).click();
 await expect(page.getByRole('region',{name:title,exact:true})).toContainText('Fictional staff entrance');
});

test('Daily Brief links selected-date saved email and clears it when hidden',async({page})=>{
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const day=await date.inputValue();
 await page.clock.install();
 await page.route('**/auth/workspace/school/overview',route=>route.fulfill({status:503,json:{error:'Fictional School source unavailable'}}));
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();
 await page.getByLabel('School',{exact:true}).selectOption('expanded');
 await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();
 await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 const summary=page.locator('#private-brief-narrative');
 const mail=page.locator('#private-saved-mail-panel');
 const fact=summary.getByRole('link',{name:'View saved email',exact:true});
 let reads=0;
 await page.route('**/auth/workspace/saved-mail',route=>{
  reads++;
  const now=Date.now();
  return route.fulfill({json:{
   source:'Saved Gmail copies',readOnly:true,snapshot:true,providerRead:false,bodyRead:false,
   limit:5,offset:0,hasMore:false,browseLimitReached:false,checkedAt:new Date(now).toISOString(),
   expiresAt:now+60000,records:[
    {subject:'Fictional summary test email',sender:'fictional@example.test',
     receivedAt:day+'T15:00:00Z',savedAt:new Date(now).toISOString()},
   ],
  }});
 });
 await expect(summary).toContainText('Saved School information is unavailable.');
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
 await expect(fact).toHaveCount(0);
 expect(reads).toBe(0);
 await mail.getByRole('button',{name:'View saved email',exact:true}).click();
 await expect(summary).toContainText('1 saved email copy on the open page arrived on '+day);
 await expect(summary).not.toContainText('Fictional summary test email');
 await expect(fact).toHaveAttribute('href','#private-saved-mail-panel');
 await fact.click();
 await expect(mail.getByText('Fictional summary test email',{exact:true})).toBeVisible();
 await mail.getByRole('button',{name:'Hide saved email',exact:true}).click();
 await expect(fact).toHaveCount(0);
 expect(reads).toBe(1);
 await mail.getByRole('button',{name:'View saved email',exact:true}).click();
 await expect(fact).toBeVisible();
 await page.clock.fastForward(61000);
 await expect(mail).toContainText('This temporary preview expired.');
 await expect(fact).toHaveCount(0);
 await expect(summary).toContainText('Saved School information is unavailable.');
 await expect(date).toHaveValue(day);
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
 expect(reads).toBe(2);
});

test('task edits preserve checklist state and remain unchanged until approval',async({page})=>{
 const row=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await row.getByRole('button',{name:'Edit task',exact:true}).click();
 await expect(page.locator('[name="create-subtask-0"]')).toBeChecked();await expect(page.locator('[name="create-subtask-1"]')).not.toBeChecked();await page.locator('[name="create-title"]').fill('Fictional edited task');await page.locator('[name="create-description"]').fill('Fictional edited details');await page.locator('[name="create-priority"]').selectOption('High');await page.locator('[name="create-subtask-title-1"]').fill('Fictional renamed next step');
 let saves=0;page.on('request',r=>{if(r.url().endsWith('/tasks/edit-save'))saves++;});await page.getByRole('button',{name:'Review task changes',exact:true}).click();await expect(page.getByRole('heading',{name:'Save these task changes?',exact:true})).toBeVisible();expect(saves).toBe(0);await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);expect(saves).toBe(1);
 const changed=page.locator('li').filter({has:page.getByText('Fictional edited task',{exact:true})});await changed.getByRole('button',{name:'Open task',exact:true}).click();const detail=page.getByRole('region',{name:'Fictional edited task',exact:true});await expect(detail.getByText('Fictional edited details',{exact:true})).toBeVisible();await expect(detail).toContainText('1 of 2 displayed steps complete');await expect(detail).toContainText('Fictional renamed next step');await expect(detail).toContainText('Priority: High');
});
test('edited notes survive reviewed removal and restore with their exact text',async({page})=>{
 await page.locator('li').filter({has:page.getByText('Fictional planning note',{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();await page.getByRole('button',{name:'Edit note',exact:true}).click();const body='Fictional changed note\nSecond line <b>literal</b>';await page.getByLabel('Note title',{exact:true}).fill('Fictional recovered note');await page.getByRole('textbox',{name:'Note text',exact:true}).fill(body);await page.getByRole('button',{name:'Review note changes',exact:true}).click();await page.getByRole('button',{name:'Approve note save',exact:true}).click();await expect(page.locator('#private-note-editor')).toHaveCount(0);
 const row=page.locator('li').filter({has:page.getByText('Fictional recovered note',{exact:true})});await row.getByRole('button',{name:'Review removal',exact:true}).click();await expect(page.getByRole('button',{name:'Approve removal',exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve removal',exact:true}).click();await expect(page.getByText('Fictional recovered note',{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Recently Deleted',exact:true}).click();await page.locator('li').filter({has:page.getByText('Fictional recovered note',{exact:true})}).getByRole('button',{name:'Review restore',exact:true}).click();await page.getByRole('button',{name:'Approve restore',exact:true}).click();await page.locator('li').filter({has:page.getByText('Fictional recovered note',{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();await expect(page.getByLabel('Saved note text')).toHaveText(body);
});
test('calendar editing preserves location and details while converting to an all-day range',async({page})=>{
 await page.locator('li').filter({has:page.getByText('Fictional check-in',{exact:true})}).getByRole('button',{name:'Edit event',exact:true}).click();const day=await page.locator('[name="create-day"]').inputValue(),last=new Date(Date.parse(day+'T12:00:00Z')+2*86400000).toISOString().slice(0,10);await page.locator('[name="create-title"]').fill('Fictional three-day event');await page.locator('[name="create-location"]').fill('Fictional room');await page.locator('[name="create-description"]').fill('Fictional event details');await page.locator('[name="create-all_day"]').check();await page.locator('[name="create-end_day"]').fill(last);await page.getByRole('button',{name:'Review event changes',exact:true}).click();await page.getByRole('button',{name:'Approve event changes',exact:true}).click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);await page.locator('li').filter({has:page.getByText('Fictional three-day event',{exact:true})}).getByRole('button',{name:'Open event',exact:true}).click();const detail=page.getByRole('region',{name:'Fictional three-day event',exact:true});await expect(detail).toContainText('Fictional room');await expect(detail.getByLabel('Workspace event details')).toHaveText('Fictional event details');await expect(detail).toContainText(last);await expect(detail).toContainText('All day');
});
test('an unconfirmed note save retains a copyable draft and prevents automatic retry',async({page})=>{
 let attempts=0;await page.route('**/auth/workspace/notes/create-save',route=>{attempts++;return route.abort('failed');});await page.locator('#private-note-new').click();await page.getByLabel('Note title',{exact:true}).fill('Fictional uncertain note');await page.getByRole('textbox',{name:'Note text',exact:true}).fill('Fictional retained draft');await page.getByRole('button',{name:'Review new note',exact:true}).click();await page.getByRole('button',{name:'Approve note creation',exact:true}).click();await expect(page.locator('#private-draft-copy')).toHaveValue('Title: Fictional uncertain note\n\nFictional retained draft');await expect(page.getByRole('button',{name:'Approve note creation',exact:true})).toHaveCount(0);await expect(page.getByRole('textbox',{name:'Note text',exact:true})).toBeDisabled();expect(attempts).toBe(1);
});

test('an outdated note review cannot overwrite another signed-in session',async({page,browser})=>{
 async function editCurrentNote(target,title,body){await target.locator('li').filter({has:target.getByText('Fictional planning note',{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();await target.getByRole('button',{name:'Edit note',exact:true}).click();await target.getByRole('textbox',{name:'Note title',exact:true}).fill(title);await target.getByRole('textbox',{name:'Note text',exact:true}).fill(body);await target.getByRole('button',{name:'Review note changes',exact:true}).click();await expect(target.getByRole('button',{name:'Approve note save',exact:true})).toBeVisible();}
 await editCurrentNote(page,'Fictional older draft','Fictional unsaved older text');const context=await browser.newContext();await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());const other=await context.newPage();
 try{await other.goto(origin+'/dev-dashboard.html');await other.getByRole('textbox',{name:'Email',exact:true}).fill('demo@example.test');await other.getByRole('textbox',{name:'Password',exact:true}).fill('fictional-only');await other.getByRole('button',{name:'Sign in',exact:true}).click();await expect(other.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();await editCurrentNote(other,'Fictional newer saved note','Fictional newer saved text');await other.getByRole('button',{name:'Approve note save',exact:true}).click();await expect(other.locator('#private-note-editor')).toHaveCount(0);
 await page.getByRole('button',{name:'Approve note save',exact:true}).click();await expect(page.locator('#private-draft-copy')).toHaveValue('Title: Fictional older draft\n\nFictional unsaved older text');await expect(page.getByRole('textbox',{name:'Note text',exact:true})).toBeDisabled();await other.reload();await other.locator('li').filter({has:other.getByText('Fictional newer saved note',{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();await expect(other.getByLabel('Saved note text')).toHaveText('Fictional newer saved text');
 }finally{if(await other.getByRole('button',{name:'Sign out',exact:true}).count())await other.getByRole('button',{name:'Sign out',exact:true}).click();await context.close();}
});


async function accessibilityIssues(page){const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze();return result.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));}
test('core pages have no automatically detected WCAG A or AA violations',async({page})=>{const issues=[];for(const path of ['/dev-dashboard.html','/dev-tasks.html','/dev-notes.html','/dev-calendar.html']){await page.goto(path);await expect(page.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();issues.push(...(await accessibilityIssues(page)).map(issue=>({path,...issue})));}expect(issues).toEqual([]);});
test('note and task editors have labelled accessible controls',async({page})=>{await page.locator('#private-note-new').click();const notes=await accessibilityIssues(page);await page.getByRole('button',{name:'Discard draft and fetch latest',exact:true}).click();await page.locator('#private-task-new').click();expect({notes,tasks:await accessibilityIssues(page)}).toEqual({notes:[],tasks:[]});});

test('all selectable themes keep readable text on the private Brief',async({page})=>{test.setTimeout(60000);await page.emulateMedia({reducedMotion:'reduce'});const issues=[];for(const palette of ['neutral','luxury','blush','coastal','earthy','executive','academia']){await page.evaluate(value=>{document.body.dataset.theme=value;},palette);issues.push(...(await accessibilityIssues(page)).map(issue=>({palette,...issue})));}expect(issues).toEqual([]);});
test('keyboard shortcuts focus search, close read-only notes and preserve unsaved editors',async({page})=>{
 const searchInput=page.locator('[name="search-query"]');await expect(searchInput).toBeEnabled();await page.keyboard.press('Control+k');await expect(searchInput).toBeFocused();await page.goto('/dev-notes.html');const row=page.locator('li').filter({has:page.getByText('Fictional planning note',{exact:true})});await row.getByRole('button',{name:'Open note',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByLabel('Saved note text')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByLabel('Saved note text')).toHaveCount(0);await expect(page.locator('h1')).toBeFocused();
 await page.locator('#private-note-new').focus();await page.keyboard.press('Enter');await expect(page.getByRole('textbox',{name:'Note title',exact:true})).toBeFocused();await page.keyboard.type('Fictional keyboard draft');await page.getByRole('textbox',{name:'Note text',exact:true}).focus();await page.keyboard.type('Fictional retained keyboard text');await page.keyboard.press('Escape');await page.keyboard.press('Control+k');await expect(page.getByRole('textbox',{name:'Note text',exact:true})).toBeFocused();await expect(page.getByRole('textbox',{name:'Note text',exact:true})).toHaveValue('Fictional retained keyboard text');await expect(page.getByRole('textbox',{name:'Note title',exact:true})).toHaveValue('Fictional keyboard draft');await page.getByRole('button',{name:'Discard draft and fetch latest',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.locator('#private-note-new')).toBeFocused();
});
test('sign-out in a second tab clears an open private note and blocks subsequent access',async({context,page})=>{
 await page.goto('/dev-notes.html');await page.locator('li').filter({has:page.getByText('Fictional planning note',{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();await expect(page.getByLabel('Saved note text')).toBeVisible();const other=await context.newPage();try{await other.goto('/dev-dashboard.html');await expect(other.getByRole('button',{name:'Sign out',exact:true})).toBeVisible();await other.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('button',{name:'Sign in',exact:true})).toBeVisible();await expect(page.getByLabel('Saved note text')).toHaveCount(0);await expect(page.getByText('Fictional planning note',{exact:true})).toHaveCount(0);expect((await page.request.get('/auth/workspace/brief')).status()).toBe(401);}finally{await other.close();}
});
test('reviewed recurring completion creates one successor and reopening history leaves it scheduled',async({page})=>{
 const title='Fictional plan for today';await page.locator('li').filter({has:page.getByText(title,{exact:true})}).getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Review recurring schedule',exact:true}).click();await expect(page.getByRole('heading',{name:'Complete and schedule the next chore?',exact:true})).toBeVisible();await expect(page.getByText(/Next due:/)).toBeVisible();await expect(page.getByRole('button',{name:'Review stopping repeat',exact:true})).toHaveCount(0);await expect(page.locator('#private-task-checklist-summary')).toContainText('1 of 2 checklist steps remain open.');expect(await accessibilityIssues(page)).toEqual([]);let saves=0;page.on('request',r=>{if(r.url().endsWith('/tasks/complete'))saves++;});expect(saves).toBe(0);await page.getByRole('button',{name:'Approve completion and next chore',exact:true}).click();await expect(page.getByText(/Chore completed\. Next occurrence due/)).toBeVisible();expect(saves).toBe(1);
 await page.goto('/dev-tasks.html');await expect(page.locator('li').filter({has:page.getByText(title,{exact:true})})).toHaveCount(1);await page.getByRole('combobox',{name:'Task status',exact:true}).selectOption('completed');await page.getByRole('button',{name:'Apply task filters',exact:true}).click();const history=page.locator('li').filter({has:page.getByText(title,{exact:true})});await expect(history).toHaveCount(1);await history.getByRole('button',{name:'Review reopening',exact:true}).click();await expect(page.getByText('The upcoming occurrence stays scheduled. This changes only this earlier occurrence and creates no additional chore.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve reopening',exact:true}).click();await page.getByRole('combobox',{name:'Task status',exact:true}).selectOption('all');await page.getByRole('button',{name:'Apply task filters',exact:true}).click();const all=page.locator('li').filter({has:page.getByText(title,{exact:true})});await expect(all).toHaveCount(2);await all.first().getByRole('button',{name:'Review completion',exact:true}).click();await expect(page.getByRole('button',{name:'Review recurring schedule',exact:true})).toHaveCount(0);await expect(page.getByText('The upcoming occurrence stays scheduled. This changes only this earlier occurrence and creates no additional chore.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve completion',exact:true}).click();await page.getByRole('combobox',{name:'Task status',exact:true}).selectOption('all');await page.getByRole('button',{name:'Apply task filters',exact:true}).click();await expect(page.locator('li').filter({has:page.getByText(title,{exact:true})})).toHaveCount(2);expect(saves).toBe(3);
});
test('cancelling a recurring review never completes the chore or creates a successor',async({page})=>{
 let saves=0;page.on('request',r=>{if(r.url().endsWith('/tasks/complete'))saves++;});await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Review recurring schedule',exact:true}).click();await expect(page.getByRole('heading',{name:'Complete and schedule the next chore?',exact:true})).toBeVisible();await page.getByRole('button',{name:'Cancel review',exact:true}).click();expect(saves).toBe(0);await page.goto('/dev-tasks.html');const source=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await expect(source).toHaveCount(1);await expect(source.getByRole('button',{name:'Review completion',exact:true})).toBeVisible();
});
async function createFictionalRecurringSuccessor(page){await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Review recurring schedule',exact:true}).click();await page.getByRole('button',{name:'Approve completion and next chore',exact:true}).click();await expect(page.getByText(/Chore completed\. Next occurrence due/)).toBeVisible();await page.goto('/dev-tasks.html');const row=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await expect(row).toHaveCount(1);return row;}
test('stopping repeat requires approval, keeps the current chore and prevents a new successor on completion',async({page})=>{
 const row=await createFictionalRecurringSuccessor(page);await row.getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Review stopping repeat',exact:true}).click();await expect(page.getByRole('heading',{name:'Stop repeating this chore?',exact:true})).toBeVisible();await expect(page.getByText('This keeps the chore, its due date, instructions and checklist. Completing it later will not create another occurrence.',{exact:true})).toBeVisible();expect(await accessibilityIssues(page)).toEqual([]);await page.getByRole('button',{name:'Approve stop repeating',exact:true}).click();await expect(page.getByText('Repeating stopped. Your chore and its due date were kept.',{exact:true})).toBeVisible();const stopped=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await expect(stopped).toHaveCount(1);await stopped.getByRole('button',{name:'Review completion',exact:true}).click();await expect(page.getByText('Repeating is stopped. This changes only this chore.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Review recurring schedule',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Approve completion',exact:true}).click();await expect(page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})})).toHaveCount(0);await page.getByRole('combobox',{name:'Task status',exact:true}).selectOption('all');await page.getByRole('button',{name:'Apply task filters',exact:true}).click();await expect(page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})})).toHaveCount(2);
});
test('cancelling stop-repeat review keeps the recurring schedule active',async({page})=>{const row=await createFictionalRecurringSuccessor(page);await row.getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Review stopping repeat',exact:true}).click();await page.getByRole('button',{name:'Cancel review',exact:true}).click();await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review completion',exact:true}).click();await expect(page.getByRole('heading',{name:'Complete and schedule the next chore?',exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Review stopping repeat',exact:true})).toBeVisible();await page.getByRole('button',{name:'Cancel review',exact:true}).click();});
test('busy calendar month counts remain complete while paging the saved-event list',async({context,page})=>{
 expect((await context.request.post('/__test/calendar-volume',{headers:{'X-CC-Fictional-Test':'calendar-volume-in-memory-only'}})).status()).toBe(204);await page.goto('/dev-calendar.html');await page.getByRole('textbox',{name:'Email',exact:true}).fill('demo@example.test');await page.getByRole('textbox',{name:'Password',exact:true}).fill('fictional-only');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('button',{name:'This month',exact:true}).click();await page.locator('[name="search-query"]').fill('Fictional volume event');await page.getByRole('button',{name:'Apply event filters',exact:true}).click();await expect(page.getByText(/Overview includes all matching saved events, across every results page/)).toBeVisible();const days=page.locator('[data-private-calendar-day]'),first=days.first(),last=days.last(),firstLabel=await first.getAttribute('aria-label'),lastLabel=await last.getAttribute('aria-label');expect(firstLabel).toContain('60 matching events');expect(lastLabel).toContain('60 matching events');await expect(last).toContainText('Fictional volume event 060');const region=page.getByRole('region',{name:'Workspace events',exact:true});await expect(region.locator('li')).toHaveCount(50);await page.getByRole('button',{name:'Next results',exact:true}).click();await expect(first).toHaveAttribute('aria-label',firstLabel);await expect(last).toHaveAttribute('aria-label',lastLabel);await expect(region.locator('li')).toHaveCount(50);await page.getByRole('button',{name:'Next results',exact:true}).click();await expect(region.locator('li')).toHaveCount(20);await expect(first).toHaveAttribute('aria-label',firstLabel);await expect(last).toHaveAttribute('aria-label',lastLabel);await expect(page.getByRole('button',{name:'Next results',exact:true})).toBeDisabled();expect(await accessibilityIssues(page)).toEqual([]);
});

test('private projects require reviewed creation and editing and show details only when opened',async({page})=>{
 const calls=[];page.on('request',r=>{if(r.url().includes('/projects/'))calls.push(new URL(r.url()).pathname);});await page.goto('/dev-tasks.html');expect(calls.filter(path=>!path.endsWith('/overview'))).toEqual([]);await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();const title='Fictional project <b>literal</b>',body='  Exact project text\n<script>window.projectRan=true</script>\n中文  ';await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByLabel('Project details',{exact:true}).fill(body);await page.getByLabel('Project area',{exact:true}).selectOption('Work');await page.getByLabel('Project status',{exact:true}).selectOption('Active');if(page.viewportSize().width<590){expect((await page.getByLabel('Project details',{exact:true}).boundingBox()).width).toBeGreaterThan(250);expect(await page.locator('.item-main').first().evaluate(el=>el.getBoundingClientRect().width)).toBeGreaterThan(250);}await expect(page.locator('#private-task-new')).toBeDisabled();await page.getByRole('button',{name:'Review project',exact:true}).click();await expect(page.getByRole('heading',{name:'Create this private project?',exact:true})).toBeVisible();expect(calls.filter(v=>v.endsWith('/save'))).toHaveLength(0);expect((await new AxeBuilder({page}).include('#private-project-editor').analyze()).violations).toEqual([]);await page.getByRole('button',{name:'Back to project draft',exact:true}).click();await expect(page.getByLabel('Project details',{exact:true})).toHaveValue(body);await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.locator('#private-project-editor')).toHaveCount(0);expect(calls.filter(v=>v.endsWith('/save'))).toHaveLength(1);await expect(page.getByText(title,{exact:true})).toBeVisible();await expect(page.getByText(body,{exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Open project',exact:true}).click();await expect(page.getByLabel('Project details',{exact:true})).toHaveValue(body);await page.getByLabel('Project status',{exact:true}).selectOption('On hold');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.locator('#private-project-editor')).toHaveCount(0);await expect(page.getByText('Work · On hold',{exact:true})).toBeVisible();expect(await page.evaluate(()=>typeof window.projectRan)).toBe('undefined');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('unconfirmed project saves retain copyable text and do not retry',async({page})=>{
 let saves=0;await page.route('**/auth/workspace/projects/save',route=>{saves++;return route.abort('failed');});await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional uncertain project');await page.getByLabel('Project details',{exact:true}).fill('Retained fictional details');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.getByLabel('Retained project draft',{exact:true})).toHaveValue('Title: Fictional uncertain project\nArea: Personal Life\nStatus: Planned\nRepeating chores: separate from progress\n\nRetained fictional details');await expect(page.getByLabel('Project details',{exact:true})).toBeDisabled();await expect(page.getByRole('button',{name:'Approve project save',exact:true})).toHaveCount(0);expect(saves).toBe(1);await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByLabel('Retained project draft',{exact:true})).toHaveCount(0);
});

test('one task links to several projects through review and new recurring chores inherit both links',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();async function create(title){await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.locator('#private-project-editor')).toHaveCount(0);}await create('Fictional project alpha');await create('Fictional project beta');let saves=0;page.on('request',r=>{if(r.url().endsWith('/projects/tasks-save'))saves++;});async function open(title){await page.locator('li').filter({has:page.getByText(title,{exact:true})}).getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.getByRole('heading',{name:'Tasks in '+title,exact:true})).toBeVisible();}await open('Fictional project alpha');await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();let task=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).filter({has:page.getByRole('button',{name:'Review linking task',exact:true})});await task.getByRole('button',{name:'Review linking task',exact:true}).click();await expect(page.getByRole('heading',{name:'Add this task to the project?',exact:true})).toBeVisible();expect(saves).toBe(0);expect((await new AxeBuilder({page}).include('[aria-labelledby="private-project-tasks-title"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(1);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await open('Fictional project beta');await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();task=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).filter({has:page.getByRole('button',{name:'Review linking task',exact:true})});await task.getByRole('button',{name:'Review linking task',exact:true}).click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(1);expect(saves).toBe(2);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await page.getByRole('button',{name:'Fetch latest',exact:true}).click();await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review completion',exact:true}).click();await page.locator('#private-repeat-frequency').selectOption('daily');await page.getByRole('button',{name:'Review recurring schedule',exact:true}).click();await expect(page.getByText(/The next chore keeps the same project links/)).toBeVisible();await page.getByRole('button',{name:'Approve completion and next chore',exact:true}).click();await expect(page.getByRole('button',{name:'Approve completion and next chore',exact:true})).toHaveCount(0);await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await open('Fictional project alpha');await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(2);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await open('Fictional project beta');await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(2);
});
test('project link review can be cancelled and unlinking leaves the task available',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional unlink project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();const row=()=>page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).filter({has:page.locator('[data-project-link-task]')});let saves=0;page.on('request',r=>{if(r.url().endsWith('/projects/tasks-save'))saves++;});await row().getByRole('button',{name:'Review linking task',exact:true}).click();await page.getByRole('button',{name:'Cancel link review',exact:true}).click();await expect(row().getByRole('button',{name:'Review linking task',exact:true})).toBeVisible();expect(saves).toBe(0);await row().getByRole('button',{name:'Review linking task',exact:true}).click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await row().getByRole('button',{name:'Review unlinking task',exact:true}).click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(row().getByRole('button',{name:'Review linking task',exact:true})).toBeVisible();expect(saves).toBe(2);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await page.getByRole('button',{name:'Fetch latest',exact:true}).click();await expect(page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})})).toHaveCount(1);
});
test('an unconfirmed project link save is never retried and can be checked before another review',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional uncertain links');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();let attempts=0;await page.route('**/auth/workspace/projects/tasks-save',route=>{attempts++;return route.abort('failed');});await page.getByRole('button',{name:'Review linking task',exact:true}).first().click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(page.locator('#private-project-link-error')).toContainText('may have saved');await expect(page.getByRole('button',{name:'Approve project link change',exact:true})).toHaveCount(0);for(const button of await page.getByRole('button',{name:'Review linking task',exact:true}).all())await expect(button).toBeDisabled();expect(attempts).toBe(1);await page.getByRole('button',{name:'Fetch project tasks',exact:true}).click();await expect(page.getByRole('button',{name:'Review linking task',exact:true}).first()).toBeEnabled();expect(attempts).toBe(1);await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByRole('heading',{name:/Tasks in Fictional/})).toHaveCount(0);
});
test('project progress option keeps repeating chores linked and survives reviewed saving, reload and search',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional progress project');await expect(page.getByLabel('Repeating chores in progress',{exact:true})).toHaveValue('separate');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.getByText('No tasks currently count toward completion.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).filter({has:page.locator('[data-project-link-task]')}).getByRole('button',{name:'Review linking task',exact:true}).click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await page.getByRole('button',{name:'Fetch latest',exact:true}).click();await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Review recurring schedule',exact:true}).click();await page.getByRole('button',{name:'Approve completion and next chore',exact:true}).click();await expect(page.getByText(/Chore completed\. Next occurrence due/)).toBeVisible();await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.getByText('No tasks currently count toward completion.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(2);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await page.getByRole('button',{name:'Open project',exact:true}).click();await page.getByLabel('Repeating chores in progress',{exact:true}).selectOption('include');await page.getByRole('button',{name:'Review project',exact:true}).click();await expect(page.getByText('All linked occurrences included in completion percentage.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Back to project draft',exact:true}).click();await expect(page.getByLabel('Repeating chores in progress',{exact:true})).toHaveValue('include');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.getByText('1 of 2 counted tasks complete · 50%',{exact:true})).toBeVisible();await expect(page.getByRole('progressbar',{name:'1 of 2 counted tasks complete · 50%',exact:true})).toHaveAttribute('value','1');await page.getByLabel('Find task titles',{exact:true}).fill('no fictional match');await page.getByRole('button',{name:'Find project tasks',exact:true}).click();await expect(page.getByText('0 matching task(s)',{exact:true})).toBeVisible();await expect(page.getByText('1 of 2 counted tasks complete · 50%',{exact:true})).toBeVisible();expect((await new AxeBuilder({page}).include('[aria-labelledby="private-project-tasks-title"]').withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']).analyze()).violations).toEqual([]);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();await page.getByRole('button',{name:'Open project',exact:true}).click();await expect(page.getByLabel('Repeating chores in progress',{exact:true})).toHaveValue('include');await expect(page.getByLabel('Project status',{exact:true})).toHaveValue('Planned');await page.getByLabel('Repeating chores in progress',{exact:true}).selectOption('separate');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.getByText('No tasks currently count toward completion.',{exact:true})).toBeVisible();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(2);
});
test('project title, area and status filters are read-only and can be cleared',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();async function create(title,section,status){await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByLabel('Project area',{exact:true}).selectOption(section);await page.getByLabel('Project status',{exact:true}).selectOption(status);await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.locator('#private-project-editor')).toHaveCount(0);}await create('Fictional work launch','Work','Active');await create('Fictional home plan','Home','Planned');let writes=0;page.on('request',r=>{if(/\/projects\/(save|tasks-save)$/.test(r.url()))writes++;});await page.getByLabel('Find project titles',{exact:true}).fill('WORK');await page.getByLabel('Project area filter',{exact:true}).selectOption('Work');await page.getByLabel('Project status filter',{exact:true}).selectOption('Active');await page.getByRole('button',{name:'Apply project filters',exact:true}).click();await expect(page.getByText('Fictional work launch',{exact:true})).toBeVisible();await expect(page.getByText('Fictional home plan',{exact:true})).toHaveCount(0);await page.getByLabel('Project status filter',{exact:true}).selectOption('Completed');await page.getByRole('button',{name:'Apply project filters',exact:true}).click();await expect(page.getByRole('button',{name:'Open project',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Clear project filters',exact:true}).click();await expect(page.getByText('Fictional home plan',{exact:true})).toBeVisible();await expect(page.getByText('Fictional work launch',{exact:true})).toBeVisible();expect(writes).toBe(0);
});

test('saved Calendar rejects stale response timestamps and recovers only on explicit fetch',async({page})=>{
 let reads=0,stale=true;
 await page.route('**/auth/workspace/calendar',async route=>{reads++;const response=await route.fetch();const value=await response.json();await route.fulfill({response,json:stale?{...value,checkedAt:new Date(Date.now()-86400000).toISOString()}:value});});
 await page.goto('/dev-calendar.html');
 await expect(page.getByText('The workspace event list could not be verified. Fetch latest to try again.',{exact:true})).toBeVisible();
 await expect(page.locator('[data-private-calendar-day]')).toHaveCount(0);expect(reads).toBe(1);
 stale=false;await page.getByRole('button',{name:'Fetch latest',exact:true}).click();
 await expect(page.locator('[data-private-calendar-day]').first()).toBeVisible();expect(reads).toBe(2);
});

test('Calendar switches month, week, day and agenda without provider refresh or unsaved-data loss',async({page})=>{
 let reads=0;page.on('request',request=>{if(request.url().endsWith('/auth/workspace/calendar'))reads++;});await page.goto('/dev-calendar.html');await expect(page.getByRole('button',{name:'Month',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.locator('[data-private-calendar-day]').first()).toBeVisible();await page.getByRole('button',{name:'Today',exact:true}).click();await expect(page.getByRole('button',{name:'Day',exact:true})).toHaveAttribute('aria-pressed','true');const from=await page.locator('[name="search-dateFrom"]').inputValue();await page.getByRole('button',{name:'Week',exact:true}).click();await expect(page.getByRole('button',{name:'Week',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.locator('[name="search-dateFrom"]')).toHaveValue(from);const through=await page.locator('[name="search-dateTo"]').inputValue();expect((Date.parse(through)-Date.parse(from))/86400000).toBe(6);await expect(page.locator('.private-month-grid')).toHaveCount(0);const before=reads;await page.getByRole('button',{name:'Agenda',exact:true}).click();await expect(page.getByRole('button',{name:'Agenda',exact:true})).toHaveAttribute('aria-pressed','true');expect(reads).toBe(before);await page.getByRole('button',{name:'Month',exact:true}).click();await expect(page.locator('[name="search-dateFrom"]')).toHaveValue(from.slice(0,7)+'-01');await expect(page.locator('.private-month-grid')).toBeVisible();await page.getByRole('button',{name:'Add a workspace event',exact:true}).click();await page.getByLabel('Event title',{exact:true}).fill('Fictional preserved view draft');const draftReads=reads;for(const view of ['Month','Week','Day','Agenda'])await expect(page.getByRole('button',{name:view,exact:true})).toBeDisabled();await expect(page.getByLabel('Event title',{exact:true})).toHaveValue('Fictional preserved view draft');expect(reads).toBe(draftReads);
});

async function createRecoveryProject(page,title,details='Fictional exact project details\nSecond line <b>literal</b>'){
 await page.goto('/dev-tasks.html');
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await page.getByRole('button',{name:'Add a project',exact:true}).click();
 await page.getByLabel('Project title',{exact:true}).fill(title);
 await page.getByLabel('Project details',{exact:true}).fill(details);
 await page.getByLabel('Project status',{exact:true}).selectOption('On hold');
 await page.getByLabel('Repeating chores in progress',{exact:true}).selectOption('include');
 await page.getByRole('button',{name:'Review project',exact:true}).click();
 await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 await expect(page.locator('#private-project-editor')).toHaveCount(0);
}
test('project removal can be cancelled and restored with exact saved contents',async({page})=>{
 const title='Fictional recoverable project',details='  Exact retained details\n<b>literal</b>\n中文  ';let saves=0;
 page.on('request',r=>{if(r.url().endsWith('/records/save'))saves++;});
 await createRecoveryProject(page,title,details);
 await page.getByRole('button',{name:'Review project removal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Move this item to Recently Deleted?',exact:true})).toBeVisible();
 await expect(page.getByText('Tasks remain saved.',{exact:false})).toBeVisible();expect(saves).toBe(0);
 expect((await new AxeBuilder({page}).include('[aria-labelledby="private-record-review-title"]').analyze()).violations).toEqual([]);
 await page.getByRole('button',{name:'Cancel',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Move this item to Recently Deleted?',exact:true})).toHaveCount(0);
 expect(saves).toBe(0);
 await page.reload();
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 const project=page.getByRole('region',{name:'Private projects',exact:true}).getByRole('listitem').filter({has:page.getByText(title,{exact:true})});
 await expect(project).toBeVisible();
 await project.getByRole('button',{name:'Review project removal',exact:true}).click();
 await page.getByRole('button',{name:'Approve removal',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve removal',exact:true})).toHaveCount(0);expect(saves).toBe(1);
 await page.getByRole('button',{name:'Recently Deleted',exact:true}).click();
 await page.locator('li').filter({has:page.getByText(title,{exact:true})}).getByRole('button',{name:'Review restore',exact:true}).click();
 await page.getByRole('button',{name:'Approve restore',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve restore',exact:true})).toHaveCount(0);expect(saves).toBe(2);
 await page.reload();
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await project.getByRole('button',{name:'Open project',exact:true}).click();
 await expect(page.getByLabel('Project details',{exact:true})).toHaveValue(details);
 await expect(page.getByLabel('Project status',{exact:true})).toHaveValue('On hold');
 await expect(page.getByLabel('Repeating chores in progress',{exact:true})).toHaveValue('include');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('unconfirmed project removal never retries and project contents remain available',async({page})=>{
 await createRecoveryProject(page,'Fictional uncertain removal');let attempts=0;
 await page.route('**/auth/workspace/records/save',route=>{attempts++;return route.abort('failed');});
 await page.getByRole('button',{name:'Review project removal',exact:true}).click();
 await page.getByRole('button',{name:'Approve removal',exact:true}).click();
 await expect(page.getByRole('alert')).toBeVisible();
 await expect(page.getByRole('button',{name:'Approve removal',exact:true})).toHaveCount(0);expect(attempts).toBe(1);
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await expect(page.getByText('Fictional uncertain removal',{exact:true})).toBeVisible();expect(attempts).toBe(1);
});
test('linked tasks block project removal and restored projects keep retired links retired',async({page})=>{
 const title='Fictional linked removal';await createRecoveryProject(page,title);
 await page.getByRole('button',{name:'Project tasks',exact:true}).click();
 await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();
 await page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review linking task',exact:true}).click();
 await page.getByRole('button',{name:'Approve project link change',exact:true}).click();
 await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(1);
 await page.getByRole('button',{name:'Close project tasks',exact:true}).click();
 await page.getByRole('button',{name:'Review project removal',exact:true}).click();
 await page.getByRole('button',{name:'Approve removal',exact:true}).click();
 await expect(page.getByRole('alert')).toContainText('could not be confirmed');
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await page.getByRole('button',{name:'Project tasks',exact:true}).click();
 await page.getByRole('button',{name:'Review unlinking task',exact:true}).click();
 await page.getByRole('button',{name:'Approve project link change',exact:true}).click();
 await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Close project tasks',exact:true}).click();
 await page.getByRole('button',{name:'Review project removal',exact:true}).click();
 await page.getByRole('button',{name:'Approve removal',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve removal',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Recently Deleted',exact:true}).click();
 await page.locator('li').filter({has:page.getByText(title,{exact:true})}).getByRole('button',{name:'Review restore',exact:true}).click();
 await page.getByRole('button',{name:'Approve restore',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve restore',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await page.getByRole('button',{name:'Project tasks',exact:true}).click();
 await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Close project tasks',exact:true}).click();
 await page.getByRole('button',{name:'Fetch latest',exact:true}).click();
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
});
test('single-master hierarchy requires review, blocks a second master and supports explicit reparenting',async({page})=>{
 for(const title of ['Fictional master A','Fictional master B','Fictional smaller project'])await createRecoveryProject(page,title);
 const row=title=>page.locator('li').filter({has:page.getByText(title,{exact:true})});
 const structure=()=>page.locator('[aria-labelledby="private-project-hierarchy-title"]');
 const childRow=()=>structure().getByRole('listitem').filter({has:page.getByText('Fictional smaller project',{exact:true})});
 await row('Fictional master A').getByRole('button',{name:'Project structure',exact:true}).click();
 await childRow().getByRole('button',{name:'Review adding subproject',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Add this project relationship?',exact:true})).toBeVisible();
 await page.getByRole('button',{name:'Cancel relationship review',exact:true}).click();
 await expect(structure()).toContainText('0 subproject(s)');
 await childRow().getByRole('button',{name:'Review adding subproject',exact:true}).click();
 await page.getByRole('button',{name:'Approve project relationship change',exact:true}).click();
 await expect(structure()).toContainText('1 subproject(s)');
 await page.getByRole('button',{name:'Close project structure',exact:true}).click();
 await row('Fictional master B').getByRole('button',{name:'Project structure',exact:true}).click();
 await childRow().getByRole('button',{name:'Review adding subproject',exact:true}).click();
 await expect(page.locator('#private-project-hierarchy-error')).toContainText('only one master');
 await expect(page.getByRole('button',{name:'Approve project relationship change',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Close project structure',exact:true}).click();
 await row('Fictional master A').getByRole('button',{name:'Project structure',exact:true}).click();
 await childRow().getByRole('button',{name:'Review removing subproject',exact:true}).click();
 await page.getByRole('button',{name:'Approve project relationship change',exact:true}).click();
 await expect(structure()).toContainText('0 subproject(s)');
 await page.getByRole('button',{name:'Close project structure',exact:true}).click();
 await row('Fictional master B').getByRole('button',{name:'Project structure',exact:true}).click();
 await childRow().getByRole('button',{name:'Review adding subproject',exact:true}).click();
 await page.getByRole('button',{name:'Approve project relationship change',exact:true}).click();
 await expect(structure()).toContainText('1 subproject(s)');
 expect((await new AxeBuilder({page}).include('[aria-labelledby="private-project-hierarchy-title"]').analyze()).violations).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('hierarchy rollups count shared task identities once and reject cyclic project links',async({page})=>{
 for(const title of ['Fictional master','Fictional child'])await createRecoveryProject(page,title);
 const row=title=>page.locator('li').filter({has:page.getByText(title,{exact:true})});
 for(const title of ['Fictional master','Fictional child']){
  await row(title).getByRole('button',{name:'Project tasks',exact:true}).click();
  await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();
  await page.locator('[aria-labelledby="private-project-tasks-title"]').getByRole('listitem').filter({has:page.getByText('Fictional plan for today',{exact:true})}).getByRole('button',{name:'Review linking task',exact:true}).click();
  await page.getByRole('button',{name:'Approve project link change',exact:true}).click();
  await page.getByRole('button',{name:'Close project tasks',exact:true}).click();
 }
 await row('Fictional master').getByRole('button',{name:'Project structure',exact:true}).click();
 await page.locator('[aria-labelledby="private-project-hierarchy-title"]').getByRole('listitem').filter({has:page.getByText('Fictional child',{exact:true})}).getByRole('button',{name:'Review adding subproject',exact:true}).click();
 await page.getByRole('button',{name:'Approve project relationship change',exact:true}).click();
 await expect(page.locator('#private-project-hierarchy-progress')).toHaveAttribute('max','1');
 await expect(page.locator('[aria-labelledby="private-project-hierarchy-title"]')).toContainText('1 distinct linked task(s)');
 await page.getByRole('button',{name:'Close project structure',exact:true}).click();
 await row('Fictional child').getByRole('button',{name:'Project structure',exact:true}).click();
 await page.locator('[aria-labelledby="private-project-hierarchy-title"]').getByRole('listitem').filter({has:page.getByText('Fictional master',{exact:true})}).getByRole('button',{name:'Review adding subproject',exact:true}).click();
 await expect(page.locator('#private-project-hierarchy-error')).toContainText('cannot contain itself');
 await expect(page.getByRole('button',{name:'Approve project relationship change',exact:true})).toHaveCount(0);
});

test('editing a project task search before paging returns to the first results page',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional paging project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 const requests=[];await page.route('**/auth/workspace/projects/tasks-list',async route=>{const request=route.request().postDataJSON();requests.push(request);const tasks=Array.from({length:120},(_,i)=>({taskToken:String(i).padStart(43,'0'),title:'Fictional paging task '+i,section:'Home',completed:false,linked:true,recurring:false}));await route.fulfill({status:200,json:{...request,limit:50,viewId:'a'.repeat(43),expiresAt:Date.now()+60000,projectTitle:'Fictional paging project',tasks:tasks.slice(request.offset,request.offset+50),matchCount:120,progress:{separateRecurring:true,completed:0,total:120,percentage:0,recurringCompleted:0,recurringTotal:0,linkedCompleted:0,linkedTotal:120}}});});
 await page.getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByLabel('Find task titles',{exact:true}).fill('Fictional paging');await page.getByRole('button',{name:'Next tasks',exact:true}).click();await expect(page.getByText('Fictional paging task 0',{exact:true})).toBeVisible();expect(requests.at(-1).offset).toBe(0);await page.getByRole('button',{name:'Next tasks',exact:true}).click();await expect(page.getByText('Fictional paging task 50',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Next tasks',exact:true}).click();await expect(page.getByText('Fictional paging task 100',{exact:true})).toBeVisible();await page.getByLabel('Find task titles',{exact:true}).fill('changed fictional');await page.getByRole('button',{name:'Previous tasks',exact:true}).click();await expect(page.getByText('Fictional paging task 0',{exact:true})).toBeVisible();expect(requests.at(-1).offset).toBe(0);
});

test('project task reviews keep keyboard focus and distinguish saved links from an unavailable refresh',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional recovery project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.locator('#private-project-editor')).toHaveCount(0);await page.getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.locator('#private-project-tasks-title')).toBeFocused();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();await page.getByRole('button',{name:'Review linking task',exact:true}).first().click();await expect(page.locator('#private-project-link-review-title')).toBeFocused();let saves=0;page.on('request',r=>{if(r.url().endsWith('/projects/tasks-save'))saves++;});await page.route('**/projects/tasks-list',route=>route.abort());await page.getByRole('button',{name:'Approve project link change',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('status').filter({hasText:'save was acknowledged'})).toBeVisible();await expect(page.locator('#private-project-link-error')).toBeFocused();expect(saves).toBe(1);await page.unroute('**/projects/tasks-list');await page.getByRole('button',{name:'Fetch project tasks',exact:true}).click();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(1);await expect(page.locator('#private-project-tasks-title')).toBeFocused();expect(saves).toBe(1);
});

test('Projects opens the exact selected task details only on demand, including duplicate titles',async({page})=>{
 await page.goto('/dev-tasks.html');for(const [day,description] of [['2026-11-16','Fictional first <script> details'],['','Fictional second details']]){await page.locator('#private-task-new').click();await page.locator('[name="create-title"]').fill('Fictional duplicate project task');await page.locator('[name="create-day"]').fill(day);await page.locator('[name="create-description"]').fill(description);await page.locator('[name="create-subtaskText"]').fill('Fictional checklist step');await page.getByRole('button',{name:'Review new task',exact:true}).click();await page.getByRole('button',{name:'Approve task creation',exact:true}).click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);}
 await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional details project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();let reads=0;page.on('request',r=>{if(r.url().endsWith('/tasks/read'))reads++;});await page.getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();await page.getByLabel('Find task titles',{exact:true}).fill('Fictional duplicate project task');await page.getByRole('button',{name:'Find project tasks',exact:true}).click();await expect(page.locator('[data-project-open-task]')).toHaveCount(2);expect(reads).toBe(0);const descriptions=[];
 for(let n=0;n<2;n++){await page.locator('[data-project-open-task]').nth(n).click();await expect(page.locator('#private-project-task-detail-title')).toBeFocused();const details=page.locator('[aria-labelledby="private-project-task-detail-title"]');await expect(details).toContainText('Fictional checklist step');descriptions.push(await details.locator('.private-project-description').textContent());expect(await details.locator('script')).toHaveCount(0);await page.getByRole('button',{name:'Close task details',exact:true}).click();await expect(page.locator('#private-project-tasks-title')).toBeFocused();}
 expect(new Set(descriptions)).toEqual(new Set(['Fictional first <script> details','Fictional second details']));expect(reads).toBe(2);await page.locator('[data-project-open-task]').first().click();await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.locator('#private-project-task-detail-title')).toHaveCount(0);await expect(page.getByText('Fictional duplicate project task',{exact:true})).toHaveCount(0);
});

test('background project task-detail expiry preserves the edited search and cursor',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional expiry project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();await page.route('**/tasks/read',async route=>{const response=await route.fetch();await route.fulfill({response,json:{...await response.json(),expiresAt:Date.now()+2500}});});await page.locator('[data-project-open-task]').first().click();await expect(page.locator('#private-project-task-detail-title')).toBeVisible();const query=page.getByLabel('Find task titles',{exact:true});await query.fill('preserved fictional search');await query.evaluate(node=>node.setSelectionRange(2,5));await expect(page.getByRole('alert').filter({hasText:'Temporary task details expired'})).toBeVisible();await expect(page.locator('#private-project-task-detail-title')).toHaveCount(0);await expect(query).toHaveValue('preserved fictional search');await expect(query).toBeFocused();expect(await query.evaluate(node=>[node.selectionStart,node.selectionEnd])).toEqual([2,5]);
});

test('a larger project browses shared subproject tasks once and direct unlink preserves inherited work',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();const project=title=>page.locator('li').filter({has:page.getByText(title,{exact:true})}).filter({has:page.getByRole('button',{name:'Project tasks',exact:true})});
 for(const title of ['Fictional inclusive root','Fictional middle project','Fictional shared leaf']){await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByLabel('Repeating chores in progress',{exact:true}).selectOption('include');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.locator('#private-project-editor')).toHaveCount(0);}
 await project('Fictional shared leaf').getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();await page.getByRole('button',{name:'Review linking task',exact:true}).first().click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(1);await page.getByRole('button',{name:'Close project tasks',exact:true}).click();
 for(const [parent,child] of [['Fictional middle project','Fictional shared leaf'],['Fictional inclusive root','Fictional middle project']]){await project(parent).getByRole('button',{name:'Project structure',exact:true}).click();await page.locator('[aria-labelledby="private-project-hierarchy-title"] li').filter({has:page.getByText(child,{exact:true})}).getByRole('button',{name:'Review adding subproject',exact:true}).click();await page.getByRole('button',{name:'Approve project relationship change',exact:true}).click();await expect(page.locator('#private-project-hierarchy-review-title')).toHaveCount(0);await page.getByRole('button',{name:'Close project structure',exact:true}).click();}
 let reads=0;page.on('request',r=>{if(r.url().endsWith('/tasks/read'))reads++;});await project('Fictional inclusive root').getByRole('button',{name:'Project tasks',exact:true}).click();await expect(page.locator('[data-project-open-task]')).toHaveCount(0);await page.getByRole('button',{name:'Include subproject tasks',exact:true}).click();await expect(page.locator('[data-project-open-task]')).toHaveCount(1);await expect(page.getByText('1 matching task(s)',{exact:true})).toBeVisible();await expect(page.getByText('0 of 1 counted tasks complete · 0%',{exact:true})).toBeVisible();await expect(page.getByText('Work · Open · Linked through subprojects · 1 linked subproject(s)',{exact:true})).toBeVisible();expect(reads).toBe(0);await page.locator('[data-project-open-task]').click();await expect(page.locator('#private-project-task-detail-title')).toBeFocused();expect(reads).toBe(1);await page.getByRole('button',{name:'Close task details',exact:true}).click();
 await page.getByRole('button',{name:'Review linking task',exact:true}).click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(page.getByRole('button',{name:'Review unlinking task',exact:true})).toHaveCount(1);await expect(page.getByText('1 matching task(s)',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Review unlinking task',exact:true}).click();await page.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(page.getByRole('button',{name:'Review linking task',exact:true})).toHaveCount(1);await expect(page.locator('[data-project-open-task]')).toHaveCount(1);await page.getByLabel('Find task titles',{exact:true}).fill('no inherited match');await page.getByRole('button',{name:'Find project tasks',exact:true}).click();await expect(page.getByText('0 matching task(s)',{exact:true})).toBeVisible();await expect(page.getByText('0 of 1 counted tasks complete · 0%',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Show direct project tasks',exact:true}).click();await expect(page.getByText('No tasks currently count toward completion.',{exact:true})).toBeVisible();await expectNoHorizontalOverflow(page);
});
test('reviewed School creation and explicit course unlink/reassignment preserve canonical source content',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Add School program',exact:true}).click();await page.getByLabel('Title',{exact:true}).fill('Fictional reviewed program <literal>');await page.getByRole('button',{name:'Review School record changes',exact:true}).click();await page.getByRole('button',{name:'Back to School record draft',exact:true}).click();await expect(page.getByLabel('Title',{exact:true})).toHaveValue('Fictional reviewed program <literal>');await page.getByRole('button',{name:'Review School record changes',exact:true}).click();await page.getByRole('button',{name:'Approve School record changes',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('School record saved.');
 await page.getByRole('button',{name:'Add School course',exact:true}).click();await page.getByLabel('Title',{exact:true}).fill('Fictional reviewed new course');await page.getByLabel('Course program',{exact:true}).selectOption({label:'Fictional reviewed program <literal>'});await page.getByLabel('Official order',{exact:true}).fill('4');await page.getByLabel('Study order',{exact:true}).fill('1');const notes='\nFictional new course notes\n<literal> preserved.';await page.getByLabel('Notes',{exact:true}).fill(notes);await page.getByRole('button',{name:'Review School record changes',exact:true}).click();await expect(page.getByRole('button',{name:'Fetch latest',exact:true})).toBeDisabled();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Approve School record changes',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional reviewed new course',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText(notes);
 await page.getByRole('button',{name:'Change course program',exact:true}).click();await expect(page.getByLabel('Course program',{exact:true}).locator('option')).toHaveCount(1);await page.getByRole('button',{name:'Review School record changes',exact:true}).click();await expect(page.locator('#private-school-records-panel')).toContainText('Unassigned');await page.getByRole('button',{name:'Approve School record changes',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional reviewed new course',exact:true}).click();await page.getByRole('button',{name:'Change course program',exact:true}).click();await page.getByLabel('Course program',{exact:true}).selectOption({label:'Fictional reviewed program <literal>'});await page.getByRole('button',{name:'Review School record changes',exact:true}).click();await page.getByRole('button',{name:'Approve School record changes',exact:true}).click();await page.reload();await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional reviewed new course',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText(notes);await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await expect(page.getByLabel('Official order',{exact:true})).toHaveValue('4');await expect(page.getByLabel('Study order',{exact:true})).toHaveValue('1');await page.getByRole('button',{name:'Cancel School metadata changes',exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('reviewed academic additions and numbered adjacent moves preserve notes, sessions and course ordering',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();const edit=async()=>{await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();};await edit();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();
 const structure=async()=>{await edit();await page.getByRole('button',{name:'Add or reorder academic records',exact:true}).click();};await structure();await page.getByLabel('New assessment title',{exact:true}).fill('Fictional objective assessment');await page.getByLabel('Assessment type',{exact:true}).selectOption('Performance Assessment');await page.getByLabel('Assessment status',{exact:true}).selectOption('Submitted');await page.getByRole('button',{name:'Review academic structure change',exact:true}).click();await expect(page.locator('#private-school-structure-panel')).toContainText('Performance Assessment');await page.getByRole('button',{name:'Back to academic structure draft',exact:true}).click();await expect(page.getByLabel('New assessment title',{exact:true})).toHaveValue('Fictional objective assessment');await page.getByRole('button',{name:'Review academic structure change',exact:true}).click();await page.getByRole('button',{name:'Approve academic structure change',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('Academic structure saved.');
 await structure();await page.getByLabel('Academic change',{exact:true}).selectOption('add-step');await page.getByLabel('Assessment',{exact:true}).selectOption({label:'1. Fictional objective assessment'});await page.getByLabel('New step title',{exact:true}).fill('Fictional study step');await page.getByRole('button',{name:'Review academic structure change',exact:true}).click();await page.getByRole('button',{name:'Approve academic structure change',exact:true}).click();
 await structure();await page.getByLabel('Academic change',{exact:true}).selectOption('move-assessment');await page.getByLabel('Assessment',{exact:true}).selectOption({label:'2. Fictional objective assessment'});await page.getByLabel('Move direction',{exact:true}).selectOption('up');await page.getByRole('button',{name:'Review academic structure change',exact:true}).click();await expect(page.locator('#private-school-structure-panel')).toContainText('From position');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Approve academic structure change',exact:true}).click();
 await structure();await page.getByLabel('Academic change',{exact:true}).selectOption('move-step');await page.getByLabel('Assessment',{exact:true}).selectOption({label:'2. Fictional objective assessment'});await page.getByLabel('Step',{exact:true}).selectOption({label:'2.2. Fictional study step'});await page.getByLabel('Move direction',{exact:true}).selectOption('up');await page.getByRole('button',{name:'Review academic structure change',exact:true}).click();await expect(page.locator('#private-school-structure-panel')).toContainText('Assessment position');await page.getByRole('button',{name:'Approve academic structure change',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(page.locator('#private-school-panel')).toContainText('Fictional study block');await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await expect(page.getByLabel('Official order',{exact:true})).toHaveValue('4');await expect(page.getByLabel('Study order',{exact:true})).toHaveValue('1');await page.getByRole('button',{name:'Cancel School metadata changes',exact:true}).click();
});
test('reviewed academic removal and original-parent restoration preserve separately removed steps and exact source',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();const edit=async()=>{await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();};await edit();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();const recovery=async()=>{await edit();await page.getByRole('button',{name:'Remove or recover academic records',exact:true}).click();};await recovery();await page.getByRole('button',{name:'Review academic recovery change',exact:true}).click();await expect(page.locator('#private-school-academic-recovery-panel')).toContainText('Included steps');await expect(page.locator('#private-school-academic-recovery-panel')).toContainText('90 days');await page.getByRole('button',{name:'Back to academic recovery draft',exact:true}).click();await page.getByLabel('Academic change',{exact:true}).selectOption('remove-step');await page.getByRole('button',{name:'Review academic recovery change',exact:true}).click();await page.getByRole('button',{name:'Approve academic recovery change',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('Academic recovery change saved.');
 await recovery();await page.getByRole('button',{name:'Review academic recovery change',exact:true}).click();await page.getByRole('button',{name:'Approve academic recovery change',exact:true}).click();await recovery();await page.getByLabel('Academic change',{exact:true}).selectOption('restore');await expect(page.getByLabel('Removed record',{exact:true})).toContainText('parent-unavailable');await page.getByLabel('Removed record',{exact:true}).selectOption({index:1});await expect(page.getByRole('button',{name:'Review academic recovery change',exact:true})).toBeEnabled();await page.getByRole('button',{name:'Review academic recovery change',exact:true}).click();await expect(page.locator('#private-school-academic-recovery-panel')).toContainText('Restored position');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Approve academic recovery change',exact:true}).click();
 await recovery();await page.getByLabel('Academic change',{exact:true}).selectOption('restore');await expect(page.getByLabel('Removed record',{exact:true})).not.toContainText('parent-unavailable');await page.getByRole('button',{name:'Review academic recovery change',exact:true}).click();await page.getByRole('button',{name:'Approve academic recovery change',exact:true}).click();await page.reload();await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(page.locator('#private-school-panel')).toContainText('Fictional study step');await expect(page.locator('#private-school-panel')).toContainText('Fictional study block');await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await expect(page.getByLabel('Official order',{exact:true})).toHaveValue('4');await expect(page.getByLabel('Study order',{exact:true})).toHaveValue('1');await page.getByRole('button',{name:'Remove or recover academic records',exact:true}).click();await expect(page.locator('#private-school-academic-recovery-panel')).toContainText('0 removed records.');await page.getByRole('button',{name:'Discard academic recovery draft and return',exact:true}).click();await page.getByRole('button',{name:'Cancel School metadata changes',exact:true}).click();
});

test('shared source browser edits original courses and manual projects through existing approvals',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();
 await page.getByLabel('Title contains',{exact:true}).fill('Values');await page.getByRole('button',{name:'Fetch latest programs and projects',exact:true}).click();
 await page.getByRole('button',{name:'Open saved record',exact:true}).click();await page.getByRole('button',{name:'Edit original record',exact:true}).click();
 const notes='\nShared editor preserves <literal> notes.\n';await page.getByLabel('Notes',{exact:true}).fill(notes);await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();
 await expect(page.getByRole('button',{name:'Fetch latest',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Back to School draft',exact:true}).click();await expect(page.getByLabel('Notes',{exact:true})).toHaveValue(notes);
 await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();
 await page.getByRole('button',{name:'Open saved record',exact:true}).click();await expect(page.locator('#private-project-references-panel pre')).toHaveText(notes);await expect(page.locator('#private-project-references-panel')).toContainText('Fictional study step');
 await page.getByRole('button',{name:'Back to project management',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();
 await page.getByLabel('Project title',{exact:true}).fill('Fictional shared manual project');await page.getByLabel('Project details',{exact:true}).fill('\nExact shared details.\n');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();await page.getByLabel('Record kind',{exact:true}).selectOption('project');await page.getByRole('button',{name:'Fetch latest programs and projects',exact:true}).click();
 await page.locator('#private-project-references-panel').getByRole('listitem').filter({has:page.getByText('Fictional shared manual project',{exact:true})}).getByRole('button',{name:'Open saved record',exact:true}).click();await page.getByRole('button',{name:'Edit original record',exact:true}).click();await expect(page.getByLabel('Project details',{exact:true})).toHaveValue('\nExact shared details.\n');
 await page.getByLabel('Project title',{exact:true}).fill('Fictional shared manual project edited');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 await expect(page.getByRole('region',{name:'Private projects',exact:true})).toContainText('Fictional shared manual project edited');
 await page.reload();await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();await expect(page.locator('#private-project-references-panel')).toContainText('Fictional shared manual project edited');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('a private project template creates a separate reviewed project',async({page})=>{
 await page.goto('/dev-tasks.html');
 const button=name=>page.getByRole('button',{name,exact:true});
 const row=title=>page.locator('li.item').filter({has:page.getByText(title,{exact:true})});
 const source='Fictional reusable project';
 const created='Fictional project from template';
 const title=page.getByLabel('Project title',{exact:true});
 const details=page.getByLabel('Project details',{exact:true});
 const status=page.getByLabel('Project status',{exact:true});
 await button('View projects').click();
 await button('Add a project').click();
 await title.fill(source);
 await details.fill('Reusable fictional details');
 await status.selectOption('Active');
 await button('Review project').click();
 await button('Approve project save').click();
 await row(source).getByRole('button',{name:'Use as project template',exact:true}).click();
 await expect(title).toHaveValue(source);
 await expect(details).toHaveValue('Reusable fictional details');
 await expect(status).toHaveValue('Planned');
 await title.fill(created);
 await button('Review project').click();
 await button('Approve project save').click();
 await expect(row(created)).toContainText('Planned');
 await expect(row(source)).toContainText('Active');
});

test('canonical manual task membership is reviewed saved reopened and explicitly unlinked',async({page})=>{
 await page.goto('/dev-tasks.html');const open=async()=>{await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();await page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional learning program'}).getByRole('button',{name:'Open saved record',exact:true}).click();await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();await page.locator('#private-common-tasks-panel').getByRole('listitem').filter({hasText:'Fictional plan for today · Task'}).getByRole('button',{name:'Choose task source',exact:true}).click();await page.getByRole('button',{name:'Open task membership',exact:true}).click();};
 await open();await page.getByRole('button',{name:'Review link',exact:true}).click();await expect(page.getByRole('button',{name:'Fetch latest',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Approve membership change',exact:true}).click();await page.reload();await open();await expect(page.locator('#private-common-tasks-panel')).toContainText('Linked to Fictional learning program.');await page.getByRole('button',{name:'Review unlink',exact:true}).click();await page.getByRole('button',{name:'Approve membership change',exact:true}).click();await expect(page.locator('#private-project-references-panel')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('canonical academic step links require stable identities and preserve the original course',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();const read=async title=>page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:title}).getByRole('button',{name:'Open saved record',exact:true}).click();await read('Fictional course 2');await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();const choose=async()=>page.locator('#private-common-tasks-panel').getByRole('listitem').filter({hasText:'Fictional course 1 · Course'}).getByRole('button',{name:'Choose task source',exact:true}).click();await choose();await expect(page.locator('#private-common-tasks-status')).toContainText('Prepare and approve academic identities');await page.getByRole('button',{name:'Back to programs and projects',exact:true}).click();await read('Fictional course 1');await page.getByRole('button',{name:'Edit original record',exact:true}).click();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await read('Fictional course 2');await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();await choose();await page.getByRole('button',{name:'Open task membership',exact:true}).click();await page.getByRole('button',{name:'Review link',exact:true}).click();await page.getByRole('button',{name:'Back to task selection',exact:true}).click();await page.getByRole('button',{name:'Open task membership',exact:true}).click();await page.getByRole('button',{name:'Review link',exact:true}).click();await page.getByRole('button',{name:'Approve membership change',exact:true}).click();await read('Fictional course 1');await expect(page.locator('#private-project-references-panel pre')).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(page.locator('#private-project-references-panel')).toContainText('Open: Fictional study step');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('combined project progress keeps its verified scope while source choices are filtered',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional combined progress project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();await page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional combined progress project'}).getByRole('button',{name:'Open saved record',exact:true}).click();await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();const panel=page.locator('#private-common-tasks-panel');await expect(panel).toContainText('0 of 0 nonrecurring tasks completed');await panel.getByLabel('Include tasks from subprojects',{exact:true}).check();await expect(panel.getByRole('heading',{name:'Project and subproject task progress',exact:true})).toBeVisible();await panel.getByLabel('Task or course title contains',{exact:true}).fill('No matching fictional course');await panel.getByLabel('Task or course title contains',{exact:true}).press('Enter');await expect(panel).toContainText('No matching task sources.');await expect(panel).toContainText('0 linked tasks');await expect(panel.getByLabel('Include tasks from subprojects',{exact:true})).toBeChecked();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Back to programs and projects',exact:true}).click();
});

test('typed project tasks open their original course and unlink without moving the academic step',async({page})=>{
 await page.getByRole('button',{name:'View saved School',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional typed task project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();await page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional typed task project'}).getByRole('button',{name:'Open saved record',exact:true}).click();await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();await page.locator('#private-common-tasks-panel').getByRole('listitem').filter({hasText:'Fictional Values-Based Leadership · Course'}).getByRole('button',{name:'Choose task source',exact:true}).click();await page.getByRole('button',{name:'Open task membership',exact:true}).click();await page.getByRole('button',{name:'Review link',exact:true}).click();await page.getByRole('button',{name:'Approve membership change',exact:true}).click();await page.getByRole('button',{name:'Back to project management',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();const panel=page.locator('[aria-labelledby="private-project-tasks-title"]');await expect(panel).toContainText('Fictional study step');await expect(panel).not.toContainText('Exact fictional course notes');await panel.getByRole('button',{name:'Open original course',exact:true}).click();await expect(panel).toContainText('Original academic step');await expect(panel.locator('pre')).toHaveText('Exact fictional course notes\n<literal> detail.');await panel.getByRole('button',{name:'Close task details',exact:true}).click();await expect(panel.getByRole('button',{name:'Open original course',exact:true})).toBeDisabled();await panel.getByRole('button',{name:'Fetch project tasks',exact:true}).click();await panel.getByRole('button',{name:'Edit original course',exact:true}).click();const revisedNotes='\nEdited through the original project source\n<literal>';await page.getByLabel('Notes',{exact:true}).fill(revisedNotes);await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await expect(panel).toContainText('Fictional study step');await panel.getByRole('button',{name:'Open original course',exact:true}).click();await expect(panel.locator('pre')).toHaveText(revisedNotes);await panel.getByRole('button',{name:'Fetch project tasks',exact:true}).click();await panel.getByRole('button',{name:'Review unlinking task',exact:true}).click();await panel.getByRole('button',{name:'Approve project link change',exact:true}).click();await expect(panel).toContainText('0 linked task(s)');await expectNoHorizontalOverflow(page);
});

test('manual project source opens the existing task editor and preserves an optional date through approval',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional original manual task project');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Project tasks',exact:true}).click();await page.getByRole('button',{name:'Browse all tasks',exact:true}).click();const row=page.locator('li').filter({has:page.getByText('Fictional unscheduled planning',{exact:true})}).filter({has:page.locator('[data-project-edit-manual]')});await row.getByRole('button',{name:'Edit original task',exact:true}).click();await expect(page.locator('#private-task-create-form')).toBeVisible();await expect(page.locator('[name="create-day"]')).toHaveValue('');await expect(page.locator('[name="create-priority"]')).toHaveValue('High');await expect(page.locator('[name="create-subtask-title-0"]')).toHaveValue('Fictional undated first step');await page.locator('[name="create-title"]').fill('Reviewed original undated project task');await page.locator('[name="create-description"]').fill('\nOriginal task edited from project');await page.getByRole('button',{name:'Review task changes',exact:true}).click();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await expect(page.getByText('Reviewed original undated project task',{exact:true})).toBeVisible();await expect(page.locator('#private-task-create-form')).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('Daily Brief selected project fetches read-only direct and subproject task summaries',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional Brief task summary');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.goto('/dev-dashboard.html');await page.locator('#private-project-overview').getByRole('listitem').filter({hasText:'Fictional Brief task summary'}).getByRole('button',{name:'Open project',exact:true}).click();const details=page.locator('[aria-labelledby="private-search-project-title"]');await expect(details.getByRole('button',{name:'Fetch linked tasks',exact:true})).toBeVisible();await expect(details).not.toContainText('No linked tasks in this view.');await details.getByRole('button',{name:'Fetch linked tasks',exact:true}).click();await expect(details).toContainText('No linked tasks in this view.');await expect(details).toContainText('Project status remains Planned.');await details.getByRole('button',{name:'Include tasks from subprojects',exact:true}).click();await expect(details).toContainText('Project and subproject tasks');await expect(details.getByRole('button',{name:'Approve',exact:true})).toHaveCount(0);await details.getByRole('button',{name:'Close project details',exact:true}).click();await expect(details).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('shared manual project shows explicit read-only linked task progress',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional shared task summary');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();await page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional shared task summary'}).getByRole('button',{name:'Open saved record',exact:true}).click();const details=page.locator('#private-project-references-panel');await details.getByRole('button',{name:'Fetch linked task summary',exact:true}).click();await expect(details).toContainText('No linked tasks in this view.');await expect(details).toContainText('Project status remains Planned.');await details.getByRole('button',{name:'Include tasks from subprojects',exact:true}).click();await expect(details).toContainText('Project and subproject tasks');await details.getByRole('button',{name:'Close saved record',exact:true}).click();await expect(details.getByRole('button',{name:'Fetch linked task summary',exact:true})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('academic task summary requires original identities and keeps academic status separate from task progress',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();const record=()=>page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional Values-Based Leadership'}).getByRole('button',{name:'Open saved record',exact:true});await record().click();await page.getByRole('button',{name:'Fetch linked task summary',exact:true}).click();await expect(page.locator('#private-project-references-status')).toContainText('Prepare and approve academic identities');await page.getByRole('button',{name:'Edit original record',exact:true}).click();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await record().click();await page.getByRole('button',{name:'Fetch linked task summary',exact:true}).click();const panel=page.locator('#private-project-references-panel');await expect(panel).toContainText('0 of 1 counted tasks complete');await expect(panel).toContainText('Academic status remains Completed.');await expect(panel).toContainText('Task completion does not change academic status or earned credits.');await expect(panel).toContainText('Original academic step');await expect(panel.getByRole('button',{name:'Include tasks from subprojects',exact:true})).toHaveCount(0);await panel.getByRole('button',{name:'Manage shared task links',exact:true}).click();const links=page.locator('#private-common-tasks-panel');await expect(links).toContainText('Task progress for Fictional Values-Based Leadership');await expect(links).toContainText('0 of 1 nonrecurring tasks complete');await links.getByLabel('Task or course title contains',{exact:true}).fill('No matching source');await links.getByRole('button',{name:'Fetch task sources',exact:true}).click();await expect(links).toContainText('0 matching sources.');await expect(links).toContainText('0 of 1 nonrecurring tasks complete');await links.getByLabel('Link destination',{exact:true}).selectOption({label:'Fictional objective assessment · Assessment'});await links.getByRole('button',{name:'Fetch selected academic tasks',exact:true}).click();const selected=links.getByRole('region',{name:'Selected academic destination tasks',exact:true});await expect(selected).toContainText('Academic status remains In Progress.');await expect(selected).toContainText('Fictional study step');await expect(selected).toContainText('0 of 1 counted tasks complete');await selected.getByRole('button',{name:'Open original course',exact:true}).click();const original=links.getByRole('region',{name:'Original academic course',exact:true});await expect(original.locator('pre')).toHaveText('Exact fictional course notes\n<literal> detail.');await expect(original).toContainText('Official order');await expect(original).toContainText('Fictional study block');await original.getByRole('button',{name:'Close original course',exact:true}).click();await expect(original).toHaveCount(0);await expect(selected.getByRole('button',{name:'Open original course',exact:true})).toBeDisabled();await links.getByRole('button',{name:'Fetch selected academic tasks',exact:true}).click();await selected.getByRole('button',{name:'Edit original course',exact:true}).click();await page.getByLabel('Notes',{exact:true}).fill('\nReviewed original course through assessment inventory');await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional Values-Based Leadership'}).getByRole('button',{name:'Open saved record',exact:true}).click();await expect(page.locator('#private-project-references-panel pre')).toHaveText('\nReviewed original course through assessment inventory');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('academic inventory opens original undated manual task details without completion or edit authority',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Browse programs and projects',exact:true}).click();const openCourse=()=>page.locator('#private-project-references-panel').getByRole('listitem').filter({hasText:'Fictional Values-Based Leadership'}).getByRole('button',{name:'Open saved record',exact:true}).click();await openCourse();await page.getByRole('button',{name:'Edit original record',exact:true}).click();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await openCourse();await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();await page.locator('#private-common-tasks-panel').getByRole('listitem').filter({hasText:'Fictional unscheduled planning · Task'}).getByRole('button',{name:'Choose task source',exact:true}).click();await page.getByRole('button',{name:'Open task membership',exact:true}).click();await page.getByRole('button',{name:'Review link',exact:true}).click();await page.getByRole('button',{name:'Approve membership change',exact:true}).click();await openCourse();await page.getByRole('button',{name:'Manage shared task links',exact:true}).click();await page.getByRole('button',{name:'Fetch selected academic tasks',exact:true}).click();const row=page.locator('#private-common-tasks-panel').getByRole('listitem').filter({hasText:'Fictional unscheduled planning'}).filter({has:page.getByRole('button',{name:'Open original task',exact:true})});await row.getByRole('button',{name:'Open original task',exact:true}).click();const original=page.getByRole('region',{name:'Original manual task',exact:true});await expect(original).toContainText('No date · High');await expect(original).toContainText('Fictional undated first step');await expect(original.getByRole('button',{name:/Approve|Complete|Edit/})).toHaveCount(0);await original.getByRole('button',{name:'Close original task',exact:true}).click();await expect(original).toHaveCount(0);await expect(row.getByRole('button',{name:'Open original task',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Fetch selected academic tasks',exact:true}).click();await row.getByRole('button',{name:'Edit original task',exact:true}).click();await expect(page.locator('#private-task-create-form')).toBeVisible();await expect(page.locator('[name="create-day"]')).toHaveValue('');await expect(page.locator('[name="create-priority"]')).toHaveValue('High');await page.locator('[name="create-title"]').fill('Reviewed original academic inventory task');await page.getByRole('button',{name:'Review task changes',exact:true}).click();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await expect(page.getByText('Reviewed original academic inventory task',{exact:true})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('reviewed rubric versions and optional-date attempts preserve independent academic status',async({page})=>{
 await page.goto('/dev-dashboard.html');await page.getByRole('button',{name:'View saved School',exact:true}).click();const open=async()=>{await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();};await open();await page.getByRole('button',{name:'Prepare academic record identities',exact:true}).click();await page.getByRole('button',{name:'Approve academic record identities',exact:true}).click();await open();await page.getByRole('button',{name:'Edit assessments and steps',exact:true}).click();await page.getByLabel('Rubric',{exact:true}).fill('Exact rubric <literal>');await page.getByRole('button',{name:'Add attempt to draft',exact:true}).click();await expect(page.getByLabel('Attempt date (optional)',{exact:true})).toHaveValue('');await page.getByLabel('Result (optional)',{exact:true}).fill('Needs revision');await page.getByLabel('Attempt notes',{exact:true}).fill('Exact attempt notes');await page.getByRole('button',{name:'Review assessment and step changes',exact:true}).click();await expect(page.locator('#private-school-academic-panel')).toContainText('Assessment 1 attempt 1');await page.getByRole('button',{name:'Approve assessment and step changes',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();const panel=page.locator('#private-school-panel');await expect(panel).toContainText('Exact attempt notes');await expect(panel).toContainText('Needs revision');await expect(panel).toContainText('Completed');await expect(panel).toContainText('Open: Fictional study step');await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await expect(page.getByLabel('Official order',{exact:true})).toHaveValue('4');await expect(page.getByLabel('Study order',{exact:true})).toHaveValue('1');await page.getByRole('button',{name:'Edit assessments and steps',exact:true}).click();await expect(page.getByLabel('Rubric',{exact:true})).toHaveValue('Exact rubric <literal>');await expect(page.getByRole('button',{name:'Remove draft attempt',exact:true})).toHaveCount(0);await page.getByRole('button',{name:'Add follow-up to attempt 1',exact:true}).click();await page.getByLabel('Rubric',{exact:true}).fill('Second reviewed rubric');await page.getByLabel('Result (optional)',{exact:true}).fill('Passed');await page.getByLabel('Attempt notes',{exact:true}).fill('Clarified original result');await page.getByRole('button',{name:'Review assessment and step changes',exact:true}).click();await expect(page.locator('#private-school-academic-panel')).toContainText('Clarifies attempt 1: Attempt 1');await page.getByRole('button',{name:'Approve assessment and step changes',exact:true}).click();await open();await page.getByRole('button',{name:'Edit assessments and steps',exact:true}).click();await page.getByRole('button',{name:'Use rubric version 1 in draft',exact:true}).click();await expect(page.getByLabel('Rubric',{exact:true})).toHaveValue('Exact rubric <literal>');await page.getByRole('button',{name:'Review assessment and step changes',exact:true}).click();await page.getByRole('button',{name:'Approve assessment and step changes',exact:true}).click();await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(panel).toContainText('Needs revision');await expect(panel).toContainText('Clarified original result');await expect(panel.locator('summary').filter({hasText:'Rubric version 3'})).toHaveCount(1);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('read-only School history preserves the prior course after an approved edit without changing current notes',async({page})=>{
 await page.goto('/dev-dashboard.html');await page.getByRole('button',{name:'View saved School',exact:true}).click();const open=()=>page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await open();await page.getByRole('button',{name:'View saved versions',exact:true}).click();await expect(page.getByText('No earlier versions saved for this record.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByLabel('Notes',{exact:true}).fill('Fictional current history notes <literal>');await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await open();await expect(page.getByLabel('Course notes',{exact:true})).toContainText('Fictional current history notes <literal>');await page.getByRole('button',{name:'View saved versions',exact:true}).click();await page.getByRole('button',{name:'Open saved version 1',exact:true}).click();const history=page.getByRole('region',{name:'Read-only School versions',exact:true});await expect(history).toContainText('Exact fictional course notes');await expect(history).toContainText('<literal> detail.');await expect(page.locator('#private-school-panel > section').getByLabel('Course notes',{exact:true}).first()).toContainText('Fictional current history notes <literal>');await expect(history.getByRole('button',{name:/Approve|Restore|Undo/})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.getByRole('button',{name:'Close School record',exact:true}).click();await expect(page.locator('#private-school-history-title')).toHaveCount(0);await open();await expect(page.getByLabel('Course notes',{exact:true})).toContainText('Fictional current history notes <literal>');await page.getByRole('button',{name:'Sign out',exact:true}).click();await expect(page.getByText('Fictional current history notes <literal>',{exact:true})).toHaveCount(0);
});

test('historical School metadata becomes a reviewed current draft and retains later versions after approval',async({page})=>{
 await page.goto('/dev-dashboard.html');await page.getByRole('button',{name:'View saved School',exact:true}).click();const open=()=>page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await open();await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByLabel('Notes',{exact:true}).fill('Newer notes before historical draft');await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await open();await page.getByRole('button',{name:'View saved versions',exact:true}).click();await page.getByRole('button',{name:'Open saved version 1',exact:true}).click();await page.getByRole('button',{name:'Use saved metadata in draft',exact:true}).click();await expect(page.getByLabel('Notes',{exact:true})).toHaveValue('Exact fictional course notes\n<literal> detail.');await expect(page.locator('#private-school-edit-panel')).toContainText('Draft uses metadata from saved version 1');await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await expect(page.locator('#private-school-edit-panel')).toContainText('Newer notes before historical draft');await expect(page.locator('#private-school-edit-panel')).toContainText('Exact fictional course notes');await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await open();await expect(page.getByLabel('Course notes',{exact:true})).toContainText('Exact fictional course notes');await page.getByRole('button',{name:'View saved versions',exact:true}).click();await expect(page.getByText('2 earlier saved versions.',{exact:true})).toBeVisible();await page.getByRole('button',{name:'Open saved version 2',exact:true}).click();await expect(page.getByRole('region',{name:'Read-only School versions',exact:true})).toContainText('Newer notes before historical draft');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});

test('note saved versions remain read only until earlier text is reviewed and approved in the current editor',async({page})=>{
 await page.goto('/dev-notes.html');const renamed='Fictional renamed planning note',row=title=>page.locator('li').filter({has:page.getByText(title,{exact:true})});await row('Fictional planning note').getByRole('button',{name:'Open note',exact:true}).click();const original=await page.getByLabel('Saved note text',{exact:true}).textContent();await page.getByRole('button',{name:'Edit note',exact:true}).click();await page.getByLabel('Note title',{exact:true}).fill(renamed);await page.getByLabel('Note text',{exact:true}).fill('Fictional later note text');await page.getByRole('button',{name:'Review note changes',exact:true}).click();await page.getByRole('button',{name:'Approve note save',exact:true}).click();await row(renamed).getByRole('button',{name:'Open note',exact:true}).click();await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier note',exact:true}).first().click();await expect(page.getByLabel('Saved note text',{exact:true})).toHaveText('Fictional later note text');await expect(page.getByLabel('Earlier note text',{exact:true})).toHaveText(original);await expect(page.getByRole('button',{name:'Use earlier title and note text in current draft',exact:true})).toBeVisible();await page.getByRole('button',{name:'Use earlier note body in current draft',exact:true}).click();await expect(page.getByLabel('Note title',{exact:true})).toHaveValue(renamed);await expect(page.getByLabel('Note text',{exact:true})).toHaveValue(original);await page.getByRole('button',{name:'Review note changes',exact:true}).click();await page.getByRole('button',{name:'Approve note save',exact:true}).click();await row(renamed).getByRole('button',{name:'Open note',exact:true}).click();await expect(page.getByLabel('Saved note text',{exact:true})).toHaveText(original);
});

test('saved task versions show earlier details read only without changing current completion or checklist',async({page})=>{
 const row=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await row.getByRole('button',{name:'Edit task',exact:true}).click();await page.locator('[name="create-description"]').fill('Fictional later task description');await page.getByRole('button',{name:'Review task changes',exact:true}).click();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await row.getByRole('button',{name:'Open task',exact:true}).click();const current=page.getByRole('region',{name:'Fictional plan for today',exact:true});await expect(current).toContainText('Fictional later task description');await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier task',exact:true}).first().click();const historical=page.getByRole('article',{name:'Earlier task version',exact:true});await expect(historical).toBeVisible();await expect(historical).toContainText('Read only');await expect(historical).not.toContainText('Fictional later task description');await expect(current).toContainText('Fictional later task description');await expect(historical.getByRole('button',{name:'Use earlier task text in current draft',exact:true})).toHaveCount(1);await expect(historical.getByRole('button',{name:/Approve/})).toHaveCount(0);await page.getByRole('button',{name:'Close versions',exact:true}).click();await expect(historical).toHaveCount(0);await expect(current).toContainText('1 of 2 displayed steps complete');
});

test('an earlier task description can be selected while keeping a later task title',async({page})=>{
 const original=page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});
 await original.getByRole('button',{name:'Edit task',exact:true}).click();
 const title=page.locator('[name="create-title"]'),description=page.locator('[name="create-description"]');
 const earlier=await description.inputValue();
 const renamed='Fictional revised plan title';
 await title.fill(renamed);await description.fill('Fictional second description');
 const approve=page.getByRole('button',{name:'Approve task changes',exact:true});
 const review=page.getByRole('button',{name:'Review task changes',exact:true});
 await review.click();await approve.click();
 const row=page.locator('li').filter({has:page.getByText(renamed,{exact:true})});
 await row.getByRole('button',{name:'Open task',exact:true}).click();
 await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();
 await page.getByRole('button',{name:'Open earlier task',exact:true}).first().click();
 await page.getByRole('button',{name:'Use earlier task description in current draft',exact:true}).click();
 await expect(title).toHaveValue(renamed);await expect(description).toHaveValue(earlier);
 await review.click();await approve.click();
 await row.getByRole('button',{name:'Edit task',exact:true}).click();
 await expect(title).toHaveValue(renamed);await expect(description).toHaveValue(earlier);
});

test('event saved versions preserve current calendar details and expose no historical commitment controls',async({page})=>{
 const row=page.locator('li').filter({has:page.getByText('Fictional check-in',{exact:true})});await row.getByRole('button',{name:'Edit event',exact:true}).click();await page.locator('[name="create-description"]').fill('Fictional later calendar details');await page.getByRole('button',{name:'Review event changes',exact:true}).click();await page.getByRole('button',{name:'Approve event changes',exact:true}).click();await row.getByRole('button',{name:'Open event',exact:true}).click();await expect(page.getByLabel('Workspace event details',{exact:true})).toHaveText('Fictional later calendar details');await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier event',exact:true}).first().click();const historical=page.getByRole('article',{name:'Earlier event version',exact:true});await expect(historical).toBeVisible();await expect(historical).toContainText('Read only');await expect(historical).not.toContainText('Fictional later calendar details');await expect(historical.getByRole('button',{name:'Use earlier fields in current draft',exact:true})).toHaveCount(1);await expect(historical.getByRole('button',{name:/Approve/})).toHaveCount(0);await expect(page.getByLabel('Workspace event details',{exact:true})).toHaveText('Fictional later calendar details');await page.getByRole('button',{name:'Close versions',exact:true}).click();await expect(historical).toHaveCount(0);
});

test('project saved versions show earlier details without restoring status or task relationships',async({page})=>{
 const title='Fictional historical project';await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByLabel('Project details',{exact:true}).fill('Fictional earlier project details');await page.getByLabel('Project status',{exact:true}).selectOption('Active');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.locator('li').filter({has:page.getByText(title,{exact:true})}).getByRole('button',{name:'Open project',exact:true}).click();await page.getByLabel('Project details',{exact:true}).fill('Fictional current project details');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.goto('/dev-dashboard.html');await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('historical project');await page.getByRole('combobox',{name:'Record type',exact:true}).selectOption('project');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();await page.locator('[aria-labelledby="private-search-results-title"]').getByRole('button',{name:'Open project',exact:true}).click();await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier project',exact:true}).first().click();const historical=page.getByRole('article',{name:'Earlier project version',exact:true});await expect(historical).toContainText('Fictional earlier project details');await expect(historical).toContainText('Read only');await expect(historical.getByRole('button',{name:'Use earlier project metadata in current draft',exact:true})).toHaveCount(1);await expect(historical.getByRole('button',{name:/Approve/})).toHaveCount(0);await expect(page.locator('#private-search-project-title').locator('..')).toContainText('Fictional current project details');await page.getByRole('button',{name:'Close project details',exact:true}).click();await expect(historical).toHaveCount(0);
});


test('earlier event fields require fresh current comparison and original review before correction',async({page})=>{
 const row=()=>page.locator('li').filter({has:page.getByText('Fictional check-in',{exact:true})});await row().getByRole('button',{name:'Edit event',exact:true}).click();const original=await page.locator('[name="create-description"]').inputValue();await page.locator('[name="create-description"]').fill('Fictional newer event details');await page.getByRole('button',{name:'Review event changes',exact:true}).click();await page.getByRole('button',{name:'Approve event changes',exact:true}).click();await row().getByRole('button',{name:'Open event',exact:true}).click();await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier event',exact:true}).first().click();await page.getByRole('button',{name:'Use earlier fields in current draft',exact:true}).click();await expect(page.getByLabel('Current event details before correction',{exact:true})).toHaveText('Fictional newer event details');await expect(page.locator('[name="create-description"]')).toHaveValue(original);await page.getByRole('button',{name:'Review event changes',exact:true}).click();await page.getByRole('button',{name:'Approve event changes',exact:true}).click();await row().getByRole('button',{name:'Open event',exact:true}).click();await expect(page.getByLabel('Workspace event details',{exact:true})).toHaveText(original||'No details saved.');
});


test('project historical metadata requires current comparison and original approval before saving',async({page})=>{
 const title='Fictional project correction';await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill(title);await page.getByLabel('Project details',{exact:true}).fill('Fictional earlier project text');await page.getByLabel('Project status',{exact:true}).selectOption('Active');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.locator('li').filter({has:page.getByText(title,{exact:true})}).getByRole('button',{name:'Open project',exact:true}).click();await page.getByLabel('Project details',{exact:true}).fill('Fictional current project text');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await page.goto('/dev-dashboard.html');await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('project correction');await page.getByRole('combobox',{name:'Record type',exact:true}).selectOption('project');await page.getByRole('button',{name:'Search saved titles',exact:true}).click();await page.locator('[aria-labelledby="private-search-results-title"]').getByRole('button',{name:'Open project',exact:true}).click();await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier project',exact:true}).first().click();await page.getByRole('button',{name:'Use earlier project metadata in current draft',exact:true}).click();await expect(page.getByLabel('Current project details before correction',{exact:true})).toHaveText('Fictional current project text');await expect(page.getByLabel('Project details',{exact:true})).toHaveValue('Fictional earlier project text');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();
});


test('task historical text uses current original fields and approval without replaying checklist or dates',async({page})=>{
 const row=()=>page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await row().getByRole('button',{name:'Edit task',exact:true}).click();const original=await page.locator('[name="create-description"]').inputValue(),day=await page.locator('[name="create-day"]').inputValue();await page.locator('[name="create-description"]').fill('Fictional newer task text');await page.getByRole('button',{name:'Review task changes',exact:true}).click();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await row().getByRole('button',{name:'Open task',exact:true}).click();await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier task',exact:true}).first().click();await page.getByRole('button',{name:'Use earlier task text in current draft',exact:true}).click();await expect(page.getByLabel('Current task description before correction',{exact:true})).toHaveText('Fictional newer task text');await expect(page.locator('[name="create-description"]')).toHaveValue(original);await expect(page.locator('[name="create-day"]')).toHaveValue(day);await expect(page.locator('[name="create-subtask-0"]')).toBeChecked();await expect(page.locator('[name="create-subtask-1"]')).not.toBeChecked();await page.getByRole('button',{name:'Review task changes',exact:true}).click();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await row().getByRole('button',{name:'Open task',exact:true}).click();if(original)await expect(page.getByLabel('Task description',{exact:true})).toHaveText(original);else await expect(page.getByText('No description saved.',{exact:true})).toBeVisible();
});

test('Curation widget settings save independent screen copies only after reviewed approval',async({page})=>{
 await page.goto('/dev-curation.html'); await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption('desktop');await page.getByRole('button',{name:'Duplicate widget',exact:true}).first().click();await page.getByLabel('Widget 2 title',{exact:true}).fill('Fictional independent widget');let saves=0;page.on('request',r=>{if(r.url().endsWith('/widget-layout/save'))saves++;});await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await expect(page.getByLabel('Proposed widget arrangement',{exact:true})).toContainText('Fictional independent widget');expect(saves).toBe(0);await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByText('The Curation layout was saved and checked. Tasks, events and notes stay unchanged.',{exact:true})).toBeVisible();expect(saves).toBe(1);await page.reload();await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption('desktop');await expect(page.getByLabel('Widget 2 title',{exact:true})).toHaveValue('Fictional independent widget');await page.getByLabel('Screen layout',{exact:true}).selectOption('phone');await expect(page.getByLabel('Widget 2 title',{exact:true})).not.toHaveValue('Fictional independent widget');
});

test('earlier widget arrangements remain read only until current layout review and approval',async({page})=>{
 await page.goto('/dev-curation.html'); async function open(){await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption('desktop');}
 async function save(){await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByText('The Curation layout was saved and checked. Tasks, events and notes stay unchanged.',{exact:true})).toBeVisible();}
 await open();await page.getByLabel('Widget 1 title',{exact:true}).fill('Fictional earlier arrangement');await save();await open();await page.getByLabel('Widget 1 title',{exact:true}).fill('Fictional current arrangement');await save();await open();let saves=0;page.on('request',r=>{if(r.url().endsWith('/widget-layout/save'))saves++;});const history=page.getByRole('region',{name:'Layout version history',exact:true});await history.getByRole('button',{name:'Browse saved versions',exact:true}).click();await history.getByRole('button',{name:'Open earlier layout',exact:true}).click();await expect(page.getByLabel('Earlier widget arrangement',{exact:true})).toContainText('Fictional earlier arrangement');expect(saves).toBe(0);await history.getByRole('button',{name:'Use earlier arrangement in current draft',exact:true}).click();await expect(page.getByLabel('Widget 1 title',{exact:true})).toHaveValue('Fictional earlier arrangement');await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await expect(page.getByLabel('Current widget arrangement',{exact:true})).toContainText('Fictional current arrangement');await expect(page.getByLabel('Proposed widget arrangement',{exact:true})).toContainText('Fictional earlier arrangement');expect(saves).toBe(0);await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByText('The Curation layout was saved and checked. Tasks, events and notes stay unchanged.',{exact:true})).toBeVisible();expect(saves).toBe(1);await page.reload();await open();await expect(page.getByLabel('Widget 1 title',{exact:true})).toHaveValue('Fictional earlier arrangement');
});

test('native Curation applies saved widget filters and completes original reviewed tasks without changing layout',async({page,isMobile})=>{
 await page.getByRole('link',{name:/The Curation/}).first().click();await expect(page.getByRole('heading',{name:'The Curation',exact:true})).toBeVisible();const canvas=page.getByRole('region',{name:'The Curation widgets',exact:true});await expect(canvas).toContainText('Fictional plan for today');await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget 2 title',{exact:true}).fill('Fictional Work Tasks');await page.getByRole('combobox',{name:'Widget 2 area filter',exact:true}).selectOption('Work');await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(canvas.getByRole('heading',{name:'Fictional Work Tasks',exact:true})).toBeVisible();await page.reload();await expect(canvas.getByRole('heading',{name:'Fictional Work Tasks',exact:true})).toBeVisible();await canvas.getByRole('button',{name:'Review completion',exact:true}).first().click();await expect(page.getByRole('button',{name:'Approve completion',exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve completion',exact:true}).click();await expect(canvas.getByRole('heading',{name:'Fictional Work Tasks',exact:true})).toBeVisible();await expect(canvas.getByText('Fictional plan for today',{exact:true})).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('empty native Curation arrangement preserves all original task records',async({page,isMobile})=>{
 await page.goto('/dev-curation.html');await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');const hide=page.getByRole('button',{name:'Hide widget',exact:true});while(await hide.count())await hide.first().click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByRole('region',{name:'The Curation widgets',exact:true})).toContainText('No widgets are visible for this screen');await page.goto('/dev-tasks.html');await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
});

test('Curation section widgets find and complete tasks beyond the ordinary Brief preview cap',async({page,context,isMobile})=>{
 expect((await context.request.post('/__test/task-volume',{headers:{'X-CC-Fictional-Test':'task-volume-in-memory-only'}})).status()).toBe(204);await page.goto('/dev-curation.html');await page.getByRole('textbox',{name:'Email',exact:true}).fill('demo@example.test');await page.getByRole('textbox',{name:'Password',exact:true}).fill('fictional-only');await page.getByRole('button',{name:'Sign in',exact:true}).click();await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget 2 title',{exact:true}).fill('Fictional complete Work source');await page.getByRole('combobox',{name:'Widget 2 area filter',exact:true}).selectOption('Work');await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();const widget=page.getByRole('article',{name:'Fictional complete Work source',exact:true});await expect(widget).toContainText('Showing 6 of 16');await expect(widget).toContainText('Fictional volume Work task 000');const task=widget.getByRole('listitem').filter({has:page.getByText('Fictional volume Work task 000',{exact:true})});await task.getByRole('button',{name:'Open task',exact:true}).click();await expect(page.getByText('Exact fictional additional task detail',{exact:true})).toBeVisible();await task.getByRole('button',{name:'Review completion',exact:true}).click();await page.getByRole('button',{name:'Approve completion',exact:true}).click();await expect(widget).toContainText('Showing 6 of 15');await expect(widget.getByText('Fictional volume Work task 000',{exact:true})).toHaveCount(0);
});

test('independent analog and digital Clock widgets require reviewed saving and persist after reload',async({page,isMobile})=>{
 await page.goto('/dev-curation.html');await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();const settings=page.getByRole('region',{name:'The Curation layout settings',exact:true});await settings.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await settings.getByLabel('Widget type',{exact:true}).selectOption('clock');await settings.getByRole('button',{name:'Add widget',exact:true}).click();await settings.getByRole('combobox',{name:/clock style$/}).last().selectOption('analog');const clock=settings.getByRole('listitem').filter({has:page.getByRole('heading',{name:'Clock',exact:true})});await clock.getByRole('button',{name:'Duplicate widget',exact:true}).click();await settings.getByRole('combobox',{name:/clock style$/}).last().selectOption('digital');await settings.getByRole('button',{name:'Review widget layout',exact:true}).click();await expect(settings.getByLabel('Proposed widget arrangement',{exact:true})).toContainText('Clock analog');await expect(settings.getByLabel('Proposed widget arrangement',{exact:true})).toContainText('Clock digital');await settings.getByRole('button',{name:'Approve widget layout save',exact:true}).click();const canvas=page.getByRole('region',{name:'The Curation widgets',exact:true});await expect(canvas.locator('[data-private-curation-clock]')).toHaveCount(2);await expect(canvas.locator('.private-clock-face')).toHaveCount(1);await expect(canvas.locator('time')).toHaveCount(2);await page.reload();await expect(canvas.locator('[data-private-curation-clock]')).toHaveCount(2);await expect(canvas.locator('.private-clock-face')).toHaveCount(1);
});

test('Work Personal and Household canvases keep independent saved arrangements in the original settings',async({page,isMobile})=>{
 async function configure(route,name,title){await page.goto('/dev-'+route+'.html');await expect(page.getByRole('heading',{name,exact:true})).toBeVisible();await page.getByRole('button',{name:'Customize '+name,exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget 1 title',{exact:true}).fill(title);await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByRole('region',{name:name+' widgets',exact:true})).toContainText(title);}
 await configure('work','Work','Fictional Work-only arrangement');await configure('personal','Personal Life','Fictional Personal-only arrangement');await configure('home','Home & Household','Fictional Household-only arrangement');await page.goto('/dev-work.html');await expect(page.getByRole('region',{name:'Work widgets',exact:true})).toContainText('Fictional Work-only arrangement');await expect(page.getByRole('region',{name:'Work widgets',exact:true})).not.toContainText('Fictional Personal-only arrangement');await page.goto('/dev-curation.html');await expect(page.getByRole('region',{name:'The Curation widgets',exact:true})).not.toContainText('Fictional Work-only arrangement');
});
test('earlier Work page defaults require original approval and preserve the current Personal arrangement',async({page,isMobile})=>{
 await page.goto('/dev-personal.html');await page.getByRole('button',{name:'Customize Personal Life',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget 1 title',{exact:true}).fill('Fictional Personal arrangement kept');await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await page.goto('/dev-work.html');await page.getByRole('button',{name:'Customize Work',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget 1 title',{exact:true}).fill('Fictional current Work arrangement');await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await page.getByRole('button',{name:'Customize Work',exact:true}).click();const history=page.getByRole('region',{name:'Layout version history',exact:true});await history.getByRole('button',{name:'Browse saved versions',exact:true}).click();await history.getByRole('button',{name:'Open earlier layout',exact:true}).first().click();await expect(history).toContainText('page was not configured at capture');await history.getByRole('button',{name:'Use earlier arrangement in current draft',exact:true}).click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await expect(page.getByLabel('Current widget arrangement',{exact:true})).toContainText('Fictional current Work arrangement');await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await page.goto('/dev-personal.html');await expect(page.getByRole('region',{name:'Personal Life widgets',exact:true})).toContainText('Fictional Personal arrangement kept');
});
test('Household canvas creates one original Home task through review and other page filters remain independent',async({page})=>{
 await page.goto('/dev-home.html');await page.locator('#private-task-new').click();await expect(page.locator('[name="create-section"]')).toHaveValue('Home');await page.locator('[name="create-title"]').fill('Fictional original household task');await page.locator('[name="create-day"]').fill('');await page.getByRole('button',{name:'Review new task',exact:true}).click();await page.getByRole('button',{name:'Approve task creation',exact:true}).click();await expect(page.getByRole('region',{name:'Home & Household widgets',exact:true})).toContainText('Fictional original household task');await page.goto('/dev-work.html');await expect(page.getByRole('region',{name:'Work widgets',exact:true})).not.toContainText('Fictional original household task');await page.goto('/dev-tasks.html');await expect(page.getByText('Fictional original household task',{exact:true})).toHaveCount(1);
});

test('School canvas degree and course widgets open the original protected editor and keep saved notes after approval',async({page})=>{
 await page.goto('/dev-school.html');const canvas=page.getByRole('region',{name:'School widgets',exact:true});await expect(canvas.getByRole('progressbar')).toHaveCount(1);await expect(canvas).toContainText('Fictional Values-Based Leadership');await expect(canvas).toContainText('Official order 4 · Study order 1');await canvas.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toContainText('Exact fictional course notes');await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();await page.getByLabel('Notes',{exact:true}).fill('Fictional original School canvas note');await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();await expect(page.getByRole('button',{name:'Fetch latest',exact:true})).toBeDisabled();await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();await expect(page.locator('#private-school-panel')).toContainText('School metadata saved.');await canvas.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toHaveText('Fictional original School canvas note');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
});
test('Degree Progress and course widgets can be placed on Work while sharing one original School source',async({page,isMobile})=>{
 await page.goto('/dev-work.html');await page.getByRole('button',{name:'Customize Work',exact:true}).click();const settings=page.getByRole('region',{name:'Work layout settings',exact:true});await settings.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await settings.getByLabel('Widget type',{exact:true}).selectOption('degree_progress');await settings.getByRole('button',{name:'Add widget',exact:true}).click();await settings.getByLabel('Widget type',{exact:true}).selectOption('courses');await settings.getByRole('button',{name:'Add widget',exact:true}).click();await settings.getByRole('button',{name:'Review widget layout',exact:true}).click();await settings.getByRole('button',{name:'Approve widget layout save',exact:true}).click();const canvas=page.getByRole('region',{name:'Work widgets',exact:true});await expect(canvas.getByRole('progressbar')).toHaveCount(1);await expect(canvas).toContainText('Fictional Values-Based Leadership');await canvas.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();await expect(page.getByLabel('Course notes',{exact:true})).toContainText('Exact fictional course notes');
});
test('Finances canvas uses explicit saved snapshot reads and never opens amounts or transactions automatically',async({page})=>{
 let accounts=0,transactions=0;page.on('request',r=>{if(r.url().endsWith('/saved-finance-accounts'))accounts++;if(r.url().endsWith('/saved-finance-transactions'))transactions++;});await page.goto('/dev-finances.html');await expect(page.getByRole('heading',{name:'Finances',exact:true})).toBeVisible();expect(accounts).toBe(0);expect(transactions).toBe(0);await page.getByRole('button',{name:'View saved accounts',exact:true}).click();await expect(page.locator('#private-saved-finance-panel')).toContainText('0 saved account copies.');await expect(page.getByRole('button',{name:'Show amounts',exact:true})).toBeVisible();expect(accounts).toBe(1);expect(transactions).toBe(0);
});

test('Daily Brief optional widgets retain original sections and independent configuration',async({page,isMobile})=>{
 await page.goto('/dev-dashboard.html');await expect(page.locator('[data-private-brief-section="dueTasks"]')).toBeVisible();await page.getByRole('button',{name:'Customize Daily Brief widgets',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget type',{exact:true}).selectOption('clock');await page.getByRole('button',{name:'Add widget',exact:true}).click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByRole('region',{name:'Daily Brief widgets',exact:true}).locator('[data-private-curation-clock]')).toHaveCount(1);await expect(page.locator('[data-private-brief-section="dueTasks"]')).toBeVisible();await page.reload();await expect(page.getByRole('region',{name:'Daily Brief widgets',exact:true}).locator('[data-private-curation-clock]')).toHaveCount(1);
});

test('Calendar optional widgets retain selected week and save independently from Daily Brief',async({page,isMobile})=>{
 await page.goto('/dev-calendar.html');await page.getByRole('button',{name:'Week',exact:true}).click();await page.getByRole('button',{name:'Customize Calendar widgets',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget type',{exact:true}).selectOption('clock');await page.getByRole('button',{name:'Add widget',exact:true}).click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await expect(page.getByRole('button',{name:'Week',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('region',{name:'Calendar widgets',exact:true}).locator('[data-private-curation-clock]')).toHaveCount(1);await page.goto('/dev-dashboard.html');await expect(page.getByRole('region',{name:'Daily Brief widgets',exact:true})).toContainText('No widgets are visible');await page.goto('/dev-calendar.html');await expect(page.getByRole('region',{name:'Calendar widgets',exact:true}).locator('[data-private-curation-clock]')).toHaveCount(1);
});

test('Tasks and Notes widgets reopen the same original project and task',async({page,isMobile})=>{
 const project='Fictional cross-page project',details='Exact details from the original project',task='Fictional plan for today';
 await page.goto('/dev-tasks.html');
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await page.getByRole('button',{name:'Add a project',exact:true}).click();
 await page.getByLabel('Project title',{exact:true}).fill(project);
 await page.getByLabel('Project details',{exact:true}).fill(details);
 await page.getByRole('button',{name:'Review project',exact:true}).click();
 await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();

 for(const name of ['Tasks','Notes']){
  await page.goto('/dev-'+name.toLowerCase()+'.html');
  await page.getByRole('button',{name:'Customize '+name+' widgets',exact:true}).click();
  const settings=page.getByRole('region',{name:name+' layout settings',exact:true});
  await settings.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');
  for(const type of ['projects','tasks']){
   await settings.getByLabel('Widget type',{exact:true}).selectOption(type);
   await settings.getByRole('button',{name:'Add widget',exact:true}).click();
  }
  await settings.getByRole('button',{name:'Review widget layout',exact:true}).click();
  await settings.getByRole('button',{name:'Approve widget layout save',exact:true}).click();
  const canvas=page.getByRole('region',{name:name+' widgets',exact:true});
  await expect(canvas).toContainText(project);
  await page.reload();
  await canvas.getByRole('button',{name:'Open project: '+project,exact:true}).click();
  await expect(page.locator('#private-search-project-title')).toHaveText(project);
  await expect(page.getByText(details,{exact:true})).toBeVisible();
  await page.reload();
  await canvas.getByRole('listitem').filter({hasText:task}).getByRole('button',{name:'Open task',exact:true}).click();
  await expect(page.locator('#private-task-details-title')).toHaveText(task);
 }
});

test('Work project widget opens the original selected reader without fetching details on page entry',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional Work widget project');await page.getByLabel('Project area',{exact:true}).selectOption('Work');await page.getByLabel('Project details',{exact:true}).fill('Exact fictional widget project detail');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();let details=0;page.on('request',request=>{if(request.url().endsWith('/search/project-read'))details++;});await page.goto('/dev-work.html');const widget=page.getByRole('region',{name:'Work widgets',exact:true});await expect(widget).toContainText('Fictional Work widget project');expect(details).toBe(0);await expect(page.getByText('Exact fictional widget project detail',{exact:true})).toHaveCount(0);await widget.getByRole('button',{name:'Open project: Fictional Work widget project',exact:true}).click();await expect(page.locator('#private-search-project-title')).toHaveText('Fictional Work widget project');await expect(page.getByText('Exact fictional widget project detail',{exact:true})).toBeVisible();expect(details).toBe(1);
});

test('email widget requires an explicit saved-copy read and uses original task drafting',async({page,isMobile})=>{
 let reads=0;page.on('request',request=>{if(request.url().includes('/saved-mail'))reads++;});await page.route('**/auth/workspace/saved-mail',async route=>{
  const response=await route.fetch();
  const view=await response.json();
  const timestamp=view.checkedAt;
  await route.fulfill({response,json:{...view,records:[{subject:'Fictional widget email',sender:'fictional@example.test',receivedAt:timestamp,savedAt:timestamp}]}});
 });await page.goto('/dev-work.html');await page.getByRole('button',{name:'Customize Work',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget type',{exact:true}).selectOption('email');await page.getByRole('button',{name:'Add widget',exact:true}).click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();const widgets=page.getByRole('region',{name:'Work widgets',exact:true});await expect(widgets).toContainText('Saved email has not been opened');expect(reads).toBe(0);await page.getByRole('button',{name:'View saved email',exact:true}).click();await expect(widgets).toContainText('Saved Gmail metadata only');expect(reads).toBe(1);await widgets.getByRole('button',{name:'Create task draft from Fictional widget email',exact:true}).click();await expect(page.locator('#private-task-create-form')).toBeVisible();expect(reads).toBe(1);await expect(widgets.getByRole('button',{name:/Create task draft from/})).toHaveCount(0);
});

test('Priority Tasks widget saves independently and opens the original manually prioritized task',async({page,isMobile})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Add a task',exact:true}).click();await page.getByLabel('Task title',{exact:true}).fill('Fictional priority widget task');await page.getByRole('combobox',{name:'Task priority',exact:true}).selectOption('Urgent');await page.locator('#private-task-create-form button[type="submit"]').click();await page.locator('#private-task-create-approve').click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);await page.goto('/dev-work.html');await page.getByRole('button',{name:'Customize Work',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget type',{exact:true}).selectOption('priority_tasks');await page.getByRole('button',{name:'Add widget',exact:true}).click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await page.reload();const widget=page.getByRole('article',{name:'Priority Tasks',exact:true});await expect(widget).toContainText('Fictional priority widget task');await expect(widget).toContainText('Urgent');await expect(widget).toContainText('suggested emails are not included');await widget.getByRole('listitem').filter({hasText:'Fictional priority widget task'}).getByRole('button',{name:'Open task',exact:true}).click();await expect(page.getByRole('heading',{name:'Fictional priority widget task',exact:true})).toBeVisible();
});

test('Coming Up widget preserves saved future tasks and original task reader after layout reload',async({page,isMobile})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'Add a task',exact:true}).click();await page.getByLabel('Task title',{exact:true}).fill('Fictional Coming Up widget task');await page.getByLabel('Task date',{exact:true}).fill('2099-01-01');await page.locator('#private-task-create-form button[type="submit"]').click();await page.locator('#private-task-create-approve').click();await expect(page.locator('#private-task-create-form')).toHaveCount(0);await page.goto('/dev-work.html');await page.getByRole('button',{name:'Customize Work',exact:true}).click();await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');await page.getByLabel('Widget type',{exact:true}).selectOption('coming_up');await page.getByRole('button',{name:'Add widget',exact:true}).click();await page.getByRole('button',{name:'Review widget layout',exact:true}).click();await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();await page.reload();const widget=page.getByRole('article',{name:'Coming Up',exact:true});await expect(widget).toContainText('Fictional Coming Up widget task');await expect(widget).toContainText('Other domain sources are not included');await widget.getByRole('listitem').filter({hasText:'Fictional Coming Up widget task'}).getByRole('button',{name:'Open task',exact:true}).click();await expect(page.getByRole('heading',{name:'Fictional Coming Up widget task',exact:true})).toBeVisible();
});

test('historical task priority requires its explicit draft action and original save approval',async({page})=>{
 const row=()=>page.locator('li').filter({has:page.getByText('Fictional plan for today',{exact:true})});await row().getByRole('button',{name:'Edit task',exact:true}).click();const before=await page.getByRole('combobox',{name:'Task priority',exact:true}).inputValue(),day=await page.getByLabel('Task date',{exact:true}).inputValue(),newer=before==='Urgent'?'Low':'Urgent';await page.getByRole('combobox',{name:'Task priority',exact:true}).selectOption(newer);await page.getByRole('button',{name:'Review task changes',exact:true}).click();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await row().getByRole('button',{name:'Open task',exact:true}).click();await page.getByRole('button',{name:'Browse saved versions',exact:true}).click();await page.getByRole('button',{name:'Open earlier task',exact:true}).first().click();await page.getByRole('button',{name:'Use earlier task text and priority in current draft',exact:true}).click();await expect(page.getByRole('combobox',{name:'Task priority',exact:true})).toHaveValue(before);await expect(page.getByLabel('Task date',{exact:true})).toHaveValue(day);await expect(page.locator('[name="create-subtask-0"]')).toBeChecked();await expect(page.locator('[name="create-subtask-1"]')).not.toBeChecked();await page.getByRole('button',{name:'Review task changes',exact:true}).click();await expect(page.getByRole('button',{name:'Approve task changes',exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve task changes',exact:true}).click();await row().getByRole('button',{name:'Open task',exact:true}).click();await expect(page.getByRole('region',{name:'Fictional plan for today',exact:true})).toContainText('Priority: '+before);
});

test('project widget opens the original editor and refreshes its completed count after explicit approval',async({page})=>{
 await page.goto('/dev-tasks.html');await page.getByRole('button',{name:'View projects',exact:true}).click();await page.getByRole('button',{name:'Add a project',exact:true}).click();await page.getByLabel('Project title',{exact:true}).fill('Fictional widget edit workflow');await page.getByLabel('Project area',{exact:true}).selectOption('Work');await page.getByLabel('Project details',{exact:true}).fill('Original fictional widget details');await page.getByRole('button',{name:'Review project',exact:true}).click();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();await page.goto('/dev-work.html');const widgets=page.getByRole('region',{name:'Work widgets',exact:true});await widgets.getByRole('button',{name:'Open project: Fictional widget edit workflow',exact:true}).click();await page.getByRole('button',{name:'Edit this project',exact:true}).click();await page.getByLabel('Project details',{exact:true}).fill('Reviewed widget project details');await page.getByLabel('Project status',{exact:true}).selectOption('Completed');await page.getByRole('button',{name:'Review project',exact:true}).click();await expect(page.getByRole('button',{name:'Approve project save',exact:true})).toBeVisible();await page.getByRole('button',{name:'Approve project save',exact:true}).click();await expect(widgets).toContainText(/0 open.*1 completed/);await expect(widgets.getByText('Fictional widget edit workflow',{exact:true})).toHaveCount(0);await page.reload();await expect(widgets).toContainText(/0 open.*1 completed/);
});

test('Finances reviews and reopens a one-time bill and manual payment',async({page})=>{
 await page.goto('/dev-finances.html');
 const panel=page.locator('#private-manual-bills');
 await panel.getByRole('button',{name:'Open bills',exact:true}).click();
 await panel.getByRole('button',{name:'Add bill',exact:true}).click();
 await panel.getByLabel('Bill name').fill('Fictional utility');
 await panel.getByLabel('First due date').fill('2026-01-31');
 await panel.getByLabel('Expected amount').fill('95.00');
 await panel.getByLabel('Amount is an estimate').check();
 await panel.getByRole('button',{name:'Review bill'}).click();
 await expect(panel).toContainText('Estimated $95.00');
 await panel.getByRole('button',{name:'Approve and save'}).click();
 async function openPeriod(){
  await panel.getByRole('button',{name:'Fictional utility'}).click();
  await panel.getByLabel('From',{exact:true}).fill('2026-01-01');
  await panel.getByLabel('Through',{exact:true}).fill('2026-01-31');
  await panel.getByRole('button',{name:'Open period'}).click();
 }
 await openPeriod();await panel.getByRole('button',{name:'Confirm payment'}).click();
 await panel.getByLabel('Date paid').fill('2026-02-03');
 await panel.getByLabel('Actual amount paid').fill('82.15');
 await panel.getByRole('button',{name:'Review payment'}).click();
 await expect(panel).toContainText('Paid $82.15 on 2026-02-03');
 await panel.getByRole('button',{name:'Approve and save'}).click();
 await page.reload();await panel.getByRole('button',{name:'Open bills',exact:true}).click();await openPeriod();
 await expect(panel).toContainText('Manual confirmation');await expect(panel).not.toContainText('$82.15');
 await panel.getByRole('button',{name:'Show amounts'}).click();await expect(panel).toContainText('Paid $82.15');
});

test('financial privacy conceals and resumes the same bill draft and controls each widget independently',async({page,isMobile})=>{
 await page.goto('/dev-finances.html');
 const bills=page.locator('#private-manual-bills');
 await bills.getByRole('button',{name:'Open bills',exact:true}).click();
 await bills.getByRole('button',{name:'Add bill',exact:true}).click();
 await bills.getByLabel('Bill name').fill('Fixture electricity');
 await page.keyboard.press('Control+Alt+h');
 await expect(bills).toHaveCount(0);
 await page.getByRole('button',{name:'Resume financial details'}).click();
 await expect(bills.getByLabel('Bill name')).toHaveValue('Fixture electricity');
 await bills.getByRole('button',{name:'Cancel',exact:false}).first().click();
 await page.getByRole('button',{name:'Customize Finances',exact:true}).click();
 await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');
 await page.getByLabel('Show percentages',{exact:true}).first().check();
 await page.getByRole('button',{name:'Review widget layout',exact:true}).click();
 await expect(page.getByLabel('Proposed widget arrangement')).toContainText('Amounts hidden | Percentages shown');
 await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();
 const widget=page.locator('[data-private-curation-widget]').filter({has:page.getByRole('heading',{name:'Bills',exact:true})}).first();
 await widget.getByRole('button',{name:'Open saved figures'}).click();
 await expect(widget).toContainText('No saved figures');
});

test('shared Quick Add reviews a plain grocery and a recurring routine from other workspaces',async({page})=>{
 await page.goto('/dev-notes.html');
 const menu=page.locator('#private-quick-add');
 await menu.locator('summary').click();
 await expect(menu.locator('[data-private-quick-add]')).toHaveCount(6);
 await menu.getByRole('button',{name:'Grocery item',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Add a grocery item'})).toBeVisible();
 await expect(page.locator('[name="create-section"]')).toHaveValue('Home');
 await expect(page.locator('[name="create-day"]')).toHaveValue('');
 await page.locator('[name="create-title"]').fill('Fictional quick oats date: none');
 await page.getByRole('button',{name:'Interpret title details',exact:true}).click();
 await expect(page.locator('[name="create-title"]')).toHaveValue('Fictional quick oats');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Create this grocery item?'})).toBeVisible();
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);
 await page.goto('/dev-calendar.html');
 await menu.locator('summary').click();await menu.getByRole('button',{name:'Routine',exact:true}).click();
 await page.locator('[name="create-title"]').fill('Fictional monthly routine date: 2028-01-31 category: School');
 await page.getByRole('button',{name:'Interpret title details',exact:true}).click();
 await expect(page.locator('[name="create-day"]')).toHaveValue('2028-01-31');
 await expect(page.locator('[name="create-section"]')).toHaveValue('School');
 await page.locator('[name="create-routine-frequency"]').selectOption('monthly');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Create this routine?'})).toBeVisible();
 await expect(page.getByText(/Repeat monthly · Interval 1 · Starts 2028-01-31/)).toBeVisible();
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);
 await page.goto('/dev-work.html');
 await menu.locator('summary').click();await menu.getByRole('button',{name:'Project',exact:true}).click();
 await expect(page.getByLabel('Project title',{exact:true})).toBeVisible();
 await expect(page.locator('[name="project-section"]')).toHaveValue('Work');
});

test('Work combines named lists and opens one original for an overlapping task',async({page})=>{
 await page.goto('/dev-work.html');
 for(const [name,query] of [['All fictional Work tasks',''],['Fictional assignments','Fictional']]){
  await page.getByRole('button',{name:'Set up a Work list',exact:true}).click();
  if(query){await page.getByRole('textbox',{name:'Search titles',exact:true}).fill(query);await page.getByRole('button',{name:'Search saved titles',exact:true}).click();}
  await page.getByRole('button',{name:'Name this search',exact:true}).click();await page.getByRole('textbox',{name:'Search name',exact:true}).fill(name);
  await page.getByRole('button',{name:'Review shortcut',exact:true}).click();await page.getByRole('button',{name:'Approve saving this search',exact:true}).click();
  await expect(page.getByText('Search saved.',{exact:true})).toBeVisible();
 }
 await page.getByRole('button',{name:'Choose saved lists',exact:true}).click();
 await page.getByRole('checkbox',{name:'All fictional Work tasks',exact:true}).check();await page.getByRole('checkbox',{name:'Fictional assignments',exact:true}).check();
 await page.getByRole('button',{name:'Show selected tasks',exact:true}).click();
 const results=page.getByRole('region',{name:'Combined Work tasks',exact:true});await expect(results).toContainText('1 matching saved item(s)');
 await results.getByRole('button',{name:'Open task',exact:true}).click();
 await expect(page.getByRole('region',{name:'Fictional plan for today',exact:true})).toContainText('2 saved step(s)');
});

test('Guided Setup resumes saved priorities and personalizes original Brief widgets',async({page})=>{
 const b=name=>page.getByRole('button',{name,exact:true}),c=name=>page.getByRole('checkbox',{name,exact:true});
 await b('Guided Setup').click();await c('Work & Career').check();await c('School & Learning').check();await b('Next').click();
 await c('Track degree progress').check();await c('Move work projects forward').check();await b('Pause setup').click();await b('Save and resume later').click();
 await expect(b('Resume setup')).toBeVisible();await page.reload();await b('Resume setup').click();await expect(c('Track degree progress')).toBeChecked();await expect(c('Move work projects forward')).toBeChecked();
 await b('Next').click();await c('Stay on top of work tasks').check();await b('Next').click();await b('Review finished setup').click();await b('Save my setup').click();
 const priorities=page.getByRole('region',{name:'Your priorities',exact:true});await expect(priorities.getByRole('link',{name:'Track degree progress',exact:true})).toHaveAttribute('href','/dev-school.html');
 await expect(page.getByRole('heading',{name:'Work projects',exact:true})).toBeVisible();await expect(page.getByRole('heading',{name:'Work tasks',exact:true})).toBeVisible();
 await b('Take a short tour').click();await b('Next tour step').click();await b('Next tour step').click();await b('Finish tour').click();await expect(b('Finish tour')).toHaveCount(0);
});

test('Quick Start previews a palette before applying it to the signed-in dashboard',async({page})=>{
 const button=name=>page.getByRole('button',{name,exact:true});
 await button('Quick Start').click();
 await page.getByRole('checkbox',{name:'Finances',exact:true}).check();await button('Next').click();
 await page.getByRole('checkbox',{name:'Follow my budget',exact:true}).check();await button('Next').click();
 const initial=await page.locator('body').getAttribute('data-theme');
 await page.getByRole('combobox',{name:'Color palette (optional)'}).selectOption('coastal');
 await expect(page.getByText('Coastal Blue preview',{exact:true})).toBeVisible();
 await button('Review finished setup').click();await expect(page.locator('body')).toHaveAttribute('data-theme',initial);
 await button('Save my setup').click();await expect(page.locator('body')).toHaveAttribute('data-theme','coastal');
 await page.reload();
 const priorities=page.getByRole('region',{name:'Your priorities',exact:true});
 await expect(priorities.getByRole('link',{name:'Follow my budget'})).toHaveAttribute('href','/dev-finances.html');
 await expect(page.locator('body')).toHaveAttribute('data-theme','coastal');
 await button('Optional connections').click();
 await expect(page.getByRole('navigation',{name:'Optional sources'}).getByRole('link',{name:'Review saved email'})).toHaveAttribute('href','#private-saved-mail-panel');
});

test('enlarged text wraps on phone and desktop, minimal motion persists until sign-out',async({page})=>{
 await page.getByRole('button',{name:'Appearance settings',exact:true}).click();
 await page.getByRole('combobox',{name:'Text size',exact:true}).selectOption('largest');
 await page.getByRole('combobox',{name:'Motion',exact:true}).selectOption('minimal');
 await page.getByRole('button',{name:'Review appearance changes'}).click();
 await expect(page.getByText('Text size: System size → Largest (150%)')).toBeVisible();
 await page.getByRole('button',{name:'Approve appearance save'}).click();await page.reload();
 await expect(page.locator('body')).toHaveAttribute('data-text-size','largest');
 await expect(page.locator('body')).toHaveAttribute('data-motion','minimal');
 for(const width of [390,1280]){
  await page.setViewportSize({width,height:844});
  await expectNoHorizontalOverflow(page);
  await expect(page.getByRole('button',{name:'Appearance settings',exact:true})).toHaveCSS('transition-duration','0s');
 }
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
 await expect(page.getByRole('button',{name:'Sign in',exact:true})).toBeVisible();
 await expect(page.locator('body')).not.toHaveAttribute('data-text-size','largest');
});

test('individual note and event colors remain on their originals across navigation',async({page})=>{
 const button=name=>page.getByRole('button',{name,exact:true});
 async function setColor(kind,label){
  await button('Change '+kind+' color').click();
  await page.getByRole('combobox',{name:new RegExp('^'+kind+' color$','i')}).selectOption({label});
  await button('Review '+kind+' color').click();
  await button('Approve appearance save').click();
  await expect(page.getByText('Appearance saved and checked.',{exact:true})).toBeVisible();
 }
 await page.goto('/dev-notes.html');
 await button('Open note').click();
 await setColor('note','Warning');
 await page.reload();
 await expect(page.getByRole('listitem').filter({hasText:'Fictional planning note'})).toHaveAttribute('data-category-color','warning');
 await page.goto('/dev-calendar.html');
 const day=page.getByRole('button',{name:/Fictional check-in.*matching events/});
 await day.click();
 await button('Open schedule event: Fictional check-in').click();
 await setColor('event','Positive');
 await expect(day.getByText('Fictional check-in',{exact:true})).toHaveAttribute('data-category-color','positive');
 await day.click();
 const schedule=page.getByRole('region',{name:'Date schedule'});
 await expect(schedule.getByRole('listitem').filter({hasText:'Fictional check-in'})).toHaveAttribute('data-category-color','positive');
});

test('School title search previews the filters and reopens a favorite course after reload',async({page})=>{
 const title='Fictional Values-Based Leadership';
 const searchField=page.getByRole('textbox',{name:'Search titles',exact:true});
 await searchField.fill('find School records about Leadership');
 await page.getByRole('button',{name:'Interpret search',exact:true}).click();
 await expect(page.locator('#private-search-intent-panel')).toContainText('School programs and courses');
 await page.getByRole('button',{name:'Search interpreted filters',exact:true}).click();
 const results=page.locator('[aria-labelledby="private-search-results-title"]');
 await results.locator('[data-private-search-school]').click();
 const details=page.locator('#private-search-school-panel');
 await expect(details.getByRole('heading',{name:title,exact:true})).toBeVisible();
 await details.getByRole('button',{name:'Manage course favorite',exact:true}).click();
 await page.getByLabel('Save this course in Favorites').check();
 await page.getByRole('button',{name:'Review favorite course change',exact:true}).click();
 await page.getByRole('button',{name:'Approve favorite course change',exact:true}).click();
 await expect(page.getByRole('button',{name:title,exact:true})).toBeVisible();
 await page.reload();
 await page.getByRole('button',{name:'Favorites',exact:true}).click();
 await page.getByRole('button',{name:'View favorite courses',exact:true}).click();
 await page.getByRole('button',{name:title,exact:true}).click();
 await expect(details).toContainText('Exact fictional course notes');
 await expect(details.getByRole('button',{name:'Manage course favorite'})).toBeVisible();
});

test('a favorite document reopens the private original from a different page',async({page})=>{
 const name='Fictional receipt.pdf';
 const library=page.locator('#private-document-library');
 await library.getByRole('button',{name:'Open my documents'}).click();
 await library.getByRole('button',{name:'Add a document'}).click();
 await library.locator('input[type=file]').setInputFiles({name,mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.5\nFictional receipt\n%%EOF')});
 await library.getByRole('button',{name:'Review private upload'}).click();
 await library.getByRole('button',{name:'Approve document save'}).click();
 await library.getByRole('button',{name:'Manage document favorite'}).click();
 await page.getByLabel('Save this document in Favorites').check();
 await page.getByRole('button',{name:'Review favorite document change'}).click();
 await page.getByRole('button',{name:'Approve favorite document change'}).click();
 await expect(page.getByRole('button',{name,exact:true})).toBeVisible();
 await page.goto('/dev-tasks.html');
 await page.getByRole('button',{name:'Favorites',exact:true}).click();
 await page.getByRole('button',{name:'View favorite documents',exact:true}).click();
 await page.getByRole('button',{name,exact:true}).click();
 await expect(library.getByRole('heading',{name,exact:true})).toBeFocused();
 const completed=page.waitForEvent('download');
 await library.getByRole('button',{name:'Download '+name,exact:true}).click();
 expect((await completed).suggestedFilename()).toBe(name);
});

test('compact Search widget focuses the original form and submits an area search',async({page,isMobile})=>{
 await page.goto('/dev-curation.html');
 await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();
 const settings=page.getByRole('region',{name:'The Curation layout settings'});
 await settings.getByLabel('Screen layout').selectOption(isMobile?'phone':'desktop');
 await settings.getByLabel('Widget type').selectOption('search');
 await settings.getByRole('button',{name:'Add widget',exact:true}).click();
 const searchSettings=settings.getByRole('listitem').filter({has:page.getByRole('heading',{name:'Search',exact:true})}).last();
 await searchSettings.getByLabel(/area filter/).selectOption('Work');
 await settings.getByRole('button',{name:'Review widget layout'}).click();
 await settings.getByRole('button',{name:'Approve widget layout save'}).click();
 const selection=page.getByRole('article',{name:'Search',exact:true}).getByRole('button',{name:'Search saved titles in Work'});
 await selection.click();
 const form=page.locator('#private-title-search');
 await expect(form.getByLabel('Search titles')).toBeFocused();
 await expect(form.getByLabel('Workspace section')).toHaveValue('Work');
 await form.getByLabel('Search titles').fill('Fictional');
 await form.getByRole('button',{name:'Search saved titles',exact:true}).click();
 await expect(page.locator('#private-search-results-title')).toBeVisible();
});

test('Daily Brief bills show a reviewed schedule for the day and honor finance concealment',async({page})=>{
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const billDay=new Date(Date.parse((await date.inputValue())+'T00:00:00Z')+86400000).toISOString().slice(0,10);
 const manager=page.locator('#private-manual-bills');
 await manager.getByRole('button',{name:'Open bills',exact:true}).click();
 await manager.getByRole('button',{name:'Add bill',exact:true}).click();
 await manager.getByLabel('Bill name').fill('Fictional internet for the Brief');
 await manager.getByLabel('First due date').fill(billDay);
 await manager.getByLabel('Expected amount').fill('45.00');
 await manager.getByRole('button',{name:'Review bill',exact:true}).click();
 await manager.getByRole('button',{name:'Approve and save',exact:true}).click();
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();
 await page.getByLabel('Date view',{exact:true}).selectOption('week');
 await page.getByLabel('Bills due',{exact:true}).selectOption('expanded');
 await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();
 await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 const section=page.locator('[data-private-brief-section="bills"]');
 await expect(section).not.toContainText('Fictional internet for the Brief');
 await section.getByRole('button',{name:'View bills for this week',exact:true}).click();
 const weekly=section.getByRole('region',{name:'Weekly bills'});
 await expect(weekly).toContainText('1 unpaid · 0 paid');
 await expect(weekly).not.toContainText('Fictional internet for the Brief');
 await weekly.getByRole('button',{name:'Open bill date '+billDay,exact:true}).click();
 await expect(date).toHaveValue(billDay);
 await section.getByRole('button',{name:'View bills due',exact:true}).click();
 await expect(section).toContainText('Fictional internet for the Brief · Due');
 await section.getByRole('button',{name:'Open schedule for Fictional internet for the Brief'}).click();
 await expect(section.getByRole('region',{name:'Original bill schedule'})).toContainText('One time');
 await expect(section).not.toContainText('$45.00');
 await page.getByRole('button',{name:'Hide financial details',exact:true}).click();
 await expect(section).toContainText('Financial details are hidden');
 await expect(section).not.toContainText('Fictional internet for the Brief');
});

test('Undo removal returns the chosen note through a separate restoration approval',async({page})=>{
 await page.goto('/dev-notes.html');
 const note=page.locator('li').filter({has:page.getByText('Fictional planning note',{exact:true})});
 await note.getByRole('button',{name:'Review removal',exact:true}).click();
 await page.getByRole('button',{name:'Approve removal',exact:true}).click();
 await expect(note).toHaveCount(0);
 await page.getByRole('button',{name:'Undo removal',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Restore this item?',exact:true})).toBeVisible();
 await expect(note).toHaveCount(0);
 await page.getByRole('button',{name:'Approve restore',exact:true}).click();
 await expect(note.getByRole('button',{name:'Open note',exact:true})).toBeVisible();
 await expect(page.getByRole('button',{name:'Undo removal',exact:true})).toHaveCount(0);
});

test('monthly budget navigation preserves the selected view and conceals amounts on return',async({page})=>{
 await page.goto('/dev-finances.html');
 const panel=page.locator('#private-manual-budget');
 const button=name=>panel.getByRole('button',{name,exact:true});
 await panel.getByLabel('Month containing').fill('2028-02-18');
 await button('Open budget').click();
 await button('Create budget').click();
 await panel.getByLabel('Planned income').fill('450.00');
 await button('Review budget').click();
 await expect(button('Next month')).toHaveCount(0);
 await button('Approve budget save').click();
 await button('Show amounts').click();
 await expect(panel).toContainText('$450.00');
 await button('Next month').click();
 await expect(panel).toContainText('2028-03-01 through 2028-03-31');
 await expect(panel).toContainText('No saved budget for this period.');
 await button('Previous month').click();
 await expect(panel).toContainText('2028-02-01 through 2028-02-29');
 await expect(button('Show amounts')).toBeVisible();
 await expect(panel).not.toContainText('$450.00');
 await button('Choose another period').click();
 await panel.getByLabel('Month containing').fill('2028-09-01');
 await button('Find saved months').click();
 await expect(panel).toContainText('Saved monthly budgets for 2028');
 await expect(panel).not.toContainText('$450.00');
 await expect(button('Open September budget')).toHaveCount(0);
 await button('Open February transactions').click();
 await expect(panel).toContainText('2028-02-01 through 2028-02-29');
 await expect(panel.getByRole('heading',{name:'Manual transactions'})).toBeVisible();
 await button('Choose another period').click();
 await panel.getByLabel('Month containing').fill('2027-12-27');
 await button('Open transaction history').click();
 await button('Next month').click();
 await expect(panel.getByRole('heading',{name:'Manual transactions'})).toBeVisible();
 await expect(panel).toContainText('2028-01-01 through 2028-01-31');
 await expect(button('Add transaction')).toBeVisible();
 await button('Choose another period').click();
 await panel.getByRole('combobox',{name:'Period',exact:true}).selectOption('pay_period');
 await panel.getByLabel('Start date').fill('2028-03-24');
 await panel.getByLabel('End date').fill('2028-04-10');
 await button('Open budget').click();
 await button('Create budget').click();await panel.getByLabel('Planned income').fill('220.00');
 await button('Review budget').click();await button('Approve budget save').click();
 await button('Choose another period').click();await button('Browse saved periods').click();
 const saved=panel.getByRole('region',{name:'Pay period · 2028-03-24 through 2028-04-10',exact:true});
 await expect(saved).toBeVisible();await expect(panel).not.toContainText('$220.00');
 await saved.getByRole('button',{name:'Open transactions',exact:true}).click();
 await expect(panel.getByRole('heading',{name:'Manual transactions'})).toBeVisible();
 await expect(panel).toContainText('2028-03-24 through 2028-04-10');
});

test('Daily Brief Routines opens the original and follows its next saved occurrence',async({page})=>{
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const day=await date.inputValue();
 const tomorrow=new Date(Date.parse(day+'T00:00:00Z')+86400000).toISOString().slice(0,10);
 const title='Fictional morning stretch',menu=page.locator('#private-quick-add');
 await menu.locator('summary').click();
 await menu.getByRole('button',{name:'Routine',exact:true}).click();
 await page.locator('[name="create-title"]').fill(title);
 await page.locator('[name="create-day"]').fill(day);
 await page.locator('[name="create-routine-frequency"]').selectOption('daily');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);

 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();
 await page.getByLabel('Routines',{exact:true}).selectOption('expanded');
 await page.getByLabel('Date view',{exact:true}).selectOption('week');
 await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();
 await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();

 const routines=page.locator('[data-private-brief-section="routines"]');
 const original=routines.getByRole('listitem').filter({hasText:title});
 await expect(original).toContainText('Due');
 await original.getByRole('button',{name:'Open task',exact:true}).click();
 await expect(page.locator('#private-task-details-title')).toHaveText(title);
 await page.getByRole('button',{name:'Change task color',exact:true}).click();
 await page.getByRole('combobox',{name:'Task color',exact:true}).selectOption({label:'Warning'});
 await page.getByRole('button',{name:'Review task color',exact:true}).click();
 await page.getByRole('button',{name:'Approve appearance save',exact:true}).click();
 await expect(page.getByText('Appearance saved and checked.',{exact:true})).toBeVisible();
 await expect(original).toHaveAttribute('data-category-color','warning');

 const due=page.locator('[data-private-brief-section="dueTasks"]').getByRole('listitem').filter({hasText:title});
 await due.getByRole('button',{name:'Review completion',exact:true}).click();
 await page.getByRole('button',{name:'Approve completion and next chore',exact:true}).click();
 await expect(original).toContainText('Complete');
 await expect(original).toHaveAttribute('data-category-color','warning');
 const week=page.locator('[data-private-brief-summary-day="'+tomorrow+'"]');
 await expect(page.locator('[data-private-brief-summary-day="'+day+'"]')).toContainText('0 due · 1 complete');
 await expect(week).toContainText('1 due · 0 complete');
 await page.getByRole('button',{name:'Show Daily Brief for '+tomorrow,exact:true}).click();
 await expect(date).toHaveValue(tomorrow);
 await expect(original).toContainText('Due');
});

test('a named project template survives reload and opens a separately reviewed project draft',async({page})=>{
 await page.goto('/dev-tasks.html');
 const button=name=>page.getByRole('button',{name,exact:true});
 const title=page.getByLabel('Project title',{exact:true});
 const details=page.getByLabel('Project details',{exact:true});
 await button('View projects').click();
 await button('Add a project').click();
 await title.fill('Fictional independent project');
 await details.fill('\nReusable project details');
 await page.getByLabel('Project status',{exact:true}).selectOption('Active');
 await page.getByLabel('Template name',{exact:true}).fill('Fictional recurring launch');
 await button('Review saving as template').click();
 await expect(page.getByRole('region',{name:'Review project template'})).toContainText('Fictional independent project');
 await button('Approve template save').click();
 await expect(page.getByText('Project template saved.',{exact:true})).toBeVisible();
 await page.reload();
 await button('View projects').click();
 await expect(page.locator('li.item').getByText('Fictional independent project',{exact:true})).toHaveCount(0);
 await button('Project templates').click();
 await button('Fictional recurring launch').click();
 await expect(title).toHaveValue('Fictional independent project');
 await expect(details).toHaveValue('\nReusable project details');
 await expect(page.getByLabel('Project status',{exact:true})).toHaveValue('Planned');
 await button('Review project').click();
 await button('Approve project save').click();
 await expect(page.locator('li.item').filter({hasText:'Fictional independent project'})).toContainText('Planned');
});

test('Daily Brief switches households and dates and ignores counts returned after relock',async({context,page})=>{
 const panel=page.getByRole('region',{name:'Household Brief',exact:true});
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 await expect(page.getByText('Fictional plan for today',{exact:true})).toBeVisible();
 const today=await date.inputValue();
 const offset=Number(today.slice(-2));
 await panel.getByRole('button',{name:'Choose a Household'}).click();
 const choice=panel.getByRole('combobox',{name:'Household'});
 await choice.selectOption({label:'Fictional Birch Household'});
 await expect(panel).toContainText(`For ${today} · ${10+offset} due tasks`);
 await choice.selectOption({label:'Fictional Maple Household'});
 await expect(panel).toContainText(`For ${today} · ${20+offset} due tasks`);

 const nextDate='2099-11-19';
 await date.fill(nextDate);
 await page.getByRole('button',{name:'Show date',exact:true}).click();
 await expect(panel).toContainText(`For ${nextDate} · 39 due tasks`);
 await expect(page.getByRole('heading',{name:'Workspace events on '+nextDate,exact:true})).toBeVisible();
 const dueTasks=page.locator('[data-private-brief-section="dueTasks"]');
 await expect(dueTasks.getByText('Fictional plan for today',{exact:true})).toBeVisible();

 const ready=Promise.withResolvers(),release=Promise.withResolvers(),delivered=Promise.withResolvers();
 const birch='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 let held=false;
 await page.route('**/auth/workspace/household-brief/day',async route=>{
  if(held||route.request().postDataJSON().householdId!==birch)return route.continue();
  held=true;
  try{
   const response=await route.fetch();
   const {summary}=await response.json();
   ready.resolve(summary);
   await release.promise;
   await route.fulfill({response});
  }catch(error){ready.reject(error);throw error;}
  finally{delivered.resolve();}
 });
 try{
  await choice.selectOption({label:'Fictional Birch Household'});
  expect(await ready.promise).toMatchObject({day:nextDate,dueTasks:29});
  expect((await context.request.post('/__test/household-lock',{
   headers:{'X-CC-Fictional-Test':'household-lock-in-memory-only'},
  })).status()).toBe(204);
  await page.evaluate(()=>{
   const channel=new BroadcastChannel('cc-workspace-search-lock');
   channel.postMessage('lock');
   channel.close();
  });
  await expect(panel).toContainText(`For ${nextDate} · 0 due tasks`);
 }finally{release.resolve();}
 await delivered.promise;
 await expect(panel).toContainText(`For ${nextDate} · 0 due tasks`);
 await expectNoHorizontalOverflow(page);
 const narrative=page.getByRole('region',{name:'Your saved-record summary'});
 await expect(narrative).toContainText(`Household on ${nextDate}: 0 open tasks`);
 await page.getByRole('button',{name:'Customize Daily Brief',exact:true}).click();
 await page.getByRole('combobox',{name:'Household Brief',exact:true}).selectOption('hidden');
 await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();
 await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 await expect(panel).toHaveCount(0);
 await expect(narrative).not.toContainText('Household on');
 await expect(dueTasks).toBeVisible();
});

test('Daily Brief saves reviewed refresh preferences and ignores record notices in manual-only mode',async({page})=>{
 const customize=page.getByRole('button',{name:'Customize Daily Brief',exact:true});
 const morning=page.getByRole('checkbox',{name:'Refresh after 7 a.m. Eastern',exact:true});
 const changes=page.getByRole('checkbox',{name:'Refresh when records change',exact:true});
 const briefRequest=request=>new URL(request.url()).pathname==='/auth/workspace/brief';
 const sendRecordNotice=()=>page.evaluate(()=>{
  document.activeElement?.blur();
  const channel=new BroadcastChannel('curated-chaos-private-session-v1');
  channel.postMessage({type:'brief-records-updated',owner:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'});
  channel.close();
 });
 await expect(page.getByRole('heading',{name:'Due and overdue tasks',exact:true})).toBeVisible();
 await Promise.all([page.waitForResponse(response=>briefRequest(response.request())&&response.ok()),sendRecordNotice()]);
 await expect(page.getByText(/Refreshed after saved records changed\./)).toBeVisible();
 await customize.click();
 await morning.uncheck();
 await changes.uncheck();
 await page.getByRole('button',{name:'Review Brief layout',exact:true}).click();
 const review=page.locator('[aria-labelledby="private-brief-layout-review-title"]');
 await expect(review).toContainText('Refresh when records change');
 await expect(review).toContainText('Off');
 await page.getByRole('button',{name:'Approve Brief layout',exact:true}).click();
 await expect(customize).toBeVisible();
 // Keep the simulated browser slightly ahead of the real fixture server's expiry clock.
 await page.clock.install({time:new Date(Date.now()+2000)});
 await page.reload();
 await customize.click();
 await expect(morning).not.toBeChecked();
 await expect(changes).not.toBeChecked();
 await page.getByRole('button',{name:'Cancel layout changes',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Due and overdue tasks',exact:true})).toBeVisible();
 let reads=0;
 page.on('request',request=>{if(briefRequest(request))reads++;});
 await sendRecordNotice();
 await page.clock.runFor(61000);
 expect(reads).toBe(0);
 await Promise.all([
  page.waitForResponse(response=>briefRequest(response.request())&&response.ok()),
  page.getByRole('button',{name:'Fetch latest',exact:true}).click(),
 ]);
 expect(reads).toBe(1);
});

test('confirmed Project and School saves publish Daily Brief refresh notices',async({page})=>{
 const observeRefreshNotices=()=>page.evaluate(()=>{
  window.fixtureBriefNotices=[];
  window.fixtureBriefChannel=new BroadcastChannel('curated-chaos-private-session-v1');
  window.fixtureBriefChannel.onmessage=({data})=>{
   if(data?.type==='brief-records-updated')window.fixtureBriefNotices.push(data.owner);
  };
 });
 const notices=()=>page.evaluate(()=>window.fixtureBriefNotices);
 const expectedOwner='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

 await page.goto('/dev-tasks.html');
 await observeRefreshNotices();
 await page.getByRole('button',{name:'View projects',exact:true}).click();
 await page.getByRole('button',{name:'Add a project',exact:true}).click();
 await page.getByLabel('Project title',{exact:true}).fill('Fictional refresh project');
 await page.getByRole('button',{name:'Review project',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve project save',exact:true})).toBeVisible();
 expect(await notices()).toEqual([]);
 await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();
 await expect.poll(notices).toEqual([expectedOwner]);

 await page.goto('/dev-dashboard.html');
 await observeRefreshNotices();
 await page.getByRole('button',{name:'View saved School',exact:true}).click();
 await page.getByRole('button',{name:'Open School record: Fictional Values-Based Leadership',exact:true}).click();
 await page.getByRole('button',{name:'Edit saved School record',exact:true}).click();
 await page.getByLabel('Notes',{exact:true}).fill('Fictional refresh course notes');
 await page.getByRole('button',{name:'Review School metadata changes',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve School metadata changes',exact:true})).toBeVisible();
 expect(await notices()).toEqual([]);
 await page.getByRole('button',{name:'Approve School metadata changes',exact:true}).click();
 await expect(page.locator('#private-school-panel')).toContainText('School metadata saved.');
 await expect.poll(notices).toEqual([expectedOwner]);
});

test('Brief snapshot history requires approval and preserves current Brief when access changes', async ({page}) => {
 test.skip(process.env.CC_TEST_BRIEF_HISTORY !== '1', 'Requires the opt-in fictional Brief history fixture');
 const history = page.getByRole('region', {name:'Brief snapshot history'});
 const current = page.locator('#private-brief-narrative');
 const captures = [];
 page.on('request', request => {
  if (request.url().endsWith('/brief-history/capture')) captures.push(request.postDataJSON());
 });
 await expect(current).toBeVisible();
 await history.getByRole('button', {name:'Review snapshot capture'}).click();
 await history.getByRole('button', {name:'Cancel snapshot capture'}).click();
 expect(captures).toHaveLength(0);
 await history.getByRole('button', {name:'Review snapshot capture'}).click();
 await history.getByRole('button', {name:'Approve snapshot capture'}).click();
 await expect(history.getByRole('status')).toContainText('Snapshot saved');
 expect(captures).toHaveLength(1);
 expect(captures[0].approved).toBe(true);
 await history.getByRole('button', {name:'Browse saved snapshots'}).click();
 await history.getByRole('button', {name:/Open snapshot for/}).click();
 await expect(history.getByRole('heading', {name:/Historical counts for/})).toBeVisible();
 await expect(current).toBeVisible();
 await expectNoHorizontalOverflow(page);
 const lock = await page.request.post('/__test/household-lock', {headers:{'X-CC-Fictional-Test':'household-lock-in-memory-only'}});
 expect(lock.status()).toBe(204);
 await page.evaluate(() => {
  const channel = new BroadcastChannel('cc-workspace-search-lock');
  channel.postMessage('lock');
  channel.close();
 });
 await expect(history.getByRole('heading', {name:/Historical counts for/})).toHaveCount(0);
 await history.getByRole('button', {name:'Browse saved snapshots'}).click();
 await expect(history.getByText('No available snapshots on this page.')).toBeVisible();
 await expect(current).toBeVisible();
});

test('Brief snapshot history keeps the current Brief visible when capture is interrupted', async ({page}) => {
 test.skip(process.env.CC_TEST_BRIEF_HISTORY !== '1', 'Requires the opt-in fictional Brief history fixture');
 const history = page.getByRole('region', {name:'Brief snapshot history'});
 await page.route('**/brief-history/capture', route => route.abort());
 await history.getByRole('button', {name:'Review snapshot capture'}).click();
 await history.getByRole('button', {name:'Approve snapshot capture'}).click();
 await expect(history.getByRole('status')).toContainText('Capture could not be confirmed');
 await expect(page.locator('#private-brief-narrative')).toBeVisible();
});

test('Brief snapshot history controls are absent without the opt-in', async ({page}) => {
 test.skip(process.env.CC_TEST_BRIEF_HISTORY === '1', 'Requires the default fictional preview');
 await expect(page.locator('#private-brief-narrative')).toBeVisible();
 await expect(page.getByRole('region', {name:'Brief snapshot history'})).toHaveCount(0);
});

test('saved Groceries widget reopens its original task after reload',async({page,isMobile})=>{
 const title='Fictional widget oats';
 await page.locator('#private-quick-add summary').click();
 await page.getByRole('button',{name:'Grocery item',exact:true}).click();
 await page.locator('[name="create-title"]').fill(title);
 await page.locator('#private-quick-fields summary').click();
 const quantity=page.getByLabel('Quantity',{exact:true});
 await expect(quantity).toBeVisible();
 await quantity.fill('2 bags');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(page.getByText('Task created and checked.',{exact:false})).toBeVisible();

 await page.goto('/dev-curation.html');
 await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();
 const settings=page.getByRole('region',{name:'The Curation layout settings'});
 await settings.getByLabel('Screen layout').selectOption(isMobile?'phone':'desktop');
 await settings.getByLabel('Widget type').selectOption('groceries');
 await settings.getByRole('button',{name:'Add widget',exact:true}).click();
 await settings.getByRole('button',{name:'Review widget layout'}).click();
 await settings.getByRole('button',{name:'Approve widget layout save'}).click();
 const widget=page.getByRole('article',{name:'Groceries',exact:true});
 await expect(widget).toContainText(title);
 await page.reload();
 const item=widget.getByRole('listitem').filter({hasText:title});
 await expect(item).toContainText('2 bags');
 await item.getByRole('button',{name:'Open task',exact:true}).click();
 await expect(page.locator('#private-task-details-title')).toHaveText(title);
});

test('Quick Add dictation inserts reviewed text before record approval',async({page})=>{
 await page.addInitScript(()=>{
  class FictionalRecognition{
   get processLocally(){return this.local;}
   set processLocally(value){this.local=value;}
   start(){
    if(this.processLocally!==true)throw Error('Fictional recognition requires local mode.');
    queueMicrotask(()=>this.onresult?.({results:[{isFinal:true,0:{transcript:'Fictional dictated draft'}}]}));
   }
   abort(){}
  }
  Object.defineProperty(window,'SpeechRecognition',{configurable:true,value:FictionalRecognition});
 });
 await page.goto('/dev-notes.html');
 const menu=page.locator('#private-quick-add');
 await menu.locator('summary').click();
 await menu.getByRole('button',{name:'Task',exact:true}).click();
 const title=page.locator('[name="create-title"]');
 await page.getByRole('button',{name:'Dictate title on this device',exact:true}).click();
 const transcript=page.getByLabel('Review transcript',{exact:true});
 await expect(transcript).toHaveValue('Fictional dictated draft');
 await expect(title).toHaveValue('');
 await transcript.fill('Fictional reviewed transcript');
 await page.getByRole('button',{name:'Use this text',exact:true}).click();
 await expect(title).toHaveValue('Fictional reviewed transcript');
 await expect(page.getByRole('button',{name:'Approve task creation',exact:true})).toHaveCount(0);
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await expect(page.getByRole('button',{name:'Approve task creation',exact:true})).toBeVisible();
});

test('Cleaning and Deliveries widgets keep separate original Home tasks',async({page,isMobile})=>{
 await page.goto('/dev-home.html');
 const create=page.locator('#private-task-new');
 const approve=page.getByRole('button',{name:'Approve task creation',exact:true});
 const review=page.getByRole('button',{name:'Review new task',exact:true});
 await create.click();
 await page.locator('[name="create-title"]').fill('Fictional widget cleaning');
 await page.getByLabel('Room',{exact:true}).fill('Fictional kitchen');
 await review.click();
 await approve.click();
 await expect(page.getByRole('region',{name:'Home & Household widgets'})).toContainText('Fictional widget cleaning');
 await create.click();
 await page.locator('[name="create-title"]').fill('Fictional widget delivery');
 const tracking=page.locator('#private-task-create-form select[name="create-delivery-status"]');
 await expect(tracking).toBeVisible();
 await tracking.selectOption('shipped');
 await page.getByLabel('Order date',{exact:true}).fill('2026-01-01');
 await review.click();
 await approve.click();
 await expect(page.getByRole('region',{name:'Home & Household widgets'})).toContainText('Fictional widget delivery');

 await page.goto('/dev-curation.html');
 await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();
 const settings=page.getByRole('region',{name:'The Curation layout settings'});
 await settings.getByLabel('Screen layout').selectOption(isMobile?'phone':'desktop');
 for(const type of ['cleaning','deliveries']){
  await settings.getByLabel('Widget type').selectOption(type);
  await settings.getByRole('button',{name:'Add widget',exact:true}).click();
 }
 await settings.getByRole('button',{name:'Review widget layout'}).click();
 await settings.getByRole('button',{name:'Approve widget layout save'}).click();
 await expect(page.getByRole('article',{name:'Deliveries',exact:true})).toBeVisible();
 await page.reload();
 for(const [widget,title,other,detail] of [
  ['Cleaning','Fictional widget cleaning','Fictional widget delivery','Fictional kitchen'],
  ['Deliveries','Fictional widget delivery','Fictional widget cleaning','Delivery: shipped'],
 ]){
  const card=page.getByRole('article',{name:widget,exact:true});
  const item=card.getByRole('listitem').filter({hasText:title});
  await expect(item).toContainText(detail);
  await expect(card).not.toContainText(other);
  await item.getByRole('button',{name:'Open task',exact:true}).click();
  await expect(page.locator('#private-task-details-title')).toHaveText(title);
  await page.getByRole('button',{name:'Close task',exact:true}).click();
 }
});

test('saved Routines widget opens its original Home occurrence after reload',async({page,isMobile})=>{
 const title='Fictional widget routine';
 await page.goto('/dev-home.html');
 const menu=page.locator('#private-quick-add');
 await menu.locator('summary').click();
 await menu.getByRole('button',{name:'Routine',exact:true}).click();
 const form=page.locator('#private-task-create-form');
 await form.locator('[name="create-section"]').selectOption('Home');
 await form.locator('[name="create-title"]').fill(title);
 await form.locator('[name="create-routine-frequency"]').selectOption('daily');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(form).toHaveCount(0);

 await page.goto('/dev-curation.html');
 await page.getByRole('button',{name:'Customize The Curation',exact:true}).click();
 const settings=page.getByRole('region',{name:'The Curation layout settings'});
 await settings.getByLabel('Screen layout').selectOption(isMobile?'phone':'desktop');
 await settings.getByLabel('Widget type').selectOption('routines');
 await settings.getByRole('button',{name:'Add widget',exact:true}).click();
 await settings.getByRole('button',{name:'Review widget layout'}).click();
 await settings.getByRole('button',{name:'Approve widget layout save'}).click();
 const card=page.getByRole('article',{name:'Routines',exact:true});
 await expect(card).toContainText(title);
 await page.reload();
 const item=card.getByRole('listitem').filter({hasText:title});
 await item.getByRole('button',{name:'Open task',exact:true}).click();
 await expect(page.locator('#private-task-details-title')).toHaveText(title);
});

test('Quick Add settings follow the signed-in profile between workspaces',async({page})=>{
 let saves=0;
 page.on('request',request=>{if(request.url().endsWith('/quick-add-layout/save'))saves++;});
 await page.goto('/dev-notes.html');
 const menu=page.locator('#private-quick-add');
 await menu.locator('summary').click();
 await menu.getByRole('button',{name:'Quick Add settings',exact:true}).click();
 const settings=page.getByRole('region',{name:'Quick Add settings',exact:true});
 await settings.locator('select[name="quick-destination-task"]').selectOption('School',{timeout:7000});
 await settings.getByLabel('Open task details by default',{exact:true}).check();
 await settings.getByRole('button',{name:'Review Quick Add settings',exact:true}).click();
 await expect(settings.getByRole('group',{name:'Task',exact:true})).toContainText('School · Details expanded');
 expect(saves).toBe(0);
 await settings.getByRole('button',{name:'Approve Quick Add settings',exact:true}).click();
 await expect(settings).toHaveCount(0);
 expect(saves).toBe(1);
 await page.goto('/dev-work.html');
 await menu.locator('summary').click();
 await menu.getByRole('button',{name:'Task',exact:true}).click();
 await expect(page.locator('[name="create-section"]')).toHaveValue('School');
 await expect(page.locator('#private-quick-fields')).toHaveJSProperty('open',true);
 await page.getByRole('button',{name:'Discard draft and fetch latest',exact:true}).click();
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);
});

test('R24 pasted email excerpt requires approval before a private task is saved',async({page})=>{
 const title='Fictional parcel delivery';
 const excerpt='Your package has shipped.';
 let saves=0;
 let mailReads=0;
 page.on('request',request=>{
  const path=new URL(request.url()).pathname;
  if(path.endsWith('/tasks/create-save'))saves++;
  if(path.includes('/saved-mail')||path.includes('/gmail'))mailReads++;
 });
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(title);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill(excerpt);
 await mail.getByRole('button',{name:'Prepare task draft',exact:true}).click();
 const form=page.locator('#private-task-create-form');
 await expect(form.locator('[name="create-title"]')).toHaveValue(title);
 await expect(form.locator('[name="create-description"]')).toHaveValue(
  'Manually pasted email excerpt\n'+excerpt+'\n\nPossible categories: Delivery. Confirm before saving.',
 );
 await expect(form.locator('[name="create-day"]')).toHaveValue('');
 await form.getByRole('button',{name:'Review new task',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Create this private task?',exact:true})).toBeVisible();
 expect(saves).toBe(0);
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(form).toHaveCount(0);
 expect(saves).toBe(1);
 expect(mailReads).toBe(0);
 await page.goto('/dev-tasks.html');
 await expect(page.locator('li').filter({has:page.getByText(title,{exact:true})})).toHaveCount(1);
});

test('R24 pasted email can become a reviewed Home delivery',async({page})=>{
 const title='Fictional email parcel';
 let saves=0;
 page.on('request',request=>{if(request.url().endsWith('/tasks/create-save'))saves++;});
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(title);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Your package has shipped.');
 await mail.getByRole('button',{name:'Prepare Home delivery draft',exact:true}).click();
 const form=page.locator('#private-task-create-form');
 const review=form.getByRole('button',{name:'Review new task',exact:true});
 const approve=page.getByRole('button',{name:'Approve task creation',exact:true});
 await review.click();
 await expect(page.getByText('Select a tracking state and enter your order date for this Home delivery.',{exact:true})).toBeVisible();
 await form.locator('[name="create-delivery-status"]').selectOption('shipped');
 await form.getByLabel('Order date',{exact:true}).fill('2026-01-01');
 await review.click();
 await expect(approve).toBeVisible();
 expect(saves).toBe(0);
 await approve.click();
 await expect(form).toHaveCount(0);
 expect(saves).toBe(1);
 await page.goto('/dev-tasks.html');
 const row=page.locator('li').filter({has:page.getByText(title,{exact:true})});
 await expect(row).toHaveCount(1);
 await row.getByRole('button',{name:'Open task',exact:true}).click();
 const details=page.getByRole('region',{name:title,exact:true});
 await expect(details).toContainText('Delivery: shipped');
 await details.getByRole('button',{name:'Close task',exact:true}).click();
 await row.getByRole('button',{name:'Edit task',exact:true}).click();
 await expect(form.getByLabel('Order date',{exact:true})).toHaveValue('2026-01-01');
});

test('R24 pasted email can become a reviewed Calendar appointment',async({page})=>{
 const title='Fictional appointment reminder';
 const briefDate=page.getByLabel('Brief date',{exact:true});
 await expect(briefDate).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const appointmentDay=await briefDate.inputValue();
 let saves=0;
 page.on('request',request=>{if(request.url().endsWith('/events/create-save'))saves++;});
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(title);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Appointment confirmed. Please check the time with the office.');
 await mail.getByRole('button',{name:'Prepare Calendar appointment draft',exact:true}).click();
 const form=page.locator('#private-task-create-form');
 await expect(form.locator('[name="create-title"]')).toHaveValue(title);
 await expect(form.locator('[name="create-day"]')).toHaveValue('');
 await expect(form.locator('[name="create-time"]')).toHaveValue('');
 await form.locator('[name="create-day"]').fill(appointmentDay);
 await form.locator('[name="create-time"]').fill('14:30');
 await form.locator('[name="create-location"]').fill('Fictional clinic');
 await expect(form.locator('[name="create-day"]')).toHaveValue(appointmentDay);
 await form.getByRole('button',{name:'Review event creation',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Create this workspace event?',exact:true})).toBeVisible();
 expect(saves).toBe(0);
 await page.getByRole('button',{name:'Approve event creation',exact:true}).click();
 await expect(form).toHaveCount(0);
 expect(saves).toBe(1);
 const row=page.locator('li').filter({has:page.getByText(title,{exact:true})});
 await row.getByRole('button',{name:'Open event',exact:true}).click();
 await expect(page.getByRole('region',{name:title,exact:true})).toContainText('Fictional clinic');
});

test('R24 pasted email can become a reviewed bill',async({page})=>{
 const label='Fictional electricity invoice';
 let saves=0;
 page.on('request',request=>{if(request.url().endsWith('/manual-bills/save'))saves++;});
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(label);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Payment due. Please check the invoice for the amount.');
 await mail.getByRole('button',{name:'Prepare bill draft',exact:true}).click();
 const panel=page.locator('#private-manual-bills');
 await expect(panel.getByLabel('Bill name',{exact:true})).toHaveValue(label);
 await expect(panel.getByLabel('First due date',{exact:true})).toHaveValue('');
 await expect(panel.getByLabel('Expected amount',{exact:true})).toHaveValue('');
 await panel.getByLabel('First due date',{exact:true}).fill('2026-01-31');
 await panel.getByLabel('Expected amount',{exact:true}).fill('42.50');
 await panel.getByRole('button',{name:'Review bill',exact:true}).click();
 const approve=panel.getByRole('button',{name:'Approve and save',exact:true});
 await expect(approve).toBeVisible();
 expect(saves).toBe(0);
 await approve.click();
 await expect(panel.getByRole('button',{name:label,exact:true})).toBeVisible();
 expect(saves).toBe(1);
 await page.goto('/dev-finances.html');
 await panel.getByRole('button',{name:'Open bills',exact:true}).click();
 await expect(panel.getByRole('button',{name:label,exact:true})).toHaveCount(1);
});

for(const failure of ['before write','after commit']){
 test('R24 reviewed bill cancel and interrupted save '+failure,async({page})=>{
  const label='Fictional interrupted invoice',mail=page.locator('#private-saved-mail-panel');
  const panel=page.locator('#private-manual-bills'),bill=panel.getByRole('button',{name:label,exact:true});
  const button=name=>panel.getByRole('button',{name,exact:true});
  let saves=0;
  async function review(){
   const subject=mail.getByLabel('Subject',{exact:true});
   if(!await subject.isVisible())await mail.getByText('Paste email excerpt',{exact:true}).click();
   await subject.fill(label);
   await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Fictional statement. Payment due.');
   await mail.getByRole('button',{name:'Prepare bill draft',exact:true}).click();
   await panel.getByLabel('First due date',{exact:true}).fill('2026-01-31');
   await panel.getByLabel('Expected amount',{exact:true}).fill('42.50');
   await button('Review bill').click();
   await expect(button('Approve and save')).toBeVisible();
  }
  await page.route('**/auth/workspace/manual-bills/save',async route=>{
   saves++;
   if(failure==='after commit')expect((await route.fetch({maxRedirects:0})).ok()).toBe(true);
   await route.abort('failed');
  });
  await review();
  expect(saves).toBe(0);
  await button('Back to edit').click();
  await button('Cancel edit').click();
  await expect(button('Add bill')).toBeVisible();
  await expect(bill).toHaveCount(0);
  expect(saves).toBe(0);
  await review();
  await button('Approve and save').click();
  await expect(panel.getByRole('status')).toContainText('Save could not be confirmed');
  await expect(button('Approve and save')).toHaveCount(0);
  await page.goto('/dev-finances.html');
  await button('Open bills').click();
  await expect(button('Add bill')).toBeVisible();
  await expect(bill).toHaveCount(failure==='after commit'?1:0);
  expect(saves).toBe(1);
 });
}

test('R24 pasted email can become a reviewed receipt expense',async({page})=>{
 const subject='Fictional bookstore receipt';
 const date=page.getByLabel('Brief date',{exact:true});
 await expect(date).toHaveValue(/^\d{4}-\d{2}-\d{2}$/);
 const day=await date.inputValue();
 let saves=0;
 page.on('request',request=>{if(request.url().endsWith('/manual-budgets/save'))saves++;});
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(subject);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Thank you for your order.');
 await mail.getByRole('button',{name:'Prepare receipt expense draft',exact:true}).click();
 const panel=page.locator('#private-manual-budget');
 await expect(panel.getByLabel('Description (optional)',{exact:true})).toHaveValue(subject);
 for(const name of ['Date','Total amount','Category']){
  await expect(panel.getByLabel(name,{exact:true})).toHaveValue('');
 }
 const receipt=panel.getByRole('row').filter({hasText:subject});
 const approve=panel.getByRole('button',{name:'Approve transaction save',exact:true});
 async function reviewReceipt(){
  await panel.getByLabel('Date',{exact:true}).fill(day);
  await panel.getByLabel('Total amount',{exact:true}).fill('12.50');
  await panel.getByLabel('Category',{exact:true}).fill('Books');
  await panel.getByRole('button',{name:'Review transaction',exact:true}).click();
  await expect(approve).toBeVisible();
  expect(saves).toBe(0);
 }
 await reviewReceipt();
 await panel.getByRole('button',{name:'Back to edit',exact:true}).click();
 await panel.getByRole('button',{name:'Cancel edit',exact:true}).click();
 await expect(panel.getByRole('button',{name:'Add transaction',exact:true})).toBeVisible();
 await expect(receipt).toHaveCount(0);
 expect(saves).toBe(0);
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(subject);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Thank you for your order.');
 await mail.getByRole('button',{name:'Prepare receipt expense draft',exact:true}).click();
 await expect(panel.getByLabel('Description (optional)',{exact:true})).toHaveValue(subject);
 await reviewReceipt();
 await approve.click();
 await expect(panel.getByRole('button',{name:'Add transaction',exact:true})).toBeVisible();
 await expect(receipt).toHaveCount(1);
 expect(saves).toBe(1);
});

test('R24 pasted email can become a reviewed job application',async({page,isMobile})=>{
 const title='Fictional application acknowledgement';
 let saves=0;
 page.on('request',request=>{if(request.url().endsWith('/projects/save'))saves++;});
 await page.goto('/dev-work.html');
 await page.getByRole('button',{name:'Customize Work',exact:true}).click();
 await page.getByLabel('Screen layout',{exact:true}).selectOption(isMobile?'phone':'desktop');
 await page.getByLabel('Widget type',{exact:true}).selectOption('email');
 await page.getByRole('button',{name:'Add widget',exact:true}).click();
 await page.getByRole('button',{name:'Review widget layout',exact:true}).click();
 await page.getByRole('button',{name:'Approve widget layout save',exact:true}).click();
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 await mail.getByLabel('Subject',{exact:true}).fill(title);
 await mail.getByLabel('Plain-text excerpt',{exact:true}).fill('Your job application was received.');
 await mail.getByRole('button',{name:'Prepare job application draft',exact:true}).click();
 const editor=page.locator('#private-project-editor');
 await expect(editor.getByLabel('Project title',{exact:true})).toHaveValue(title);
 await expect(editor.getByLabel('Employer',{exact:true})).toHaveValue('');
 await expect(editor.getByLabel('Role or goal',{exact:true})).toHaveValue('');
 await editor.getByLabel('Employer',{exact:true}).fill('Fictional employer');
 await editor.getByLabel('Role or goal',{exact:true}).fill('Fictional analyst');
 await editor.getByLabel('Your application stage',{exact:true}).fill('Applied');
 await editor.getByRole('button',{name:'Review project',exact:true}).click();
 await expect(page.getByRole('region',{name:'Career details being saved'})).toContainText('Fictional employer · Fictional analyst · Applied');
 expect(saves).toBe(0);
 await page.getByRole('button',{name:'Approve project save',exact:true}).click();
 await expect(page.getByText('Project saved. Current filters still apply; tasks were not changed.',{exact:true})).toBeVisible();
 expect(saves).toBe(1);
});

test('R24 loads a local email excerpt and saves only after approval without reading Gmail',async({page})=>{
 const requests=[];
 page.on('request',request=>requests.push(new URL(request.url()).pathname));
 const mail=page.locator('#private-saved-mail-panel');
 await mail.getByText('Paste email excerpt',{exact:true}).click();
 const excerpt=mail.getByLabel('Plain-text excerpt',{exact:true});
 await excerpt.fill('Keep this until a supported file loads.');
 const picker=mail.getByLabel('Load a plain-text excerpt file',{exact:true});
 await picker.setInputFiles({name:'unsupported.html',mimeType:'text/html',buffer:Buffer.from('<p>Unsupported</p>')});
 await expect(mail.getByText(/Choose a UTF-8/)).toBeVisible();
 await expect(excerpt).toHaveValue('Keep this until a supported file loads.');
 for(const rejected of [
  {name:'invalid-utf8.txt',buffer:Buffer.from([0xc3,0x28])},
  {name:'oversized-excerpt.txt',buffer:Buffer.from('x'.repeat(751))},
  {name:'multipart.eml',buffer:Buffer.from('Content-Type: multipart/mixed; boundary=example\r\n\r\nUnsupported')}
 ]){
  await picker.setInputFiles({...rejected,mimeType:'text/plain'});
  await expect(picker).toHaveValue('');
  await expect(mail.getByText(/Choose a UTF-8/)).toBeVisible();
  await expect(excerpt).toHaveValue('Keep this until a supported file loads.');
 }
 await page.evaluate(()=>{
  const read=File.prototype.arrayBuffer;
  File.prototype.arrayBuffer=function(){
   if(this.name!=='delayed.txt')return read.call(this);
   return new Promise(resolve=>{window.releaseFictionalExcerpt=()=>resolve(read.call(this));});
  };
 });
 await picker.setInputFiles({name:'delayed.txt',mimeType:'text/plain',buffer:Buffer.from('Delayed content')});
 await mail.getByRole('button',{name:'Prepare task draft',exact:true}).click();
 await expect(mail.getByText('Wait for the excerpt file to finish loading.')).toBeVisible();
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);
 await excerpt.fill('Typed while the file was loading.');
 await page.evaluate(()=>window.releaseFictionalExcerpt());
 await expect(mail.getByText(/excerpt changed while the file was loading/)).toBeVisible();
 await expect(excerpt).toHaveValue('Typed while the file was loading.');
 await picker.setInputFiles({name:'fictional.txt',mimeType:'text/plain',buffer:Buffer.from('Your fictional order has shipped.')});
 await expect(excerpt).toHaveValue('Your fictional order has shipped.');
 await picker.setInputFiles({name:'fictional.eml',mimeType:'message/rfc822',buffer:Buffer.from(
  'Subject: Fictional file-import follow-up\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nYour fictional order has shipped.\r\n'
 )});
 await expect(mail.getByLabel('Subject',{exact:true})).toHaveValue('Fictional file-import follow-up');
 await expect(excerpt).toHaveValue('Your fictional order has shipped.');
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);
 await mail.getByRole('button',{name:'Prepare task draft',exact:true}).click();
 const form=page.locator('#private-task-create-form');
 const title='Fictional file-import follow-up';
 await expect(form.locator('[name="create-description"]')).toHaveValue(/Your fictional order has shipped/);
 await expect(form.locator('[name="create-title"]')).toHaveValue(title);
 await form.getByRole('button',{name:'Review new task',exact:true}).click();
 await expect(page.getByRole('heading',{name:'Create this private task?',exact:true})).toBeVisible();
 expect(requests.filter(path=>/saved-mail|\/gmail|create-save/.test(path))).toEqual([]);
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(form).toHaveCount(0);
 expect(requests.filter(path=>path.endsWith('/tasks/create-save'))).toHaveLength(1);
 expect(requests.filter(path=>/saved-mail|\/gmail/.test(path))).toEqual([]);
 await page.goto('/dev-tasks.html');
 await expect(page.locator('li').filter({has:page.getByText(title,{exact:true})})).toHaveCount(1);
});

test('device activity opts in locally and clears without retaining search text',async({page})=>{
 const panel=page.locator('#private-device-activity');
 const activity=panel.locator('[data-private-device-activity="searches"]');
 const timestamps=activity.locator('li');
 await panel.getByText('Device search and viewing activity',{exact:true}).click();
 await expect(activity.getByRole('checkbox',{name:'Record activity'})).not.toBeChecked();
 await activity.getByRole('checkbox',{name:'Record activity'}).check();
 await activity.getByLabel('Keep for').selectOption('1');
 await activity.getByRole('button',{name:'Save search activity settings'}).click();
 await page.getByRole('textbox',{name:'Search titles',exact:true}).fill('Fictional planning note');
 await page.getByRole('button',{name:'Search saved titles',exact:true}).click();
 await expect(timestamps).toHaveCount(1);
 const stored=await page.evaluate(()=>Object.keys(localStorage)
  .filter(key=>key.startsWith('cc.private-device-activity.v1.'))
  .map(key=>JSON.parse(localStorage.getItem(key))));
 expect(stored).toHaveLength(1);
 expect(JSON.stringify(stored)).not.toContain('Fictional planning note');
 expect(stored[0].searches.days).toBe(1);
 expect(stored[0].views.enabled).toBe(false);
 await page.reload();
 await panel.getByText('Device search and viewing activity',{exact:true}).click();
 await expect(timestamps).toHaveCount(1);
 await page.getByRole('combobox',{name:'Record type',exact:true}).selectOption('task');
 await page.getByRole('button',{name:'Search saved titles',exact:true}).click();
 const replay=activity.getByRole('button',{name:/All task titles/});
 await expect(replay).toBeVisible();
 await page.reload();
 await panel.getByText('Device search and viewing activity',{exact:true}).click();
 const requested=page.waitForRequest(request=>request.method()==='POST'&&new URL(request.url()).pathname.endsWith('/search'));
 await replay.click();
 expect((await requested).postDataJSON()).toMatchObject({query:'',type:'task',section:'all',status:'all'});
 await expect(page.locator('#private-search-results-title')).toBeFocused();
 await activity.getByRole('button',{name:'Clear search activity',exact:true}).click();
 await expect(replay).toHaveCount(0);
 await expect(timestamps).toHaveCount(0);
 await page.getByRole('button',{name:'Sign out',exact:true}).click();
 await expect(panel).toHaveCount(0);
});

test('device viewing activity reopens an eligible note through a fresh protected read',async({page})=>{
 const panel=page.locator('#private-device-activity');
 const activity=panel.locator('[data-private-device-activity="views"]');
 await panel.locator('summary').click();
 await activity.getByRole('checkbox',{name:'Record activity'}).check();
 await activity.getByRole('button',{name:'Save viewing activity settings'}).click();
 const title='Fictional planning note';
 await page.getByRole('textbox',{name:'Search titles',exact:true}).fill(title);
 await page.getByRole('button',{name:'Search saved titles',exact:true}).click();
 const results=page.locator('#private-search-results-title').locator('..');
 await results.getByRole('listitem').filter({hasText:title}).getByRole('button',{name:'Open note',exact:true}).click();
 await expect(page.locator('#private-note-title')).toHaveText(title);
 await page.getByRole('button',{name:'Close note',exact:true}).click();
 const reopen=activity.getByRole('button',{name:'Reopen note',exact:true});
 const read=page.waitForResponse(response=>new URL(response.url()).pathname.endsWith('/notes/read'));
 await reopen.click();
 expect((await read).status()).toBe(200);
 await expect(page.locator('#private-note-title')).toHaveText(title);
 await page.getByRole('button',{name:'Close note',exact:true}).click();

 await page.route('**/auth/workspace/notes/read',route=>route.fulfill({status:404,json:{error:'Note unavailable.'}}));
 await reopen.click();
 await expect(page.getByRole('alert').filter({hasText:'Note unavailable.'})).toBeVisible();
 await expect(page.locator('#private-note-title')).toHaveCount(0);
 await expect(reopen).toHaveCount(0);
});

test('category search opens the original grocery task',async({page})=>{
 const menu=page.locator('#private-quick-add');
 await menu.locator('summary').click();
 await menu.getByRole('button',{name:'Grocery item',exact:true}).click();
 await page.locator('[name="create-title"]').fill('Fictional category oats');
 await page.getByRole('button',{name:'Review new task',exact:true}).click();
 await page.getByRole('button',{name:'Approve task creation',exact:true}).click();
 await expect(page.locator('#private-task-create-form')).toHaveCount(0);
 await page.getByRole('combobox',{name:'Record type',exact:true}).selectOption('home-grocery');
 await page.getByRole('button',{name:'Search saved titles',exact:true}).click();
 const results=page.locator('[aria-labelledby="private-search-results-title"]');
 await expect(results).toContainText('Fictional category oats');
 await expect(results).not.toContainText('Fictional plan for today');
 await results.getByRole('button',{name:'Open task',exact:true}).click();
 await expect(page.locator('#private-task-details-title')).toHaveText('Fictional category oats');
});

test('interpreted task categories preview and apply all four protected filters',async({page})=>{
 const path='/auth/workspace/search';
 const calls=[];
 page.on('request',request=>{
  if(request.method()==='POST'&&new URL(request.url()).pathname===path)calls.push(request.postDataJSON());
 });
 const panel=page.locator('#private-search-intent-panel');
 const cases=[
  ['routines in Work','Routines',{type:'routine',section:'Work',status:'all',priority:'all'}],
  ['open groceries','Groceries',{type:'home-grocery',section:'Home',status:'open',priority:'all'}],
  ['find cleaning tasks in Home with high priority','Cleaning tasks',{type:'home-cleaning',section:'Home',status:'all',priority:'High'}],
  ['completed deliveries','Deliveries',{type:'home-delivery',section:'Home',status:'completed',priority:'all'}],
 ];
 for(const [index,[phrase,label,filters]] of cases.entries()){
  await page.getByRole('textbox',{name:'Search titles',exact:true}).fill(phrase);
  await page.getByRole('button',{name:'Interpret search',exact:true}).click();
  await expect(panel).toContainText(label);
  await expect(panel).toContainText('These proposed filters have not been searched');
  expect(calls).toHaveLength(index);
  const response=page.waitForResponse(reply=>reply.request().method()==='POST'&&new URL(reply.url()).pathname===path);
  await page.getByRole('button',{name:'Search interpreted filters',exact:true}).click();
  const applied=await response;
  expect(applied.status()).toBe(200);
  expect(await applied.json()).toMatchObject({...filters,query:'',readOnly:true,providerRead:false});
  await expect(page.locator('#private-search-results-title')).toBeVisible();
  await expect(page.getByRole('combobox',{name:'Record type',exact:true})).toHaveValue(filters.type);
  expect(calls).toHaveLength(index+1);
  expect(calls[index]).toMatchObject({...filters,query:''});
 }
});

test('scoped search browser controls clear protected details and deny an old result after revoke',async({page})=>{
 const householdId='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
 const token='s'.repeat(43);
 let unlocked=false,opens=0,delayUnlock=false,releaseUnlock,markUnlock;
 const unlockStarted=new Promise(resolve=>{markUnlock=resolve;});
 await page.route('**/dev-config.json',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,json:{...await response.json(),privateScopedSearch:true,privateScopedUnlock:true}});
 });
 await page.route('**/auth/workspace/search/scoped*',async route=>{
  const action=new URL(route.request().url()).pathname.split('/').at(-1);
  const body=route.request().postDataJSON();
  if(action==='scoped-households')return route.fulfill({json:{choices:[{id:householdId,name:'Fictional household'}]}});
  if(action==='scoped-unlock'){
   expect(body).toEqual({section:'Home',code:'123456'});
   if(delayUnlock){
    await new Promise(resolve=>{releaseUnlock=resolve;markUnlock();});
    return route.fulfill({json:{unlocked:true}});
   }
   unlocked=true;
   return route.fulfill({json:{unlocked:true}});
  }
  if(action==='scoped-lock'){
   unlocked=false;
   return route.fulfill({json:{locked:true}});
  }
  if(action==='scoped'){
   expect(body).toEqual({householdId,query:'Shared note'});
   return route.fulfill({json:{results:unlocked?[{token,type:'note',section:'Home',title:'Shared note fixture'}]:[]}});
  }
  expect(action).toBe('scoped-open');
  expect(body).toEqual({token});
  opens++;
  return unlocked?route.fulfill({json:{source:{type:'note',section:'Home',title:'Shared note fixture',detailText:'Fictional original <body>'}}}):
   route.fulfill({status:409,json:{error:'Source unavailable.'}});
 });
 await page.reload();
 const panel=page.getByRole('region',{name:'Profile and Household search'});
 await panel.getByLabel('Authenticator code').fill('123456');
 await panel.getByRole('button',{name:'Unlock search section'}).click();
 await expect(panel.getByRole('status')).toHaveText('Search unlocked for Home.');
 await expect(panel.getByLabel('Authenticator code')).toHaveValue('');
 await panel.getByRole('button',{name:'Search profile or Household'}).click();
 await panel.getByLabel('Search scope').selectOption(householdId);
 await panel.getByLabel('Title',{exact:true}).fill('Shared note');
 await panel.getByRole('button',{name:'Search selected scope'}).click();
 const result=panel.getByRole('button',{name:'Shared note fixture'});
 await result.click();
 await expect(panel.getByText('Fictional original <body>',{exact:true})).toBeVisible();
 unlocked=false;
 await result.click();
 await expect(panel.getByRole('alert')).toHaveText('Search or record access is unavailable.');
 await expect(panel.getByText('Fictional original <body>',{exact:true})).toHaveCount(0);
 await expect(result).toHaveCount(0);
 expect(opens).toBe(2);
 await panel.getByRole('button',{name:'Lock scoped search'}).click();
 await expect(panel.getByRole('button',{name:'Search profile or Household'})).toBeEnabled();
 delayUnlock=true;
 await panel.getByLabel('Authenticator code').fill('123456');
 await panel.getByRole('button',{name:'Unlock search section'}).click();
 await unlockStarted;
 const lateUnlock=page.waitForResponse(response=>response.url().endsWith('/search/scoped-unlock'));
 try{
  const lock=page.waitForResponse(response=>response.url().endsWith('/search/scoped-lock'));
  await panel.getByRole('button',{name:'Lock scoped search'}).click();
  expect((await lock).status()).toBe(200);
 }finally{releaseUnlock();}
 expect((await lateUnlock).status()).toBe(200);
 await expect(panel.getByRole('button',{name:'Search profile or Household'})).toBeEnabled();
 await expect(panel.getByText('Search unlocked for Home.',{exact:true})).toHaveCount(0);
});

test('scoped relock clears an open view, an edit draft and interpreted filters across tabs',async({context,page})=>{
 await context.route('**/dev-config.json',async route=>{
  const response=await route.fetch();
  await route.fulfill({response,json:{...await response.json(),privateScopedSearch:true}});
 });
 let locked=false;
 const token='m'.repeat(43),title='Fictional cross-tab note',detail='Fictional cross-tab detail';
 await context.route('**/auth/workspace/search/scoped*',route=>{
  const action=new URL(route.request().url()).pathname.split('/').at(-1);
  if(action==='scoped-lock'){locked=true;return route.fulfill({json:{locked:true}});}
  if(action==='scoped-households')return route.fulfill({json:{choices:[]}});
  if(action==='scoped')return route.fulfill({json:{results:locked?[]:[{token,title,type:'note',section:'Personal Life'}]}});
  expect(action).toBe('scoped-open');
  return locked?route.fulfill({status:409,json:{error:'Source unavailable.'}}):
   route.fulfill({json:{source:{title,type:'note',section:'Personal Life',detailText:detail}}});
 });
 await page.reload();
 const other=await context.newPage();
 try{
  await other.goto('/dev-dashboard.html');
  const scoped=other.getByRole('region',{name:'Profile and Household search'});
  await scoped.getByRole('button',{name:'Search profile or Household'}).click();
  await scoped.getByLabel('Title',{exact:true}).fill(title);
  await scoped.getByRole('button',{name:'Search selected scope'}).click();
  await scoped.getByRole('button',{name:title}).click();
  await expect(scoped.getByText(detail,{exact:true})).toBeVisible();
  await other.getByRole('textbox',{name:'Search titles',exact:true}).fill('tasks due today in Work with status open');
  await other.getByRole('button',{name:'Interpret search',exact:true}).click();
  await expect(other.getByRole('heading',{name:'Interpreted search filters'})).toBeVisible();
  await other.locator('li').filter({has:other.getByText('Fictional planning note',{exact:true})}).getByRole('button',{name:'Open note',exact:true}).click();
  await other.getByRole('button',{name:'Edit note',exact:true}).click();
  const draft=other.getByRole('textbox',{name:'Note text',exact:true});
  await draft.fill('Fictional unsaved draft');
  const response=page.waitForResponse(r=>r.url().endsWith('/search/scoped-lock'));
  await page.getByRole('button',{name:'Lock scoped search'}).click();
  expect((await response).status()).toBe(200);
  await expect(draft).toHaveCount(0);
  await expect(scoped.getByText(detail,{exact:true})).toHaveCount(0);
  await expect(scoped.getByRole('button',{name:title})).toHaveCount(0);
  await expect(other.getByRole('heading',{name:'Interpreted search filters'})).toHaveCount(0);
  await scoped.getByRole('button',{name:'Search profile or Household'}).click();
  await scoped.getByLabel('Title',{exact:true}).fill(title);
  await scoped.getByRole('button',{name:'Search selected scope'}).click();
  await expect(scoped.getByText('No matching records.',{exact:true})).toBeVisible();
 }finally{await other.close();}
});
