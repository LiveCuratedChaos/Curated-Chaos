import test from 'node:test';import assert from 'node:assert/strict';import {projectWorkspaceHttp} from './support/private-workspace-http.mjs';
const scope={fixtures:true,previewPort:5316,serveWorkspace:true,allowBriefRead:true,allowTaskWorkspace:true,allowSearch:true,allowTaskPriorityLists:true,allowSearchDates:true,allowUndatedTasks:true,allowTaskCreate:true,allowTaskRead:true,allowTaskDescriptionEdit:true,allowTaskEdit:true,allowTaskCompletion:true,allowTaskReopen:true,allowProjects:true,allowProjectTaskLinks:true,allowProjectHierarchy:true};
const setup=(t,extra={})=>projectWorkspaceHttp(t,{...scope,...extra});
test('inclusive task browsing deduplicates root/child links and direct unlink never removes the child link',async t=>{const s=await setup(t);await s.create('Fictional root');await s.create('Fictional child');const child=await s.select('Fictional child');let list=await s.call('projects/tasks-list',{projectToken:child,offset:0,query:'',linkedOnly:false});let review=await s.call('projects/tasks-review',{taskToken:list.data.tasks[0].taskToken,linked:true});assert.equal(review.status,200);assert.equal((await s.call('projects/tasks-save',{reviewId:review.data.reviewId,approved:true})).status,200);const root=await s.select('Fictional root'),structure=await s.call('projects/structure-list',{projectToken:root,direction:'children',offset:0,query:''});review=await s.call('projects/structure-review',{projectToken:structure.data.projects[0].projectToken,linked:true});assert.equal((await s.call('projects/structure-save',{reviewId:review.data.reviewId,approved:true})).status,200);
 list=await s.tasks('Fictional root');assert.equal(list.data.matchCount,0);assert.equal(list.data.includeSubprojects,false);assert.equal(list.data.hierarchyAvailable,true);list=await s.tasks('Fictional root',true);assert.equal(list.status,200);assert.equal(list.data.matchCount,1);assert.equal(list.data.tasks[0].linked,false);assert.equal(list.data.tasks[0].inheritedProjectCount,1);assert.equal(list.data.progress.linkedTotal,1);assert.doesNotMatch(JSON.stringify(list.data),/"(?:payload|owner_id|parentProjectId|taskId|description)"/);const readToken=list.data.tasks[0].taskReadToken;assert.equal((await s.call('tasks/read',{taskReadToken:readToken})).status,200);
 review=await s.call('projects/tasks-review',{taskToken:list.data.tasks[0].taskToken,linked:true});assert.equal((await s.call('projects/tasks-save',{reviewId:review.data.reviewId,approved:true})).status,200);list=await s.tasks('Fictional root',true);assert.equal(list.data.matchCount,1);assert.equal(list.data.tasks[0].linked,true);assert.equal(list.data.tasks[0].inheritedProjectCount,1);assert.equal(list.data.progress.linkedTotal,1);review=await s.call('projects/tasks-review',{taskToken:list.data.tasks[0].taskToken,linked:false});assert.equal((await s.call('projects/tasks-save',{reviewId:review.data.reviewId,approved:true})).status,200);list=await s.tasks('Fictional root',true);assert.equal(list.data.matchCount,1);assert.equal(list.data.tasks[0].linked,false);assert.equal(list.data.tasks[0].inheritedProjectCount,1);assert.equal((await s.tasks('Fictional child')).data.matchCount,1);assert.equal((await s.call('tasks/read',{taskReadToken:readToken})).status,409);
});
test('disabled hierarchy scope rejects the additional filter and direct browsing stays available',async t=>{const s=await setup(t,{allowProjectHierarchy:false});await s.create('Fictional root');const projectToken=await s.select('Fictional root');const direct=await s.call('projects/tasks-list',{projectToken,offset:0,query:'',linkedOnly:true});assert.equal(direct.status,200);assert.equal(direct.data.hierarchyAvailable,false);assert.equal((await s.call('projects/tasks-list',{projectToken,offset:0,query:'',linkedOnly:true,includeSubprojects:true})).status,409);});

test('task membership reviews stay within the project selection lifetime and can refetch after approval', async t => {
 const s = await setup(t);
 await s.create('Fictional lease root');
 const projects = await s.call('projects/list', {});
 const {projectToken} = projects.data.projects[0];
 const filters = {projectToken, offset:0, query:'', linkedOnly:false};
 await new Promise(resolve => setTimeout(resolve, 20));
 const before = await s.call('projects/tasks-list', filters);
 assert.equal(before.status, 200);
 assert.ok(before.data.expiresAt <= projects.data.expiresAt);
 const selected = before.data.tasks[0];
 const review = await s.call('projects/tasks-review', {taskToken:selected.taskToken, linked:true});
 assert.equal(review.status, 200);
 assert.ok(review.data.expiresAt <= before.data.expiresAt);
 assert.equal((await s.call('projects/tasks-save', {reviewId:review.data.reviewId, approved:true})).status, 200);
 const after = await s.call('projects/tasks-list', filters);
 assert.equal(after.status, 200);
 assert.equal(after.data.tasks.find(task => task.title === selected.title)?.linked, true);
 assert.ok(after.data.expiresAt <= projects.data.expiresAt);
});
