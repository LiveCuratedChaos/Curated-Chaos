import {unlockScopedSearch} from './private-scoped-search-unlock.mjs';
import {verifiedProviderSession} from './private-note-erasure-session.mjs';
import {createPrivateScopedSearchReader} from './private-scoped-search-reader.mjs';
import {HOME_TASK_WIDGET_TYPES} from '../src/dev-widget-layout-model.mjs';
import {createPrivateBriefHistory} from './private-brief-history.mjs';
import {createPrivateHouseholdBrief} from './private-household-brief.mjs';
import {createPrivateProjectTemplates} from './private-project-templates.mjs';
import {isSchoolSearchType} from '../src/private-school-search-types.mjs';
import {createFavoritesWidget} from './private-favorites-widget.mjs';
import {createPrivateFavoriteNotes,createPrivateFavoriteTasks,createPrivateFavoriteProjects,createPrivateFavoriteEvents,createPrivateFavoriteSchool,createPrivateFavoriteDocuments} from './private-favorite-records.mjs';
import {enabledFavoritePages} from '../src/private-favorites.mjs';
import {sectionColorSettings,recordColorSelection,prepareRecordColor,withRecordColors} from './private-record-color.mjs';
import {ACCESSIBLE_FIELDS,accessibleAppearance} from '../src/private-accessible-appearance.mjs';
import {onboardingWidgetLayouts} from '../src/private-onboarding.mjs';
import {createWorkTaskLists} from './private-work-task-lists.mjs';
import {newYorkTaskDay} from '../src/private-smart-task.mjs';
import {createSchoolDocumentMatch} from './private-school-document-match.mjs';
import {createSchoolLibrary} from './private-school-library.mjs';
import {availableStudyWindows} from './private-study-availability.mjs';
import {createDocumentLibrary} from './private-document-library.mjs';
import {DOCUMENT_LIMIT} from '../src/private-document-fields.mjs';
import {providerReadFailure} from './provider-read-error.mjs';
import {readFinanceWidget,readBriefBills,readBriefBillWeek,createBriefBillSources} from './private-finance-widget.mjs';
import {createHoldingReview} from './private-holding-review.mjs';
import {createTransactionCategoryReview} from './private-transaction-category-review.mjs';
import {createManualBillReview} from './private-manual-bill-review.mjs';
import {readRoutineProgress} from './private-routine-streak.mjs';
import {createManualIncomeReview} from './private-manual-income.mjs';
import {createPrivateBudgetReview} from './private-budget-period.mjs';
import {createPrivateManualFinance} from './private-manual-finance.mjs';
import {readWorkspaceConvergencePreview} from './workspace-convergence-preview.mjs';
import {createPrivateWidgetLayout} from './private-widget-layout.mjs';
import {readPrivateAcademicProjectTasks} from './private-academic-project-tasks.mjs';
import {academicTaskSummary} from '../src/private-academic-task-summary.mjs';
import {readPrivateCommonProjectTasks} from './private-common-project-task-reader.mjs';
import {projectTaskSummary} from './private-project-task-summary.mjs';
import {createPrivateCommonTaskPicker} from './private-common-task-picker.mjs';
import {verifyCommonProjectEdit} from '../src/private-common-project-edit.mjs';
import {createPrivateSchoolRecords} from './private-school-records.mjs';
import {createPrivateSchoolEdits} from './private-school-edit.mjs';
import {createPrivateCommonProjects} from './private-common-projects.mjs';
import {createPrivateSchoolReader} from './private-school-read.mjs';
import {createPrivateCalendarDay} from './private-calendar-day.mjs';
import {privateBriefWeek,privateBriefWeekFields} from './private-brief-week.mjs';
import {createPrivateBriefLayout,createPrivateCalendarPresentation,createPrivateQuickAddLayout,createPrivateOnboarding,createPrivateFavorites} from './private-brief-layout.mjs';
import {privateProjectOverview} from './private-project-overview.mjs';
import {createSearchProjectReader} from './private-search-project-reader.mjs';
import {createPrivateProjectHierarchy} from './private-project-hierarchy.mjs';
import {createPrivateProjectTaskLinks} from './private-project-task-links.mjs';
import {createPrivateProjects} from './private-projects.mjs';
import {privateSavedFinanceAccounts,privateSavedFinanceTransactions} from './private-saved-finance.mjs';
import {privateSavedMail} from './private-saved-mail.mjs';
import {createPrivateMacCalendarOpenPreview} from './private-mac-calendar-open-preview.mjs';
import {createPrivateCalendarSelectionSetup} from './private-calendar-selection-http.mjs';
import {createPrivateSavedSearches} from './private-saved-searches.mjs';
import {validDay} from '../src/dev-brief-model.mjs';
import {createPrivateRecordRecovery} from './private-record-recovery.mjs';
import {createPrivateTaskReader} from './private-task-reader.mjs';
import {readBoundedJsonBody} from './bounded-json-body.mjs';
import {createPrivateEventEdits} from './private-event-edits.mjs';
import {createPrivateEventCreation} from './private-event-creation.mjs';
// Isolated loopback sign-in preview. Optional read-only preferences; no record writes or deployment.
import {randomBytes,randomUUID} from 'node:crypto';import {createPrivateWorkspaceSessions} from './private-workspace-sessions.mjs';
import {createPrivatePreferencesReview} from './private-preferences-review.mjs';import {stableStringify} from './stable-json.mjs';
import {privateWorkspaceAppearance,unavailablePrivateAppearance} from './private-workspace-appearance.mjs';
import {privateWorkspaceSearch,privateSearchFields} from './private-workspace-search.mjs';
import {privateWorkspaceBrief} from './private-workspace-brief.mjs';
import {createPrivateNoteEdits} from './private-note-edits.mjs';
import {createPrivateNoteReader} from './private-note-reader.mjs';
import {createPrivateTaskEdits} from './private-task-edits.mjs';
import {createPrivateNoteCreation} from './private-note-creation.mjs';
import {createPrivateTaskCreation} from './private-task-creation.mjs';
import {createPrivateListTemplates} from './private-list-templates.mjs';
import {createPrivateTaskCompletion} from './private-task-completion.mjs';
import {createPrivateWidgetSourcePicker} from './private-widget-source-picker.mjs';
export function createPrivateSessionHttp({origin,api,briefHistory=null,briefMorning=null,householdBriefUnlockedSections=null,calendarSelectionIO=null,macCalendarOpenPreviewIO=null,noteErasure=null,durableSessions=null,scopedSearch=null,now=Date.now,ui='',script='',css='',allowConvergencePreview=false,allowPreferencesRead=false,allowPreferencesSave=false,allowCategoryColorPreferences=false,allowAccessibleAppearance=false,allowSavedTransactionsRead=false,savedTransactionReader=null,allowSavedFinanceRead=false,allowManualFinance=false,allowManualBudgets=false,allowManualIncome=false,allowManualBills=false,allowTransactionCategories=false,allowHoldings=false,brokerageSource=null,allowDocuments=false,allowRoutineStreaks=false,savedFinanceReader=null,allowSavedMailRead=false,allowBriefRead=false,allowTaskCompletion=false,allowRecurringChores=false,allowTaskReopen=false,allowNoteRead=false,allowNoteHistory=false,allowTaskRead=false,allowTaskHistory=false,allowNoteEdit=false,allowTaskCreate=false,allowLongTaskDescriptions=false,allowTaskDescriptions=false,allowTaskSubtasks=false,allowHomeCleaning=false,allowHomeGroceries=false,allowHomeDeliveries=false,allowListTemplates=false,allowEventCreate=false,eventIdFactory,taskIdFactory,allowTaskEdit=false,allowTaskDescriptionEdit=false,allowTaskChecklistEdit=false,allowTaskChecklistTitles=false,allowTaskChecklistStructure=false,allowEventEdit=false,allowEventHistory=false,allowEventDetails=false,allowAllDayEvents=false,allowEventRanges=false,allowRecentlyDeleted=false,allowCalendarWorkspace=false,allowNotesWorkspace=false,allowTaskWorkspace=false,allowBriefDates=false,allowFavorites=false,allowOnboarding=false,allowQuickAddPreferences=false,allowBriefLayout=false,allowWidgetLayouts=false,allowWidgetPages=false,allowWidgetLayoutHistory=false,allowWidgetSourceAssociations=false,allowCalendarPresentation=false,allowCalendarDayRead=false,allowSchoolRead=false,allowSchoolHistory=false,allowSchoolEdit=false,allowSchoolIdentity=false,allowSchoolAcademic=false,allowSchoolRecords=false,allowSchoolStructure=false,allowSchoolRecovery=false,allowTaskPriority=false,allowTaskPriorityLists=false,allowSavedSearches=false,allowSavedSearchHistory=false,allowProjects=false,allowProjectHistory=false,allowProjectTaskLinks=false,allowProjectHierarchy=false,allowCommonTaskLinks=false,savedSearchIdFactory,allowSearchDates=false,allowUndatedTasks=false,allowNoteCopy=false,allowNoteCreate=false,allowLongNotes=false,noteIdFactory,cookieName='cc_workspace_preview',loginAttemptScope='global',allowSearch=false,allowAppearance=false,appearanceOnly=false}={}){
 const householdBrief=householdBriefUnlockedSections===null?null:
  createPrivateHouseholdBrief({api,unlockedSections:householdBriefUnlockedSections});
 if(householdBrief&&(!allowBriefRead||!allowBriefDates))throw Error('Household Brief requires selected-date access.');
 const scopedReader=scopedSearch===null?null:createPrivateScopedSearchReader({...scopedSearch,now});
 const searchSections=['Home','Personal Life','Work','School','Calendar'];
 async function searchUnlockedSections(actor){
  if(!scopedSearch?.unlockedSections)return null;
  const sections=await scopedSearch.unlockedSections(actor);
  if(!Array.isArray(sections)||sections.some(section=>section!=='Documents'&&!searchSections.includes(section)))throw Error('Search locks unavailable.');
  return sections;
 }
 async function checkSearchSection(actor,section){
  const unlocked=await searchUnlockedSections(actor);
  if(unlocked!==null&&!unlocked.includes(section))throw Error('Search section locked.');
 }
 async function checkProjectSearchHandoff(actor,context,action){
  if(!context.searchProjectSection||['list','pipeline','profile'].includes(action))return;
  const sections=await searchUnlockedSections(actor);
  if(sections===null)return;
  // Linked records and proposed moves can span multiple sections.
  const required=action==='read'?[context.searchProjectSection]:searchSections;
  if(context.scopedLockPending||required.some(section=>!sections.includes(section)))throw Error('Project search scope locked.');
 }
 // The owner-private Library spans folders and linked record areas.
 const checkDocumentSearch=actor=>checkSearchSection(actor,'Documents');
 async function checkSchoolDocumentSearch(actor){
  await checkDocumentSearch(actor);
  await checkSearchSection(actor,'School');
 }
 async function readDocumentSearch(actor,read){
  await checkDocumentSearch(actor);
  const value=await read();
  await checkDocumentSearch(actor);
  return value;
 }
 if(scopedReader&&!allowSearch)throw Error('Scoped search requires workspace search.');
 if(typeof allowConvergencePreview!=='boolean'||allowConvergencePreview&&(!allowBriefRead||!allowProjects||typeof api?.listWorkspaceConvergenceRecords!=='function'))throw Error('Explicit read-only convergence scope and adapter required.');
 if(typeof allowWidgetPages!=='boolean'||allowWidgetPages&&!allowWidgetLayouts)throw Error('Page canvases require original widget scope.');
 if(typeof allowWidgetLayoutHistory!=='boolean'||allowWidgetLayoutHistory&&!allowWidgetLayouts)throw Error('Widget history requires original layout scope.');
 if(typeof allowWidgetSourceAssociations!=='boolean'||allowWidgetSourceAssociations&&(!allowWidgetLayouts||!allowNoteRead||!allowProjects||!allowBriefRead||['setWidgetSourceAssociation','resolveWidgetSourceAssociation','getPrivateNote','getPrivateProject','listPrivateBriefRecords','listPrivateProjects'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit private note/project widget association scope and adapters required.');
 if(typeof allowWidgetLayouts!=='boolean'||allowWidgetLayouts&&(!allowBriefRead||['listWidgetLayouts','addWidgetLayout','updateWidgetLayout'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit original widget layout scope and adapters required.');
 if(typeof allowProjectHistory!=='boolean'||allowProjectHistory&&(!allowProjects||['isPrivateRecordVersionsReady','listPrivateRecordVersions','getPrivateRecordVersion'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit selected project history scope and protected adapters required.');
 if(typeof allowEventHistory!=='boolean'||allowEventHistory&&(!allowEventEdit||!allowEventDetails||!allowAllDayEvents||!allowEventRanges||['isPrivateRecordVersionsReady','listPrivateRecordVersions','getPrivateRecordVersion'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit selected event history scope and complete event adapters required.');
 if(typeof allowTaskHistory!=='boolean'||allowTaskHistory&&(!allowTaskRead||['isPrivateRecordVersionsReady','listPrivateRecordVersions','getPrivateRecordVersion'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit selected task history scope and protected adapters required.');
 if(typeof allowNoteHistory!=='boolean'||allowNoteHistory&&(!allowNoteRead||['isPrivateRecordVersionsReady','listPrivateRecordVersions','getPrivateRecordVersion'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit selected note history scope and protected adapters required.');
 if(typeof allowSchoolHistory!=='boolean'||allowSchoolHistory&&(!allowSchoolRead||['isPrivateRecordVersionsReady','listPrivateRecordVersions','getPrivateRecordVersion'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit selected School history scope and protected adapters required.');
 if(typeof allowSavedTransactionsRead!=='boolean'||allowSavedTransactionsRead&&(!allowSavedFinanceRead||typeof savedTransactionReader!=='function'))throw Error('Explicit saved-transaction reader required.');
 if(typeof allowSavedFinanceRead!=='boolean'||allowSavedFinanceRead&&(!allowBriefRead||typeof savedFinanceReader!=='function'))throw Error('Explicit saved-account reader required.');
 if(typeof allowSavedMailRead!=='boolean'||allowSavedMailRead&&(!allowBriefRead||typeof api?.listSavedMailMetadata!=='function'))throw Error('Explicit saved-mail metadata adapter required.');
 if(typeof allowNoteCopy!=='boolean'||allowNoteCopy&&(!allowNoteCreate||!allowNoteRead))throw Error('Note copying requires selected-note reading and reviewed creation.');
 if(typeof allowCalendarWorkspace!=='boolean'||allowCalendarWorkspace&&(!allowSearch||!allowSearchDates||!allowEventEdit||!allowEventDetails))throw Error('Calendar workspace requires private event search/dates and explicit selected-event scope.');
 if(typeof allowLongTaskDescriptions!=='boolean'||allowLongTaskDescriptions&&!allowTaskDescriptions)throw Error('Long task descriptions require reviewed descriptions.');
 if(typeof allowRecentlyDeleted!=='boolean'||allowRecentlyDeleted&&(!allowBriefRead||['getPrivateRecordState','setPrivateRecordDeletedAt','listPrivateDeletedRecords'].some(key=>typeof api?.[key]!=='function')))throw Error('Explicit private recovery scope required.');
 if(typeof allowBriefDates!=='boolean'||allowBriefDates&&!allowBriefRead)throw Error('Brief date browsing requires explicit private Brief scope.');
 if(typeof allowHomeCleaning!=='boolean'||allowHomeCleaning&&(!allowTaskCreate||!allowTaskRead||!allowTaskEdit||!allowTaskDescriptionEdit||!allowTaskDescriptions||!allowTaskSubtasks||!allowTaskCompletion||!allowBriefRead))throw Error('Home cleaning requires reviewed dated Home task creation and private Brief scope.');
 if(typeof allowHomeGroceries!=='boolean'||allowHomeGroceries&&(!allowTaskCreate||!allowTaskRead||!allowTaskEdit||!allowTaskDescriptionEdit||!allowTaskDescriptions||!allowTaskSubtasks||!allowTaskCompletion||!allowUndatedTasks||!allowBriefRead))throw Error('Home groceries require protected undated task create/edit/read and completion scopes.');if(typeof allowHomeDeliveries!=='boolean'||allowHomeDeliveries&&(!allowTaskCreate||!allowTaskRead||!allowTaskEdit||!allowTaskDescriptionEdit||!allowTaskDescriptions||!allowTaskCompletion||!allowBriefRead))throw Error('Home delivery tracking requires protected task create/edit/read, Brief and completion scopes.');
 if(typeof allowTaskPriority!=='boolean'||allowTaskPriority&&(!allowTaskCreate||!allowTaskRead||!allowTaskDescriptionEdit))throw Error('Task priorities require reviewed task creation, selected reads and description editing.');
 if(typeof allowTaskPriorityLists!=='boolean'||allowTaskPriorityLists&&(!allowBriefRead||!allowSearch))throw Error('Task priority lists require private Brief reads and title search.');
 if(typeof allowSearchDates!=='boolean'||allowSearchDates&&!allowSearch)throw Error('Search dates require explicit title-search scope.');
 if(typeof allowUndatedTasks!=='boolean'||allowUndatedTasks&&(!allowTaskCreate||!allowTaskRead||!allowTaskDescriptionEdit||!allowTaskCompletion||!allowTaskReopen||!allowSearch))throw Error('Undated tasks require reviewed task creation/editing/status, selected reads and search.');
 const recoveryServices=allowRecentlyDeleted?Array.from({length:4},(_,index)=>createPrivateRecordRecovery({api,now,checkSection:index===1?checkSearchSection:null,allowWidgetViews:allowWidgetLayouts&&index===0,allowProjects:allowProjects&&index>=2})):[];
 const removalUndo=allowRecentlyDeleted?createPrivateRecordRecovery({api,now,allowProjects}):null;
 if(removalUndo)recoveryServices.push(removalUndo);
 const recoveryForAction=(id,token)=>recoveryServices.find(service=>service.hasAction(id,token));
 const recoveryForReview=(id,reviewId)=>recoveryServices.find(service=>service.current(id,reviewId));
 function clearRecovery(id,{keepRemovalUndo=false}={}){for(const service of recoveryServices)if(!keepRemovalUndo||service!==removalUndo)service.clear(id);}
 if(typeof allowProjects!=='boolean'||allowProjects&&['getPrivateProject','listPrivateProjects','addPrivateProject','updatePrivateProject'].some(k=>typeof api?.[k]!=='function'))throw Error('Explicit private project scope required.');
 if(typeof allowBriefLayout!=='boolean'||allowBriefLayout&&!allowBriefRead)throw Error('Brief layout requires explicit private Brief scope.');
 if(typeof allowCalendarPresentation!=='boolean'||allowCalendarPresentation&&!allowCalendarWorkspace)throw Error('Calendar presentation requires explicit Calendar workspace scope.');
 if(typeof allowCalendarDayRead!=='boolean'||allowCalendarDayRead&&!allowCalendarWorkspace)throw Error('Day schedules require explicit Calendar workspace scope.');
 if(typeof allowSchoolRead!=='boolean'||allowSchoolRead&&!allowBriefRead)throw Error('School read requires private Brief scope.');
 if(typeof allowSchoolEdit!=='boolean'||allowSchoolEdit&&!allowSchoolRead)throw Error('Reviewed School editing requires saved School reading.');
 if(typeof allowSchoolIdentity!=='boolean'||allowSchoolIdentity&&!allowSchoolEdit)throw Error('Academic identities require reviewed School editing.');
 if(typeof allowSchoolRecovery!=='boolean'||allowSchoolRecovery&&!allowSchoolStructure)throw Error('Academic recovery requires reviewed academic structure.');
 if(typeof allowSchoolStructure!=='boolean'||allowSchoolStructure&&!allowSchoolAcademic)throw Error('Academic structure requires reviewed academic content editing.');
 if(typeof allowSchoolRecords!=='boolean'||allowSchoolRecords&&!allowSchoolEdit)throw Error('School creation and association require reviewed School editing.');
 if(typeof allowSchoolAcademic!=='boolean'||allowSchoolAcademic&&!allowSchoolIdentity)throw Error('Academic content editing requires reviewed academic identities.');
 const schoolRecords=allowSchoolRecords?createPrivateSchoolRecords({api,now}):null;
 function clearSchoolEdits(c){c.schoolLibrary=null;c.schoolLibraryOperation=null;c.schoolEditOpenGeneration=(c.schoolEditOpenGeneration??0)+1;schoolEdits?.clear(c.id);}
 function clearSchoolRecords(c){c.schoolRecordsGeneration=(c.schoolRecordsGeneration??0)+1;schoolRecords?.clear(c.id);}
 const schoolEdits=allowSchoolEdit?createPrivateSchoolEdits({api,now,allowIdentityAdoption:allowSchoolIdentity,allowAcademicEditing:allowSchoolAcademic,allowAcademicStructure:allowSchoolStructure,allowAcademicRecovery:allowSchoolRecovery}):null;
 const commonProjects=allowProjects&&allowSchoolRead?createPrivateCommonProjects({api,now,readColors:inheritedRecordColors}):null;
 if(typeof allowCommonTaskLinks!=='boolean'||allowCommonTaskLinks&&(!allowProjects||!allowProjectTaskLinks||!allowSchoolRead))throw Error('Explicit canonical membership and source scopes required.');
 const commonTaskPicker=allowCommonTaskLinks?createPrivateCommonTaskPicker({api,now,allowHierarchy:allowProjectHierarchy,allowManualRead:allowTaskRead,readColors:inheritedRecordColors}):null;
 function clearCommonTaskPicker(c){c.commonTaskGeneration=(c.commonTaskGeneration??0)+1;commonTaskPicker?.clear(c.id);}
 const searchSchoolReader=allowSchoolRead&&allowSearch?createPrivateSchoolReader({api,now,readColors:inheritedRecordColors,checkSection:checkSearchSection}):null;
 const schoolReader=allowSchoolRead?createPrivateSchoolReader({api,now,allowRecordHistory:allowSchoolHistory,readColors:inheritedRecordColors}):null;
 async function readRecordColors(actor,options){
  const rows=await api.listPrivateAppearance(actor.accessToken,actor.ownerId,{allowCategoryColorPreferences:true});
  if(!privateWorkspaceAppearance(rows,actor.ownerId).available)return null;
  return withRecordColors(null,rows[0]?.payload?.categoryColors,options);
 }
 function inheritedRecordColors(actor){return allowCategoryColorPreferences?readRecordColors(actor,{includeSection:true}).catch(()=>null):null;}
 function visibleRecordColors(actor){return allowCategoryColorPreferences?readRecordColors(actor).catch(()=>null):null;}
 const calendarDays=allowCalendarDayRead?createPrivateCalendarDay({api,now,readColors:allowCategoryColorPreferences?readRecordColors:null,allowAllDay:allowAllDayEvents,allowRanges:allowEventRanges}):null;
 const calendarPresentations=allowCalendarPresentation?createPrivateCalendarPresentation({api,now}):null;
 if(typeof allowQuickAddPreferences!=='boolean'||allowQuickAddPreferences&&(!allowBriefRead||!allowTaskCreate))throw Error('Quick Add settings require the private workspace and reviewed creation.');
 if(typeof allowOnboarding!=='boolean'||allowOnboarding&&(!allowBriefRead||!allowWidgetPages))throw Error('Personal setup requires the private Brief and page widgets.');
 if(typeof allowFavorites!=='boolean'||allowFavorites&&!allowBriefRead)throw Error('Favorites require the private workspace.');
 const favoritePages=enabledFavoritePages({allowWidgetLayouts,allowWidgetPages,allowCalendarWorkspace,allowTaskWorkspace,allowNotesWorkspace});
 const favorites=allowFavorites?createPrivateFavorites({api,now,pages:favoritePages}):null;
 const onboarding=allowOnboarding?createPrivateOnboarding({api,now,allowAppearanceSave:allowAppearance&&allowPreferencesSave}):null;
 const quickAddLayouts=allowQuickAddPreferences?createPrivateQuickAddLayout({api,now}):null;
 if(briefHistory!==null&&(!allowBriefRead||typeof briefHistory.store?.read!=='function'||typeof briefHistory.canRead!=='function'))throw Error('Explicit private Brief history reader required.');
 const briefLayouts=allowBriefLayout?createPrivateBriefLayout({api,now}):null;
 const snapshotUI=Boolean(typeof briefHistory?.store.list==='function'&&typeof briefHistory.store.insert==='function'&&briefLayouts);
 const snapshotCapability=snapshotUI?{briefHistoryAvailable:true}:{};

 const projects=allowProjects?createPrivateProjects({api,now,readColors:visibleRecordColors,readLinkedNote:allowNoteRead?async(id,actor,expiresAt,item)=>{const {noteToken}=noteReader.begin(id,actor.ownerId,expiresAt,1)({id:item.id,version:item.version,payload:{title:item.title}});return noteReader.read(id,actor,noteToken);}:null,allowSavedMail:allowSavedMailRead,documentStorage:allowDocuments?api.documentStorage:null}):null;
 const searchProjectReader=allowProjects&&allowSearch?createSearchProjectReader({api,now,checkSection:checkSearchSection,allowRecordHistory:allowProjectHistory}):null;
 const briefProjectReader=allowProjects&&allowBriefRead?createSearchProjectReader({api,now,allowRecordHistory:allowProjectHistory}):null;
 const widgetSourcePicker=allowWidgetSourceAssociations?createPrivateWidgetSourcePicker({api,now}):null;
 const widgetLayouts=allowWidgetLayouts?createPrivateWidgetLayout({api,now,allowHistory:allowWidgetLayoutHistory,allowPages:allowWidgetPages,sourcePicker:widgetSourcePicker,starterLayout:onboarding?async actor=>onboardingWidgetLayouts(await onboarding.valueFor(actor)):null}):null;
 function clearProjectOverview(c){c.projectOverviewSequence=(c.projectOverviewSequence??0)+1;briefProjectReader?.clear(c.id);}
 if(typeof allowProjectHierarchy!=='boolean'||allowProjectHierarchy&&(!allowProjects||!allowProjectTaskLinks||['projectHierarchySnapshot','setProjectHierarchyLink'].some(k=>typeof api?.[k]!=='function')))throw Error('Explicit single-master hierarchy scope required.');
 const hierarchy=allowProjectHierarchy?createPrivateProjectHierarchy({api,now}):null;
 if(typeof allowProjectTaskLinks!=='boolean'||allowProjectTaskLinks&&!allowProjects)throw Error('Explicit project membership scope required.');const projectTaskLinks=allowProjectTaskLinks?createPrivateProjectTaskLinks({api,now,allowHierarchy:allowProjectHierarchy,allowCanonical:allowCommonTaskLinks,readColors:inheritedRecordColors}):null;
 const allowed=new URL(origin);if(allowed.protocol!=='http:'||allowed.hostname!=='127.0.0.1'||allowed.pathname!=='/'||allowed.username||allowed.password||allowed.search||allowed.hash)throw Error('Exact loopback session origin required.');
 if(!['cc_workspace_preview','cc_workspace_staging'].includes(cookieName)&&!(cookieName==='cc_workspace_fictional'&&origin==='http://127.0.0.1:5316'))throw Error('Bounded private cookie name required.');
 if(!['global','browser-context'].includes(loginAttemptScope))throw Error('Explicit login attempt scope required.');
 if(typeof now!=='function')throw Error('Server clock required.');
 if(typeof allowPreferencesRead!=='boolean'||allowPreferencesRead&&typeof api?.listBriefPreferences!=='function')throw Error('Explicit private preferences reader required.');
 if(typeof allowPreferencesSave!=='boolean'||allowPreferencesSave&&(!allowPreferencesRead||typeof api?.updateBriefPreferences!=='function'||typeof api?.addBriefPreferences!=='function'))throw Error('Explicit bounded settings save configuration required.');if(typeof allowCategoryColorPreferences!=='boolean'||allowCategoryColorPreferences&&(!allowPreferencesRead||!allowPreferencesSave))throw Error('Category color preferences require explicit saved settings scopes.');
 if(typeof allowBriefRead!=='boolean'||allowBriefRead&&typeof api?.listPrivateBriefRecords!=='function')throw Error('Explicit private brief reader required.');
 if(typeof allowRecurringChores!=='boolean'||allowRecurringChores&&(!allowTaskCompletion||typeof api?.completeRecurringChore!=='function'))throw Error('Explicit recurring chore API and completion scope required.');
 if(typeof allowTaskCompletion!=='boolean'||allowTaskCompletion&&(!allowBriefRead||['getPrivateTask','completePrivateTask'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit task completion scope required.');
 if(typeof allowTaskChecklistStructure!=='boolean'||allowTaskChecklistStructure&&!allowTaskChecklistTitles)throw Error('Checklist structure requires reviewed step title editing.');
 if(typeof allowTaskChecklistTitles!=='boolean'||allowTaskChecklistTitles&&!allowTaskChecklistEdit)throw Error('Checklist title editing requires reviewed checklist editing.');
 if(typeof allowTaskChecklistEdit!=='boolean'||allowTaskChecklistEdit&&!allowTaskDescriptionEdit)throw Error('Checklist editing requires explicit selected task description editing.');
 if(typeof allowTaskDescriptionEdit!=='boolean'||allowTaskDescriptionEdit&&(!allowTaskEdit||typeof api?.getPrivateTaskDetails!=='function'))throw Error('Explicit task description editing requires task editing and selected-field reads.');
 if(typeof allowTaskSubtasks!=='boolean'||allowTaskSubtasks&&!allowTaskCreate)throw Error('New task subtasks require reviewed creation.');
 if(typeof allowListTemplates!=='boolean'||allowListTemplates&&(!allowTaskCreate||!allowTaskSubtasks||!allowUndatedTasks||['listPrivateListTemplates','getPrivateListTemplate','addPrivateListTemplate','updatePrivateListTemplate'].some(name=>typeof api?.[name]!=='function')))throw Error('Protected list templates require exact storage plus reviewed optional-date checklist task creation.');
 if(typeof allowTaskDescriptions!=='boolean'||allowTaskDescriptions&&!allowTaskCreate)throw Error('Task descriptions require explicit reviewed task creation.');
 if(typeof allowTaskRead!=='boolean'||allowTaskRead&&(!allowBriefRead||typeof api?.getPrivateTaskDetails!=='function'))throw Error('Explicit selected task read scope required.');
 if(typeof allowNoteRead!=='boolean'||allowNoteRead&&(!allowBriefRead||typeof api?.getPrivateNote!=='function'))throw Error('Explicit private note scope required.');
 if(typeof allowNoteEdit!=='boolean'||allowNoteEdit&&(!allowNoteRead||['getPrivateNoteForEdit','updatePrivateNote'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit reviewed note edit scope required.');
 if(typeof allowEventCreate!=='boolean'||allowEventCreate&&(!allowBriefRead||['addFictionalEvent','getPrivateEvent'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit reviewed event creation scope required.');
 if(typeof allowTaskCreate!=='boolean'||allowTaskCreate&&(!allowBriefRead||['addFictionalTask','getPrivateTask'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit reviewed task creation scope required.');
 if(typeof allowEventEdit!=='boolean'||allowEventEdit&&(!allowBriefRead||['getPrivateEvent','updatePrivateEvent'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit reviewed event edit scope required.');
 if(typeof allowTaskEdit!=='boolean'||allowTaskEdit&&(!allowBriefRead||['getPrivateTask','updatePrivateTask'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit task edit scope required.');
 if(typeof allowSearch!=='boolean'||allowSearch&&(!allowBriefRead||typeof api?.listPrivateBriefRecords!=='function'))throw Error('Explicit private title-search scope required.');
 if(typeof allowTaskReopen!=='boolean'||allowTaskReopen&&(!allowTaskCompletion||typeof api?.reopenPrivateTask!=='function'))throw Error('Explicit reviewed task reopening scope required.');
 if(typeof allowAppearance!=='boolean'||allowAppearance&&(!allowBriefRead||typeof api?.listPrivateAppearance!=='function'))throw Error('Explicit read-only appearance scope required.');
 if(typeof appearanceOnly!=='boolean'||appearanceOnly&&(!allowAppearance||!allowPreferencesRead||!allowPreferencesSave))throw Error('Explicit reviewed appearance editor scope required.');if(allowCategoryColorPreferences&&appearanceOnly)throw Error('Category color review requires the complete synchronized preference scope.');
 const eventEdits=allowEventEdit?createPrivateEventEdits({api,now,allowDetails:allowEventDetails,allowAllDay:allowAllDayEvents,allowRanges:allowEventRanges,allowRecordHistory:allowEventHistory,allowCategory:allowCalendarWorkspace}):null,searchEventEdits=allowEventEdit&&allowSearch?createPrivateEventEdits({api,now,allowDetails:allowEventDetails,allowAllDay:allowAllDayEvents,allowRanges:allowEventRanges,allowRecordHistory:allowEventHistory,allowCategory:allowCalendarWorkspace}):null;
 const eventActionService=(id,token)=>eventEdits?.hasAction(id,token)?eventEdits:searchEventEdits?.hasAction(id,token)?searchEventEdits:null;
 const eventReviewService=(id,review)=>eventEdits?.current(id,review)?eventEdits:searchEventEdits?.current(id,review)?searchEventEdits:null;
 const taskEdits=allowTaskEdit?createPrivateTaskEdits({api,now,allowWidgetViews:allowWidgetLayouts,allowDescription:allowTaskDescriptionEdit,allowSubtasks:allowTaskChecklistEdit,allowSubtaskTitles:allowTaskChecklistTitles,allowStructure:allowTaskChecklistStructure,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries}):null;
 if(typeof allowEventRanges!=='boolean'||allowEventRanges&&!allowAllDayEvents)throw Error('Event date ranges require reviewed all-day event mode.');
 if(typeof allowAllDayEvents!=='boolean'||allowAllDayEvents&&!allowEventDetails)throw Error('All-day events require selected workspace event detail mode.');
 if(typeof allowEventDetails!=='boolean'||allowEventDetails&&(!allowEventCreate||!allowEventEdit))throw Error('Event details require reviewed event creation and editing.');
 if(typeof allowLongNotes!=='boolean'||allowLongNotes&&(!allowNoteCreate||!allowNoteEdit))throw Error('Long notes require reviewed creation and editing.');
 if(typeof allowNoteCreate!=='boolean'||allowNoteCreate&&(!allowBriefRead||!allowNoteRead||['addNote','getPrivateNoteForEdit'].some(name=>typeof api?.[name]!=='function')))throw Error('Explicit reviewed note creation scope required.');
 const noteCreation=allowNoteCreate?createPrivateNoteCreation({api,now,allowLongNotes,allowExactBody:allowNoteCopy,...(noteIdFactory?{idFactory:noteIdFactory}:{})}):null;
 const eventCreation=allowEventCreate?createPrivateEventCreation({api,now,idFactory:eventIdFactory,allowDetails:allowEventDetails,allowAllDay:allowAllDayEvents,allowRanges:allowEventRanges,allowCategory:allowCalendarWorkspace}):null;
 const taskCreation=allowTaskCreate?createPrivateTaskCreation({api,now,allowLongDescription:allowLongTaskDescriptions,allowDescription:allowTaskDescriptions,allowSubtasks:allowTaskSubtasks,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries,allowRecurringChores,...(taskIdFactory?{idFactory:taskIdFactory}:{})}):null;
 const projectTemplates=allowProjects&&['listProjectTemplates','getProjectTemplate','addProjectTemplate'].every(key=>typeof api[key]==='function')?createPrivateProjectTemplates({api,now}):null;
 const listTemplates=allowListTemplates?createPrivateListTemplates({api,now,allowHomeTemplates:allowHomeGroceries}):null;
 const taskReader=allowTaskRead?createPrivateTaskReader({api,now,allowRoutineViews:allowRecurringChores&&allowBriefLayout,allowWidgetViews:allowWidgetLayouts,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries,allowRecordHistory:allowTaskHistory}):null,searchTaskReader=allowTaskRead&&allowSearch?createPrivateTaskReader({api,now,checkSection:checkSearchSection,allowWidgetViews:allowWidgetLayouts,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries,allowRecordHistory:allowTaskHistory}):null;
 const projectTaskReader=allowTaskRead&&allowProjectTaskLinks?createPrivateTaskReader({api,now,allowWidgetViews:allowWidgetLayouts,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries,allowRecordHistory:allowTaskHistory}):null;
 const favoriteTaskReader=allowFavorites&&allowTaskRead?createPrivateTaskReader({api,now,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries,allowRecordHistory:allowTaskHistory}):null;
 const taskReaderFor=(id,token)=>taskReader?.current(id,token)?taskReader:searchTaskReader?.current(id,token)?searchTaskReader:projectTaskReader?.current(id,token)?projectTaskReader:favoriteTaskReader?.current(id,token)?favoriteTaskReader:null;
 const noteReader=allowNoteRead?createPrivateNoteReader({api,now,allowRecordHistory:allowNoteHistory}):null;
 const searchTaskEdits=allowSearch&&allowTaskEdit?createPrivateTaskEdits({api,now,checkSection:checkSearchSection,allowWidgetViews:allowWidgetLayouts,allowDescription:allowTaskDescriptionEdit,allowSubtasks:allowTaskChecklistEdit,allowSubtaskTitles:allowTaskChecklistTitles,allowStructure:allowTaskChecklistStructure,allowPriority:allowTaskPriority,allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries}):null;
 const searchTaskReopening=allowSearch&&allowTaskReopen?createPrivateTaskCompletion({api,now,checkSection:checkSearchSection,allowWidgetViews:allowWidgetLayouts,reopening:true,allowUndated:allowUndatedTasks}):null;
 const searchTaskCompletion=allowSearch&&allowTaskCompletion?createPrivateTaskCompletion({api,now,checkSection:checkSearchSection,allowWidgetViews:allowWidgetLayouts,allowUndated:allowUndatedTasks,allowRecurringChores,allowCommonTaskLinks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries}):null;
 const editActionService=(id,token)=>taskEdits?.hasAction(id,token)?taskEdits:searchTaskEdits?.hasAction(id,token)?searchTaskEdits:null;
 const editReviewService=(id,review)=>taskEdits?.current(id,review)?taskEdits:searchTaskEdits?.current(id,review)?searchTaskEdits:null;
 const completionActionService=(id,token)=>taskCompletion?.hasAction(id,token)?taskCompletion:searchTaskCompletion?.hasAction(id,token)?searchTaskCompletion:taskReopening?.hasAction(id,token)?taskReopening:searchTaskReopening?.hasAction(id,token)?searchTaskReopening:null;
 const completionReviewService=(id,review)=>taskCompletion?.hasReview(id,review)?taskCompletion:searchTaskCompletion?.hasReview(id,review)?searchTaskCompletion:taskReopening?.hasReview(id,review)?taskReopening:searchTaskReopening?.hasReview(id,review)?searchTaskReopening:null;
 const searchNoteReader=allowSearch&&allowNoteRead?createPrivateNoteReader({api,now,checkSection:checkSearchSection,allowRecordHistory:allowNoteHistory}):null;
 const favoriteNoteReader=allowFavorites&&allowNoteRead?createPrivateNoteReader({api,now,allowRecordHistory:allowNoteHistory}):null;
 const selectedReader=(id,token)=>noteReader?.current(id,token)?noteReader:searchNoteReader?.current(id,token)?searchNoteReader:favoriteNoteReader?.current(id,token)?favoriteNoteReader:null;
 const favoriteProjectReader=allowProjects&&allowFavorites?createSearchProjectReader({api,now,allowRecordHistory:allowProjectHistory}):null;
 function projectSelectionReader(id,key){
  const original=[searchProjectReader,briefProjectReader,favoriteProjectReader].find(reader=>reader?.current(id,key));
  if(original)return original;
  return projects?.hasAction(id,key)?{selectedRecord:projects.colorRecord,current:projects.hasAction}:null;
 }
 const favoriteEventReader=allowFavorites&&allowEventEdit&&allowEventDetails?createPrivateEventEdits({api,now,allowDetails:true,allowAllDay:allowAllDayEvents,allowRanges:allowEventRanges,allowCategory:allowCalendarWorkspace}):null;
 function eventFavoriteSource(id,key){
  const reader=eventActionService(id,key)??(favoriteEventReader?.hasAction(id,key)?favoriteEventReader:null);
  if(reader)return {selectedRecord:reader.colorRecord,current:reader.hasAction};
  return calendarDays?.isCurrentToken(id,key)?{selectedRecord:calendarDays.colorRecord,current:calendarDays.isCurrentToken}:null;
 }
 const favoriteSchoolReader=allowFavorites&&allowSchoolRead?createPrivateSchoolReader({api,now,readColors:inheritedRecordColors}):null;
 function schoolFavoriteSource(id,key){
  const reader=[schoolReader,searchSchoolReader,favoriteSchoolReader].find(source=>source?.isCurrentToken(id,key));
  return reader?{current:reader.isCurrentToken,selectedSource:reader.selectedSource}:null;
 }
 const schoolFavoriteOptions={api,now,readColors:inheritedRecordColors,selectedReader:schoolFavoriteSource,inventoryReader:favoriteSchoolReader};
 const favoritePrograms=favoriteSchoolReader?createPrivateFavoriteSchool(schoolFavoriteOptions,'program'):null;
 const favoriteCourses=favoriteSchoolReader?createPrivateFavoriteSchool(schoolFavoriteOptions,'course'):null;
 const favoriteEvents=favoriteEventReader?createPrivateFavoriteEvents({api,now,readColors:inheritedRecordColors,selectedReader:eventFavoriteSource,allowAllDay:allowAllDayEvents,
  inventoryReader:{begin(...args){const issue=favoriteEventReader.begin(...args);return row=>({eventReadToken:issue(row).eventEditToken});}}}):null;
 const favoriteProjects=favoriteProjectReader?createPrivateFavoriteProjects({api,now,readColors:inheritedRecordColors,selectedReader:projectSelectionReader,inventoryReader:favoriteProjectReader}):null;
 const favoriteTasks=favoriteTaskReader?createPrivateFavoriteTasks({api,now,readColors:inheritedRecordColors,selectedReader:taskReaderFor,inventoryReader:favoriteTaskReader,taskOptions:{allowUndated:allowUndatedTasks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries}}):null;
 const favoriteNotes=favoriteNoteReader?createPrivateFavoriteNotes({api,now,readColors:inheritedRecordColors,selectedReader,inventoryReader:favoriteNoteReader}):null;
 const documents=allowDocuments?createDocumentLibrary({storage:api.documentStorage,now}):null;
 const favoriteDocumentReader=allowDocuments&&allowFavorites?createDocumentLibrary({storage:api.documentStorage,now}):null;
 const favoriteDocuments=favoriteDocumentReader?createPrivateFavoriteDocuments({api,now,documents,favoriteReader:favoriteDocumentReader}):null;
 const favoritesWidget=favorites&&allowWidgetLayouts?createFavoritesWidget({favorites,now,readColors:inheritedRecordColors,services:{note:favoriteNotes,task:favoriteTasks,project:favoriteProjects,event:favoriteEvents,program:favoritePrograms,course:favoriteCourses,document:favoriteDocuments}}):null;
 function colorReaderFor(id,token){
  const task=taskReaderFor(id,token);if(task)return {selectedRecord:task.selectedRecord,current:task.current};
  const original=[searchProjectReader,briefProjectReader,favoriteProjectReader].find(reader=>reader?.current(id,token));
  if(original)return original;
  if(projects?.hasAction(id,token))return {selectedRecord:projects.colorRecord,current:projects.hasAction};
  const note=selectedReader(id,token);if(note)return {selectedRecord:note.colorRecord,current:note.current};
  const event=allowEventDetails?eventActionService(id,token):null;
  if(event)return {selectedRecord:event.colorRecord,current:event.hasAction};
  const school=[schoolReader,searchSchoolReader,favoriteSchoolReader].find(reader=>reader?.isCurrentToken(id,token));
  if(school)return {selectedRecord:school.selectedSource,current:school.isCurrentToken};
  return calendarDays?.isCurrentToken(id,token)?{selectedRecord:calendarDays.colorRecord,current:calendarDays.isCurrentToken}:null;
 }

 const noteAccess=noteReader?{current:(id,token)=>Boolean(selectedReader(id,token)),read:(id,actor,token,readColors)=>{const reader=selectedReader(id,token);if(!reader)throw Error('Note selection ended.');return reader.read(id,actor,token,readColors);},selection:(id,owner,token)=>{const reader=selectedReader(id,token);if(!reader)throw Error('Note selection ended.');return reader.selection(id,owner,token);},clear:id=>{noteReader.clear(id);searchNoteReader?.clear(id);favoriteNoteReader?.clear(id);}}:null;
 const noteEdits=allowNoteEdit?createPrivateNoteEdits({api,reader:noteAccess,now,allowLongNotes,
  checkSelection:async (id,actor,token)=>{
   const reader=selectedReader(id,token);
   if(!reader)throw Error('Note selection ended.');
   if(reader===searchNoteReader)await checkSearchSection(actor,'Personal Life');
  }
 }):null;
 if(typeof allowSavedSearches!=='boolean'||allowSavedSearches&&(!allowSearch||!allowTaskPriorityLists||!allowSearchDates||!allowUndatedTasks))throw Error('Saved searches require all supported title filters.');
 const workTaskLists=allowSavedSearches?createWorkTaskLists({api,now,unlockedSections:searchUnlockedSections}):null;
 if(typeof allowSavedSearchHistory!=='boolean'||allowSavedSearchHistory&&!allowSavedSearches)throw Error('Shortcut history requires saved searches.');
 const savedSearches=allowSavedSearches?createPrivateSavedSearches({api,now,unlockedSections:searchUnlockedSections,idFactory:savedSearchIdFactory,allowSchool:allowSchoolRead,allowDocuments,allowHistory:allowSavedSearchHistory}):null;
 if(typeof allowManualFinance!=='boolean'||allowManualFinance&&!allowBriefRead)throw Error('Manual accounts require the private workspace.');
 if(typeof allowRoutineStreaks!=='boolean'||allowRoutineStreaks&&(!allowRecurringChores||!allowTaskRead||typeof api.listRoutineOccurrences!=='function'))throw Error('Routine progress requires selected recurring task access.');
 if(typeof allowManualBudgets!=='boolean'||allowManualBudgets&&(!allowManualFinance||typeof api.getManualBudget!=='function'||typeof api.saveManualBudget!=='function'))throw Error('Reviewed budgets require manual finance storage.');
 if(typeof allowManualIncome!=='boolean'||allowManualIncome&&(!allowManualFinance||['listIncomeSources','getIncomeRecord','listIncomePayments','saveIncomeRecord'].some(k=>typeof api[k]!=='function')))throw Error('Reviewed income requires manual finance storage.');
 if(typeof allowManualBills!=='boolean'||allowManualBills&&(!allowManualFinance||['listBills','getBillRecord','listBillConfirmations','usedBillMatchKeys','saveBill','confirmBill'].some(k=>typeof api[k]!=='function')))throw Error('Reviewed bills require manual finance storage.');
 if(typeof allowTransactionCategories!=='boolean'||allowTransactionCategories&&(!allowManualFinance||!allowSavedTransactionsRead||['getTransactionCategories','saveTransactionCategories'].some(k=>typeof api[k]!=='function')))throw Error('Reviewed categories require saved transactions and manual Finance.');
 if(allowTransactionCategories&&allowManualBudgets&&['getExpenseMatch','matchExpense'].some(k=>typeof api[k]!=='function'))throw Error('Expense matching requires reviewed budget storage.');
 const categories=allowTransactionCategories?createTransactionCategoryReview({api,now,documentStorage:allowDocuments?api.documentStorage:null,transactionReader:savedTransactionReader,allowExpenseMatching:allowManualBudgets}):null;
 if(typeof allowHoldings!=='boolean'||allowHoldings&&(!allowManualFinance||['listHoldings','getHolding','saveHolding'].some(k=>typeof api[k]!=='function')))throw Error('Manual holdings require reviewed Finance.');
 const holdings=allowHoldings?createHoldingReview({api,now}):null;
 const bills=allowManualBills?createManualBillReview({api,now,transactionReader:allowSavedTransactionsRead?savedTransactionReader:null}):null;
 const briefBillSources=bills&&allowBriefLayout?createBriefBillSources({api,now}):null;
 const income=allowManualIncome?createManualIncomeReview({api,now}):null;
 if(typeof allowDocuments!=='boolean'||allowDocuments&&!api.documentStorage)throw Error('Private document storage required.');
 const schoolLibrary=allowSchoolRead&&allowDocuments?createSchoolLibrary({api,reader:schoolReader,storage:api.documentStorage,now}):null;
 const documentSchoolReader=allowSchoolRead&&allowSchoolEdit&&documents?createPrivateSchoolReader({api,now}):null;
 const schoolDocumentMatch=documentSchoolReader?createSchoolDocumentMatch({api,reader:documentSchoolReader,documents,now}):null;
 const manualBudgets=allowManualBudgets?createPrivateBudgetReview({api,now,documentStorage:allowDocuments?api.documentStorage:null}):null;
 const manualFinance=allowManualFinance?createPrivateManualFinance({api,now}):null;
 if(typeof allowAccessibleAppearance!=='boolean'||allowAccessibleAppearance&&(!allowAppearance||!allowPreferencesSave))throw Error('Accessible appearance requires the reviewed appearance editor.');
 if(durableSessions&&(!noteErasure||!allowRecentlyDeleted||['signIn','inspect','readWithAccess','writeWithAccess','signOut'].some(name=>typeof durableSessions[name]!=='function')))throw Error('Explicit durable erasure dependencies required.');
 const sessions=durableSessions??createPrivateWorkspaceSessions({api,now}),preferencesReview=createPrivatePreferencesReview({allowCategoryColors:allowCategoryColorPreferences,allowAccessibleAppearance}),contexts=new Map(),ttl=30*60000;let disposed=false,attempts=[];
 const taskReopening=allowTaskReopen?createPrivateTaskCompletion({api,now,allowWidgetViews:allowWidgetLayouts,reopening:true,allowUndated:allowUndatedTasks}):null;
 const taskCompletion=allowTaskCompletion?createPrivateTaskCompletion({api,now,allowWidgetViews:allowWidgetLayouts,allowUndated:allowUndatedTasks,allowRecurringChores,allowCommonTaskLinks,allowHomeCleaning,allowHomeGroceries,allowHomeDeliveries}):null;
 const random=()=>randomBytes(32).toString('base64url'),name=cookieName;
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'"};
 const cookie=(id,seconds=1800)=>name+'='+id+'; HttpOnly; SameSite=Strict; Path=/auth/workspace; Max-Age='+seconds;
 function send(res,status,data,extra={}){res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8',...extra});res.end(JSON.stringify(data));}
 const confirmCalendarSession=async(ownerId,binding)=>{const c=contexts.get(binding);if(!c||!live(c)||!c.sessionId)return false;try{const n=c.sequence,status=await sessions.inspect(c.sessionId,{touch:false});return live(c)&&c.sequence===n&&status.user.id===ownerId;}catch{return false;}};
 const macOpenPreview=macCalendarOpenPreviewIO?createPrivateMacCalendarOpenPreview({...macCalendarOpenPreviewIO,now,confirmSession:confirmCalendarSession}):null;
 const calendarSelection=calendarSelectionIO?createPrivateCalendarSelectionSetup({now,...calendarSelectionIO,confirmSession:async(ownerId,binding)=>{const c=contexts.get(binding);if(!c||!live(c)||!c.sessionId)return false;try{const n=c.sequence,status=await sessions.inspect(c.sessionId,{touch:false});return live(c)&&c.sequence===n&&status.user.id===ownerId;}catch{return false;}}}):null;
 function live(c){return!disposed&&contexts.get(c.id)===c&&c.expiresAt>now();}
 function clearReview(c){clearTimeout(c.review?.timer);c.review=null;}
 function retire(c){scopedReader?.clear(c.id);projectTemplates?.clear(c.id);if(c.sessionId)noteErasure?.clear(c.sessionId);documentSchoolReader?.clear(c.id);c.schoolDocumentMatch=c.documentMatchOperation=null;c.studyOptions=c.studyReview=null;documents?.clear(c.id);brokerageSource?.clear(c.id);holdings?.clear(c.id);categories?.clear(c.id);bills?.clear(c.id);briefBillSources?.clear(c.id);income?.clear(c.id);manualBudgets?.clear(c.id);manualFinance?.clear(c.id);widgetLayouts?.clear(c.id);clearCommonTaskPicker(c);searchSchoolReader?.clear(c.id);clearSchoolRecords(c);clearSchoolEdits(c);commonProjects?.clear(c.id);schoolReader?.clear(c.id);calendarDays?.clear(c.id);calendarPresentations?.clear(c.id);favoritesWidget?.clear(c);favorites?.clear(c.id);onboarding?.clear(c.id);quickAddLayouts?.clear(c.id);briefLayouts?.clear(c.id);clearProjectOverview(c);searchProjectReader?.clear(c.id);projectTaskReader?.clear(c.id);hierarchy?.clear(c.id);projectTaskLinks?.clear(c.id);projects?.clear(c.id);if(c.macPreviewOwner)macOpenPreview?.forgetSession(c.macPreviewOwner,c.id);if(c.selectionOwner)calendarSelection?.forgetSession(c.selectionOwner,c.id);if(contexts.get(c.id)===c)contexts.delete(c.id);c.sequence++;savedSearches?.clear(c.id);clearRecovery(c.id);clearReview(c);taskCompletion?.clear(c.id);taskReopening?.clear(c.id);favoriteDocuments?.clear(c.id);favoriteDocumentReader?.clear(c.id);favoritePrograms?.clear(c.id);favoriteCourses?.clear(c.id);favoriteSchoolReader?.clear(c.id);favoriteEvents?.clear(c.id);favoriteEventReader?.clear(c.id);favoriteProjects?.clear(c.id);favoriteProjectReader?.clear(c.id);favoriteTasks?.clear(c.id);favoriteTaskReader?.clear(c.id);favoriteNotes?.clear(c.id);favoriteNoteReader?.clear(c.id);noteReader?.clear(c.id);taskReader?.clear(c.id);searchTaskReader?.clear(c.id);searchNoteReader?.clear(c.id);noteEdits?.clear(c.id);taskCreation?.clear(c.id);eventCreation?.clear(c.id);taskEdits?.clear(c.id);eventEdits?.clear(c.id);searchEventEdits?.clear(c.id);searchTaskEdits?.clear(c.id);searchTaskCompletion?.clear(c.id);searchTaskReopening?.clear(c.id);noteCreation?.clear(c.id);clearTimeout(c.timer);}
 function schedule(c){clearTimeout(c.timer);c.timer=setTimeout(()=>{retire(c);if(c.sessionId)void sessions.signOut(c.sessionId);},Math.max(1,c.expiresAt-now()));c.timer.unref?.();}
 function find(req){const matches=String(req.headers.cookie||'').split(';').map(part=>part.trim()).filter(part=>part.startsWith(name+'='));if(matches.length!==1)return null;const id=matches[0].slice(name.length+1);if(!/^[A-Za-z0-9_-]{43}$/.test(id))return null;const c=contexts.get(id);if(c&&!live(c)){retire(c);if(c.sessionId)void sessions.signOut(c.sessionId);return null;}return c||null;}
 async function body(req,keys=['email','password'],maxBytes=4096){const value=await readBoundedJsonBody(req,{maxBytes});if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>!keys.includes(key)))throw Error();return value;}
 const preferenceView=result=>({hasSavedPreferences:Boolean(result.record),preferences:{...(allowAccessibleAppearance?accessibleAppearance(result.preferences):{}),...(appearanceOnly?{palette:result.preferences.palette,density:result.preferences.density}:allowCategoryColorPreferences?{palette:result.preferences.palette,density:result.preferences.density,hideAmounts:result.preferences.hideAmounts,categoryColors:sectionColorSettings(result.preferences.categoryColors)}:Object.fromEntries(Object.entries(result.preferences).filter(([key])=>key!=='categoryColors'&&!ACCESSIBLE_FIELDS.includes(key))))},duplicateCount:result.duplicateCount,baseTag:result.baseTag,readOnly:!allowPreferencesSave});
 async function serveBrief(req,res,c,selectedDay=''){
   if(!c?.sessionId){send(res,401,{error:'Sign in to view your saved Daily Brief.'});return true;}clearCommonTaskPicker(c);if(c.recordChanging||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating||c.saving){send(res,409,{error:'A saved change is still being checked.'});return true;}c.searchGeneration=(c.searchGeneration??0)+1;if(c)searchSchoolReader?.clear(c.id);if(c)clearSchoolRecords(c);clearSchoolEdits(c);if(c)commonProjects?.clear(c.id);if(c)schoolReader?.clear(c.id);if(c)calendarDays?.clear(c.id);if(c)calendarPresentations?.clear(c.id);favoritesWidget?.clear(c);favorites?.clear(c.id);onboarding?.clear(c.id);quickAddLayouts?.clear(c.id);if(c)briefLayouts?.clear(c.id);if(c)clearProjectOverview(c);if(c)searchProjectReader?.clear(c.id);if(c)projectTaskReader?.clear(c.id);const n=c.sequence;savedSearches?.clear(c.id);clearRecovery(c.id,{keepRemovalUndo:true});favoriteDocuments?.clear(c.id);favoriteDocumentReader?.clear(c.id);favoritePrograms?.clear(c.id);favoriteCourses?.clear(c.id);favoriteSchoolReader?.clear(c.id);favoriteEvents?.clear(c.id);favoriteEventReader?.clear(c.id);favoriteProjects?.clear(c.id);favoriteProjectReader?.clear(c.id);favoriteTasks?.clear(c.id);favoriteTaskReader?.clear(c.id);favoriteNotes?.clear(c.id);favoriteNoteReader?.clear(c.id);noteReader?.clear(c.id);taskReader?.clear(c.id);searchTaskReader?.clear(c.id);searchNoteReader?.clear(c.id);noteEdits?.clear(c.id);taskCreation?.clear(c.id);eventCreation?.clear(c.id);taskEdits?.clear(c.id);eventEdits?.clear(c.id);searchEventEdits?.clear(c.id);searchTaskEdits?.clear(c.id);searchTaskCompletion?.clear(c.id);searchTaskReopening?.clear(c.id);noteCreation?.clear(c.id);
   try{const data=await sessions.readWithAccess(c.sessionId,async actor=>{const [rows,appearanceRows]=await Promise.all([api.listPrivateBriefRecords(actor.accessToken,actor.ownerId),allowAppearance?Promise.resolve().then(()=>api.listPrivateAppearance(actor.accessToken,actor.ownerId,{allowAccessibleAppearance,allowCategoryColorPreferences})).catch(()=>null):null]);const morningSummary=!selectedDay&&briefMorning&&req.headers['x-cc-brief-live']!=='1'?await Promise.resolve().then(()=>briefMorning.read(actor.ownerId,actor.accessToken)).catch(()=>null):null;if(!live(c)||c.sequence!==n)throw Error();const appearance=allowAppearance?(appearanceRows===null?unavailablePrivateAppearance():privateWorkspaceAppearance(appearanceRows,actor.ownerId,{allowAccessibleAppearance,allowCategoryColorPreferences})):null;const actionExpiresAt=Math.min(c.expiresAt,now()+300000);const recordHandle=recoveryServices[0]?.begin(c.id,actor.ownerId,actionExpiresAt,allowWidgetLayouts?270:allowUndatedTasks?140:120);const colorAction=allowCategoryColorPreferences&&appearance?.available?withRecordColors(null,appearanceRows[0]?.payload?.categoryColors):null;const noteAction=noteReader?.begin(c.id,actor.ownerId,actionExpiresAt),taskAction=taskEdits?.begin(c.id,actor.ownerId,actionExpiresAt);return{...(taskCompletion?taskCompletion.brief({rows,ownerId:actor.ownerId,contextId:c.id,expiresAt:actionExpiresAt,selectedDay,includeRoutines:allowRecurringChores&&allowBriefLayout,includeWidgetSources:allowWidgetLayouts,includeWidgetSections:allowWidgetLayouts,includePriority:allowTaskPriorityLists,allowUndated:allowUndatedTasks,includeHomeCleaning:allowHomeCleaning,includeHomeGroceries:allowHomeGroceries,includeHomeDeliveries:allowHomeDeliveries,recordAction:recordHandle,colorAction,noteAction,taskAction,completedAction:taskReopening?.begin(c.id,actor.ownerId,actionExpiresAt,20),eventAction:eventEdits?.begin(c.id,actor.ownerId,actionExpiresAt),taskReadAction:taskReader?.begin(c.id,actor.ownerId,actionExpiresAt)}):privateWorkspaceBrief({rows,ownerId:actor.ownerId,now:now(),selectedDay,includeRoutines:allowRecurringChores&&allowBriefLayout,includeWidgetSources:allowWidgetLayouts,includeWidgetSections:allowWidgetLayouts,includePriority:allowTaskPriorityLists,allowUndated:allowUndatedTasks,includeHomeCleaning:allowHomeCleaning,includeHomeGroceries:allowHomeGroceries,includeHomeDeliveries:allowHomeDeliveries,recordAction:recordHandle,colorAction,noteAction,taskAction,eventAction:eventEdits?.begin(c.id,actor.ownerId,actionExpiresAt),taskReadAction:taskReader?.begin(c.id,actor.ownerId,actionExpiresAt)})),...(allowWidgetLayouts?{widgetSourceExpiresAt:actionExpiresAt}:{}),...(allowAppearance?{appearance}:{}),...(morningSummary?{morningSummary}:{})};}),status=await sessions.inspect(c.sessionId);if(!live(c)||c.sequence!==n)throw Error();c.expiresAt=status.expiresAt;schedule(c);if(householdBriefUnlockedSections&&HOME_TASK_WIDGET_TYPES.some(type=>data.widgetSources?.[type])){
    const visible=await sessions.readWithAccess(c.sessionId,async actor=>(await householdBriefUnlockedSections(actor)).includes('Home')).catch(()=>false);
    if(!live(c)||c.sequence!==n)throw Error();
    if(!visible)for(const type of HOME_TASK_WIDGET_TYPES)delete data.widgetSources[type];
   }const {morningSummary,...current}=data;const verifiedMorning=morningSummary&&Object.entries(morningSummary.counts).every(([key,value])=>current.counts[key]===value);send(res,200,{...current,...(verifiedMorning?{counts:{...current.counts,...morningSummary.counts},morningGeneratedAt:morningSummary.generatedAt}:{}),expiresAt:status.expiresAt},{'Set-Cookie':cookie(c.id,Math.max(1,Math.floor((c.expiresAt-now())/1000)))});}catch{send(res,503,{error:'Your saved Daily Brief could not be verified. No records were changed.'});}return true;
 }
 const handle=async(req,res)=>{
  const url=new URL(req.url||'/',origin);if(!url.pathname.startsWith('/auth/workspace/'))return false;
  if(disposed||req.headers.host!==allowed.host||url.origin!==origin||url.search||req.headers.origin&&req.headers.origin!==origin||req.headers['sec-fetch-site']&& !['same-origin','none'].includes(req.headers['sec-fetch-site'])){send(res,403,{error:'Use this Mac’s private sign-in address.'});return true;}
  const path=url.pathname;let c=find(req);
  if(macCalendarOpenPreviewIO?.handleNative&&path==='/auth/workspace/calendar-source/native-transfer'){if(req.method!=='POST'||req.headers.origin||req.headers.cookie||req.headers['sec-fetch-site']||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){send(res,403,{error:'Use the one-time native Calendar handoff.'});return true;}try{send(res,200,await macCalendarOpenPreviewIO.handleNative(req));}catch{send(res,409,{error:'Calendar opening ended or its handoff could not be verified.'});}return true;}
  if(calendarSelection&&path==='/auth/workspace/calendar-selection/transfer'){if(req.method!=='POST'||req.headers.origin||req.headers.cookie||req.headers['sec-fetch-site']||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')){send(res,403,{error:'Use the approved native calendar selection setup.'});return true;}try{send(res,200,await calendarSelection.transfer(req));}catch{send(res,409,{error:'Selection could not be remembered. No events read or access enabled.'});}return true;}
  if(req.method==='GET'&&['/auth/workspace/','/auth/workspace/ui.mjs','/auth/workspace/ui.css'].includes(path)){const type=path.endsWith('.mjs')?'text/javascript; charset=utf-8':path.endsWith('.css')?'text/css; charset=utf-8':'text/html; charset=utf-8';res.writeHead(200,{...headers,'Content-Type':type});res.end(path.endsWith('.mjs')?script:path.endsWith('.css')?css:ui);return true;}
  if(req.method==='GET'&&path==='/auth/workspace/check'){
   if(!c?.sessionId){send(res,401,{error:'Your private sign-in ended. Sign in again.'});return true;}const n=c.sequence;try{const status=await sessions.inspect(c.sessionId,{touch:false});if(!live(c)||c.sequence!==n)throw Error();c.expiresAt=status.expiresAt;schedule(c);send(res,200,{...status,signedIn:true,csrf:c.csrf});}catch{retire(c);send(res,401,{error:'Your private sign-in ended. Sign in again.'},{'Set-Cookie':cookie('',0)});}return true;
  }
  if(req.method==='GET'&&path==='/auth/workspace/status'){
   if(!c){for(const item of contexts.values())if(!live(item)){retire(item);if(item.sessionId)void sessions.signOut(item.sessionId);}if(contexts.size>=100){send(res,429,{error:'Close unused previews and try again.'});return true;}c={id:random(),csrf:random(),sequence:0,sessionId:null,expiresAt:now()+ttl,timer:null};contexts.set(c.id,c);schedule(c);}
   const n=c.sequence;try{const status=c.sessionId?await sessions.inspect(c.sessionId):null;if(!live(c)||n!==c.sequence){send(res,401,{error:'Sign-in state changed.'});return true;}c.expiresAt=status?.expiresAt||now()+ttl;schedule(c);send(res,200,{...(status?status:{}),signedIn:Boolean(status),...(status?snapshotCapability:{}),csrf:c.csrf},{'Set-Cookie':cookie(c.id,Math.max(1,Math.floor((c.expiresAt-now())/1000)))});}catch{retire(c);send(res,401,{error:'Your private sign-in ended. Sign in again.'},{'Set-Cookie':cookie('',0)});}return true;
  }
  if(req.method==='GET'&&path==='/auth/workspace/preferences'&&allowPreferencesRead){
   if(!c?.sessionId){send(res,401,{error:'Sign in to view saved settings.'});return true;}if(c.recordChanging||c.saving){send(res,409,{error:'A settings save is still being checked.'});return true;}const n=c.sequence;clearReview(c);c.reviewEpoch=(c.reviewEpoch||0)+1;
   try{const data=await sessions.readWithAccess(c.sessionId,async actor=>preferenceView(preferencesReview.read(await api.listBriefPreferences(actor.accessToken,actor.ownerId),actor.ownerId)));const status=await sessions.inspect(c.sessionId);if(!live(c)||c.sequence!==n){send(res,401,{error:'Sign-in changed while checking saved settings.'});return true;}c.expiresAt=status.expiresAt;schedule(c);send(res,200,{...data,expiresAt:status.expiresAt},{'Set-Cookie':cookie(c.id,Math.max(1,Math.floor((c.expiresAt-now())/1000)))});}
   catch{send(res,503,{error:'Saved settings could not be verified. Nothing was changed.'});}return true;
  }
  if(req.method==='GET'&&path==='/auth/workspace/brief'&&allowBriefRead)return serveBrief(req,res,c);

  const savedTransactionsAction=allowSavedTransactionsRead&&path==='/auth/workspace/saved-finance-transactions';
  const routineProgressAction=allowRoutineStreaks&&path==='/auth/workspace/tasks/routine-progress';
  const documentMatchAction=schoolDocumentMatch&&['/auth/workspace/documents/school-match','/auth/workspace/documents/school-match-save'].includes(path);
  const documentOffer=Boolean(documents&&savedSearches)&&path==='/auth/workspace/documents/search-offer';
  const documentAction=documentOffer||documentMatchAction||documents&&/^\/auth\/workspace\/documents\/(list|review|organize|search|search-text|save|download|text|suggest|suggestion-review|close)$/.test(path);
  const brokerageAction=brokerageSource&&(/^\/auth\/workspace\/brokerage\/(open|read|close)$/.test(path)||
   brokerageSource.begin&&brokerageSource.finish&&/^\/auth\/workspace\/brokerage\/(begin|finish)$/.test(path));
  const holdingAction=holdings&&/^\/auth\/workspace\/manual-holdings\/(list|read|review|save|cancel)$/.test(path)||Boolean(holdings&&allowWidgetLayouts&&path==='/auth/workspace/manual-holdings/widget');
  const categoryAction=categories&&(/^\/auth\/workspace\/transaction-categories\/(open|read|review|save|cancel)$/.test(path)||allowManualBudgets&&path==='/auth/workspace/transaction-categories/expenses')||Boolean(categories&&documents&&['/auth/workspace/transaction-categories/receipts','/auth/workspace/transaction-categories/receipt-download'].includes(path));
  const billAction=bills&&(/^\/auth\/workspace\/manual-bills\/(list|read|review|save|cancel)$/.test(path)||allowSavedTransactionsRead&&path==='/auth/workspace/manual-bills/candidates')||Boolean(bills&&allowWidgetLayouts&&path==='/auth/workspace/manual-bills/widget')||Boolean(briefBillSources&&(['/auth/workspace/manual-bills/brief-day','/auth/workspace/manual-bills/brief-read'].includes(path)||allowBriefDates&&path==='/auth/workspace/manual-bills/brief-week'));
  const incomeAction=income&&/^\/auth\/workspace\/manual-income\/(list|read|review|save|cancel)$/.test(path);
  const manualBudgetAction=manualBudgets&&(/^\/auth\/workspace\/manual-budgets\/(periods|months|open|review|save|cancel)$/.test(path)||income&&path==='/auth/workspace/manual-budgets/cash-flow')||Boolean(manualBudgets&&allowWidgetLayouts&&path==='/auth/workspace/manual-budgets/widget')||Boolean(manualBudgets&&documents&&['/auth/workspace/manual-budgets/receipts','/auth/workspace/manual-budgets/receipt-download'].includes(path));
  const manualAccountAction = manualFinance && /^\/auth\/workspace\/manual-accounts\/(list|review|save|cancel)$/.test(path);
  const savedFinanceAction=allowSavedFinanceRead&&path==='/auth/workspace/saved-finance-accounts';
  const savedMailAction=allowSavedMailRead&&path==='/auth/workspace/saved-mail';
  const macPauseAction=Boolean(macCalendarOpenPreviewIO?.pause)&&path==='/auth/workspace/calendar-source/pause';
  const macPreviewAction=Boolean(macOpenPreview)&&path==='/auth/workspace/calendar-source/open-preview';
  const calendarSelectionAction=Boolean(calendarSelection)&&path==='/auth/workspace/calendar-selection/prepare';
  const briefDateAction=allowBriefDates&&path==='/auth/workspace/brief-date';
  const noteErasureAction=Boolean(noteErasure)&&['prepare','approve','cancel'].some(action=>path==='/auth/workspace/notes/erasure-'+action);
  const recoveryAction=allowRecentlyDeleted&&['/auth/workspace/records/deleted','/auth/workspace/records/review','/auth/workspace/records/save','/auth/workspace/records/cancel'].includes(path);
  const hierarchyAction=allowProjectHierarchy&&['structure-list','structure-review','structure-save','structure-cancel'].some(action=>path==='/auth/workspace/projects/'+action);const projectTaskAction=allowProjectTaskLinks&&['tasks-list','tasks-review','tasks-save','tasks-cancel',...(allowCommonTaskLinks?['tasks-source-read']:[]),...(allowCommonTaskLinks&&(allowSchoolEdit||allowTaskEdit&&allowTaskDescriptionEdit)?['tasks-source-manage']:[])].some(action=>path==='/auth/workspace/projects/'+action);const projectAction=hierarchyAction||projectTaskAction||allowProjects&&['list','pipeline','profile','read','review','save','cancel',...(allowSavedMailRead?['mail-options','mail-review']:[]),...(allowNoteRead?['note-options','note-review','note-read']:[]),...(allowDocuments?['receipts','receipt-download']:[])].some(action=>path==='/auth/workspace/projects/'+action);
  const savedSearchAction=allowSavedSearches&&['work-lists','list','load','review','save','cancel',...(allowSavedSearchHistory?['history-list','history-read']:[])].some(action=>path==='/auth/workspace/saved-searches/'+action);
  const commonTaskAction=Boolean(commonTaskPicker)&&['begin','choose','select','review','save','cancel','target-summary','source-read',...(allowSchoolEdit||allowTaskRead&&allowTaskEdit&&allowTaskDescriptionEdit?['source-manage']:[])].some(action=>path==='/auth/workspace/common-tasks/'+action);
  const commonProjectAction=Boolean(commonProjects)&&['/auth/workspace/projects/references-list','/auth/workspace/projects/references-read',...(schoolEdits?['/auth/workspace/projects/references-manage']:[])].includes(path);
  const schoolRecordsAction=Boolean(schoolRecords)&&['records-open','records-review','records-save','records-cancel'].some(action=>path==='/auth/workspace/school/'+action);
  const schoolEditAction=Boolean(schoolEdits)&&['edit-read','edit-review','edit-save','edit-cancel',...(allowSchoolIdentity?['identity-review']:[]),...(allowSchoolAcademic?['academic-read','academic-review']:[]),...(allowSchoolStructure?['structure-read','structure-review']:[]),...(allowSchoolRecovery?['recovery-read','recovery-review']:[])].some(action=>path==='/auth/workspace/school/'+action);
  const schoolHistoryAction=allowSchoolHistory&&['/auth/workspace/school/history-list','/auth/workspace/school/history-read'].includes(path);
  const studyAvailabilityAction=allowSchoolRead&&allowCalendarDayRead&&['study-availability',...(allowSchoolEdit?['study-review','study-save']:[])].some(action=>path==='/auth/workspace/school/'+action);
  const schoolLibraryAction=schoolLibrary&&['library-open','library-download','library-close',...(allowSchoolEdit?['library-review','library-save','library-plan','library-apply']:[])].some(action=>path==='/auth/workspace/school/'+action);
  const academicCalendarAction=allowSchoolRead&&path==='/auth/workspace/school/calendar';
  const schoolReadAction=academicCalendarAction||schoolLibraryAction||studyAvailabilityAction||schoolHistoryAction||allowSchoolRead&&['/auth/workspace/school/overview','/auth/workspace/school/read'].includes(path);
  const calendarDayAction=allowCalendarDayRead&&['/auth/workspace/calendar-day/list','/auth/workspace/calendar-day/read'].includes(path);
  const favoriteItemRoute=/^\/auth\/workspace\/favorites\/(notes|tasks|projects|events|programs|courses|documents)-(read|review|save|cancel|list|open)$/.exec(path);
  const favoriteItem=favoriteItemRoute&&{notes:[favoriteNotes,'noteToken'],tasks:[favoriteTasks,'taskReadToken'],projects:[favoriteProjects,'projectReadToken'],events:[favoriteEvents,'eventReadToken'],programs:[favoritePrograms,'schoolReadToken'],courses:[favoriteCourses,'schoolReadToken'],documents:[favoriteDocuments,'documentReadToken']}[favoriteItemRoute[1]];
  const favoriteItemAction=Boolean(favoriteItem?.[0])&&(favoriteItemRoute[2]!=='open'||['events','programs','courses','documents'].includes(favoriteItemRoute[1]));
  const widgetFavoritesAction=Boolean(favoritesWidget)&&['/auth/workspace/favorites/widget','/auth/workspace/favorites/widget-select'].includes(path);
  const favoritesAction=widgetFavoritesAction||Boolean(favorites)&&/^\/auth\/workspace\/favorites\/(read|review|save|cancel|pages)$/.test(path);
  const onboardingAction=Boolean(onboarding)&&/^\/auth\/workspace\/onboarding\/(read|review|save|cancel)$/.test(path);
  const quickAddLayoutAction=allowQuickAddPreferences&&/^\/auth\/workspace\/quick-add-layout\/(read|review|save|cancel)$/.test(path);
  const calendarPresentationAction=allowCalendarPresentation&&/^\/auth\/workspace\/calendar-presentation\/(read|review|save|cancel)$/.test(path);
  const householdBriefAction=householdBrief&&['/auth/workspace/household-brief/choices','/auth/workspace/household-brief/day'].includes(path);
  const briefWeekAction=allowBriefLayout&&allowBriefDates&&path==='/auth/workspace/brief-week';
  const widgetLayoutAction=allowWidgetLayouts&&['read','review','save','cancel',...(allowWidgetSourceAssociations?['source-read']:[]),...(allowWidgetLayoutHistory?['history-list','history-read']:[])].some(action=>path==='/auth/workspace/widget-layout/'+action);
  const briefHistoryAction=briefHistory!==null&&(path==='/auth/workspace/brief-history/read'||
   typeof briefHistory.store.list==='function'&&path==='/auth/workspace/brief-history/list'||
   briefLayouts&&typeof briefHistory.store.insert==='function'&&path==='/auth/workspace/brief-history/capture');
  const briefLayoutAction=allowBriefLayout&&['read','review','save','cancel'].some(action=>path==='/auth/workspace/brief-layout/'+action);
  const convergencePreviewAction=allowConvergencePreview&&path==='/auth/workspace/convergence/preview';
  const projectOverviewAction=Boolean(briefProjectReader)&&path==='/auth/workspace/projects/overview';
  const schoolSearchReadAction=Boolean(searchSchoolReader)&&path==='/auth/workspace/search/school-read';
  const projectTasksSummaryAction=allowCommonTaskLinks&&(Boolean(searchProjectReader||briefProjectReader)&&path==='/auth/workspace/search/project-tasks'||Boolean(commonProjects)&&path==='/auth/workspace/projects/references-tasks');
  const projectHistoryAction=allowProjectHistory&&['/auth/workspace/projects/history-list','/auth/workspace/projects/history-read','/auth/workspace/projects/history-manage'].includes(path);
  const projectSourceManageAction=allowProjects&&Boolean(searchProjectReader||briefProjectReader)&&path==='/auth/workspace/search/project-manage';
  const projectReadAction=projectHistoryAction||projectSourceManageAction||Boolean(searchProjectReader||briefProjectReader||favoriteProjectReader)&&path==='/auth/workspace/search/project-read';
  const combinedWork=Boolean(workTaskLists)&&path==='/auth/workspace/search/work-tasks';
  const scopedUnlockAction=Boolean(scopedReader)&&typeof scopedSearch?.verifyStepUp==='function'&&
   typeof scopedSearch?.issueUnlock==='function'&&typeof scopedSearch?.readLockVersion==='function'&&typeof sessions.upgradeWithAccess==='function'&&path==='/auth/workspace/search/scoped-unlock';
  const scopedLockAction=Boolean(scopedReader)&&typeof scopedSearch?.lock==='function'&&path==='/auth/workspace/search/scoped-lock';
  const scopedChoicesAction=Boolean(scopedReader)&&typeof scopedSearch?.households==='function'&&path==='/auth/workspace/search/scoped-households';
  const scopedSearchAction=Boolean(scopedReader)&&path==='/auth/workspace/search/scoped';
  const scopedOpenAction=Boolean(scopedReader)&&path==='/auth/workspace/search/scoped-open';
  const searchAction=allowSearch&&(combinedWork||path==='/auth/workspace/search'||allowCalendarWorkspace&&path==='/auth/workspace/calendar');
  const noteCreateAction=allowNoteCreate&&['/auth/workspace/notes/create-review','/auth/workspace/notes/create-save','/auth/workspace/notes/create-cancel'].includes(path);
  const eventHistoryAction=allowEventHistory&&['/auth/workspace/events/history-list','/auth/workspace/events/history-read'].includes(path);
  const eventEditAction=eventHistoryAction||allowEventEdit&&['/auth/workspace/events/edit-read','/auth/workspace/events/edit-review','/auth/workspace/events/edit-save','/auth/workspace/events/edit-cancel'].includes(path);
  const taskEditAction=allowTaskEdit&&[...(allowTaskDescriptionEdit?['/auth/workspace/tasks/edit-read']:[]),'/auth/workspace/tasks/edit-review','/auth/workspace/tasks/edit-save','/auth/workspace/tasks/edit-cancel'].includes(path);
  const eventCreateAction=allowEventCreate&&['/auth/workspace/events/create-review','/auth/workspace/events/create-save','/auth/workspace/events/create-cancel'].includes(path);
  const taskCreateAction=allowTaskCreate&&['/auth/workspace/tasks/create-review','/auth/workspace/tasks/create-save','/auth/workspace/tasks/create-cancel'].includes(path);
  const projectTemplateAction=projectTemplates&&/^\/auth\/workspace\/projects\/templates-(list|read|review|save)$/.test(path);
  const listTemplateAction=allowListTemplates&&['/auth/workspace/tasks/templates-list','/auth/workspace/tasks/templates-read','/auth/workspace/tasks/templates-review','/auth/workspace/tasks/templates-save','/auth/workspace/tasks/templates-cancel','/auth/workspace/tasks/templates-instantiate'].includes(path);
  const noteEditAction=allowNoteEdit&&['/auth/workspace/notes/review','/auth/workspace/notes/save','/auth/workspace/notes/cancel'].includes(path);
  const taskHistoryAction=allowTaskHistory&&['/auth/workspace/tasks/history-list','/auth/workspace/tasks/history-read','/auth/workspace/tasks/history-manage'].includes(path);
  const taskReadAction=taskHistoryAction||allowTaskRead&&path==='/auth/workspace/tasks/read';
  const noteHistoryAction=allowNoteHistory&&['/auth/workspace/notes/history-list','/auth/workspace/notes/history-read'].includes(path);
  const noteAction=noteHistoryAction||allowNoteRead&&path==='/auth/workspace/notes/read';
  const taskAction=allowTaskCompletion&&['/auth/workspace/tasks/review','/auth/workspace/tasks/complete','/auth/workspace/tasks/cancel'].includes(path);
  const itemColorOpen=allowCategoryColorPreferences&&path==='/auth/workspace/preferences/item-color';
  const settingsAction=itemColorOpen||allowPreferencesSave&&['/auth/workspace/preferences/review','/auth/workspace/preferences/save','/auth/workspace/preferences/cancel'].includes(path);
  if(req.method!=='POST'||!scopedUnlockAction&&!scopedLockAction&&!scopedChoicesAction&&!scopedSearchAction&&!scopedOpenAction&&!householdBriefAction&&!projectTemplateAction&&!documentAction&&!brokerageAction&&!routineProgressAction&&!holdingAction&&!categoryAction&&!billAction&&!incomeAction&&!manualBudgetAction&&!manualAccountAction&&!convergencePreviewAction&&!savedTransactionsAction&&!savedFinanceAction&&!savedMailAction&&!macPauseAction&&!macPreviewAction&&!calendarSelectionAction&&!savedSearchAction&&!projectAction&&!briefDateAction&&!recoveryAction&&!noteErasureAction&&!searchAction&&!projectReadAction&&!projectTasksSummaryAction&&!schoolSearchReadAction&&!projectOverviewAction&&!briefHistoryAction&&!briefLayoutAction&&!widgetLayoutAction&&!briefWeekAction&&!quickAddLayoutAction&&!favoriteItemAction&&!favoritesAction&&!onboardingAction&&!calendarPresentationAction&&!calendarDayAction&&!schoolReadAction&&!schoolEditAction&&!schoolRecordsAction&&!commonProjectAction&&!commonTaskAction&&!noteCreateAction&&!taskEditAction&&!eventEditAction&&!taskCreateAction&&!listTemplateAction&&!eventCreateAction&&!noteEditAction&&!noteAction&&!taskReadAction&&!taskAction&&!settingsAction&&!['/auth/workspace/login','/auth/workspace/logout'].includes(path)){send(res,404,{error:'Preview route not available.'});return true;}
  if(req.headers.origin!==origin||!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||req.headers['x-cc-request']!=='workspace-session'||!c||req.headers['x-cc-csrf']!==c.csrf){if(process.env.CC_R12_SESSION_DIAGNOSTICS==='1'&&path==='/auth/workspace/records/deleted'){
   process.stderr.write(JSON.stringify({
    route:path,
    originMatches:req.headers.origin===origin,
    jsonContent:/^application\/json(?:;|$)/i.test(req.headers['content-type']||''),
    requestMarkerMatches:req.headers['x-cc-request']==='workspace-session',
    contextFound:Boolean(c),
    csrfPresent:Boolean(req.headers['x-cc-csrf']),
    csrfMatches:Boolean(c&&req.headers['x-cc-csrf']===c.csrf),
   })+'\n');
  }send(res,403,{error:'Refresh this private sign-in page and try again.'});return true;}
  if(!commonTaskAction&&!convergencePreviewAction)clearCommonTaskPicker(c);
  if(scopedUnlockAction){
   const sessionId=c.sessionId,sequence=c.sequence,lockGeneration=c.scopedLockGeneration;
   if(!sessionId){send(res,401,{error:'Sign in to unlock search.'});return true;}
   const current=()=>live(c)&&c.sessionId===sessionId&&c.sequence===sequence&&!c.scopedLockPending&&c.scopedLockGeneration===lockGeneration;
   try{
    const {section,code}=await body(req,['section','code']);
    const data=await unlockScopedSearch({sessions,verifyStepUp:scopedSearch.verifyStepUp,
     issue:scopedSearch.issueUnlock,readLockVersion:scopedSearch.readLockVersion,sessionId,section,code,current,now});
    if(!current())throw Error();
    send(res,200,data);
   }catch{send(res,409,{error:'Search unlock unavailable.'});}
   return true;
  }
  if(scopedLockAction||scopedChoicesAction||scopedSearchAction||scopedOpenAction){
   const sessionId=c.sessionId,sequence=c.sequence;
   if(!sessionId){send(res,401,{error:'Sign in to search saved records.'});return true;}
   const lockGeneration=c.scopedLockGeneration;
   const current=()=>live(c)&&c.sessionId===sessionId&&c.sequence===sequence&&
    (scopedLockAction||!c.scopedLockPending&&c.scopedLockGeneration===lockGeneration);
   try{
    const fields=await body(req,(scopedLockAction||scopedChoicesAction)?[]:scopedSearchAction?['householdId','query']:['token']);
    const data=await sessions.readWithAccess(sessionId,async actor=>{
     const providerSession=verifiedProviderSession(actor.accessToken,actor.ownerId);
     if(!providerSession||!current())throw Error();
     const scopedActor={...actor,sessionId:providerSession};
     if(scopedLockAction){
      if(c.scopedLockPending)throw Error();
      c.scopedLockPending=true;
      c.scopedLockGeneration=(c.scopedLockGeneration??0)+1;
      scopedReader.clear(c.id);
      savedSearches?.clear(c.id);
      if(c.searchProjectSection){
       c.projectOpenGeneration=(c.projectOpenGeneration??0)+1;
       projects.clear(c.id);
       projectTaskLinks?.clear(c.id);
       hierarchy?.clear(c.id);
       c.searchProjectSection=null;
      }
      documents?.clear(c.id);
      favoriteDocumentReader?.clear(c.id);
      documentSchoolReader?.clear(c.id);
      c.schoolDocumentMatch=c.documentMatchOperation=null;
      try{
       await scopedSearch.lock(scopedActor);
       return {locked:true};
      }finally{
       c.scopedLockPending=false;
       scopedReader.clear(c.id);
      }
     }
     if(scopedChoicesAction){
      const rows=await scopedSearch.households(scopedActor);
      if(!Array.isArray(rows)||rows.length>100)throw Error();
      const choices=rows.map(row=>{
       if(!row||!/^([0-9a-f]{8}-)([0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(row.household_id??'')||
         typeof row.name!=='string'||!row.name.trim()||row.name.length>140)throw Error();
       return {id:row.household_id,name:row.name};
      });
      if(new Set(choices.map(row=>row.id)).size!==choices.length)throw Error();
      return {choices};
     }
     if(scopedSearchAction)return {results:await scopedReader.search(c.id,scopedActor,fields,c.expiresAt)};
     if(typeof fields.token!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(fields.token))throw Error();
     return {source:await scopedReader.open(c.id,scopedActor,fields.token)};
    });
    if(!current())throw Error();
    send(res,200,data);
   }catch{
    send(res,409,{error:'Scoped search or source unavailable.'});
   }
   return true;
  }
  if(householdBriefAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to view the Household Brief.'});return true;}
   const sessionId=c.sessionId,sequence=c.sequence,choices=path.endsWith('/choices');
   const current=()=>live(c)&&c.sessionId===sessionId&&c.sequence===sequence;
   try{
    const fields=await body(req,choices?[]:['householdId','day']);
    if(!current()||(!choices&&(!validDay(fields.day)||typeof fields.householdId!=='string')))throw Error();
    const result=await sessions.readWithAccess(sessionId,actor=>{
     if(!current())throw Error();
     return choices?householdBrief.choices(actor):householdBrief.day(actor,fields);
    });
    if(!current())throw Error();
    send(res,200,choices?{choices:result}:{summary:result});
   }catch{send(res,409,{error:'The Household Brief could not be verified. Fetch latest.'});}
   return true;
  }
  if(!commonTaskAction&&!convergencePreviewAction)clearCommonTaskPicker(c);
  if(convergencePreviewAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to inspect workspace compatibility.'});return true;}const n=c.sequence,current=()=>live(c)&&c.sequence===n&&!c.recordChanging&&!c.saving&&!c.taskSaving&&!c.noteSaving&&!c.taskCreating&&!c.eventCreating&&!c.taskEditing&&!c.eventEditing&&!c.noteCreating;
   try{const values=await body(req,[]);if(Object.keys(values).length||!current())throw Error();const result=await sessions.readWithAccess(c.sessionId,actor=>readWorkspaceConvergencePreview({api,actor,expiresAt:c.expiresAt,now,current}));if(!current())throw Error();send(res,200,result);}catch{send(res,409,{error:'Workspace compatibility could not be verified. Fetch current sources; no conversion was performed.'});}return true;
  }
  if(savedTransactionsAction){if(!c.sessionId){send(res,401,{error:'Sign in to view saved transactions.'});return true;}try{const values=await body(req,['offset']),offset=values.offset??0;if(!Number.isInteger(offset)||offset<0||offset>480||offset%20||values.offset===null)throw Error();const n=c.sequence,result=await sessions.readWithAccess(c.sessionId,async actor=>privateSavedFinanceTransactions(await savedTransactionReader(actor,{offset}),actor.ownerId,{now:now(),expiresAt:c.expiresAt,offset}));if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,409,{error:'Saved transactions could not be verified. No bank was refreshed or records changed.'});}return true;}
  if(documentMatchAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to review document links.'});return true;}
   const sequence=c.sequence,lockGeneration=c.scopedLockGeneration,save=path.endsWith('/school-match-save');let writing=null;
   try{
    const values=await body(req,save?['reviewId','approved']:['choice']);
    if(!live(c)||sequence!==c.sequence||c.scopedLockPending||lockGeneration!==c.scopedLockGeneration||c.recordChanging||Object.keys(values).length!==(save?2:1))throw Error();
    const marker=c.documentMatchOperation={},current=()=>live(c)&&sequence===c.sequence&&!c.scopedLockPending&&lockGeneration===c.scopedLockGeneration&&c.documentMatchOperation===marker&&(!c.recordChanging||c.recordChanging===writing);
    const claim=c.schoolDocumentMatch;c.schoolDocumentMatch=null;
    if(save){
     if(!claim||values.approved!==true||claim.id!==values.reviewId)throw Error();
     c.recordChanging=writing={};
     const result=await sessions.writeWithAccess(c.sessionId,async actor=>{await checkSchoolDocumentSearch(actor);return current()&&actor.ownerId===claim.owner&&claim.expiresAt>now();},
      async actor=>{await checkSchoolDocumentSearch(actor);if(!current())throw Error();return schoolDocumentMatch.save(c,actor,claim,current);});
     if(!current())throw Error();schoolReader.clear(c.id);clearSchoolEdits(c);searchSchoolReader?.clear(c.id);commonProjects?.clear(c.id);send(res,200,result);
    }else{
     const result=await sessions.readWithAccess(c.sessionId,async actor=>{await checkSchoolDocumentSearch(actor);const result=await schoolDocumentMatch.preview(c,actor,values.choice,current);await checkSchoolDocumentSearch(actor);return result;});
     if(!current())throw Error();send(res,200,result);
    }
   }catch{send(res,409,{error:save?'Could not confirm the guide link. Check School Library before retrying.':'Reopen the file to check its School link.'});}
   finally{if(writing&&c.recordChanging===writing)c.recordChanging=null;}
   return true;
  }
  if(documentAction){
   c.documentMatchOperation=null;c.schoolDocumentMatch=null;documentSchoolReader?.clear(c.id);
   if(!c.sessionId){send(res,401,{error:'Sign in to open your documents.'});return true;}
   const action=path.split('/').at(-1),n=c.sequence,lockGeneration=c.scopedLockGeneration,current=()=>live(c)&&c.sequence===n&&!c.scopedLockPending&&lockGeneration===c.scopedLockGeneration;
   let marker;
   try{
    const fields={'search-offer':[],list:['offset'],review:['fields','data'],organize:['choice','changes'],search:['filter','direction'],'search-text':['query','direction','continuation'],save:['approved','reviewId'],download:['choice'],text:['choice','page','query'],suggest:['choice'],'suggestion-review':['choice','suggestion'],close:[]};
    const values=await body(req,fields[action],action==='review'?4*Math.ceil(DOCUMENT_LIMIT/3)+8192:4096);
    if(!current()||c.recordChanging)throw Error();
    let result;
    if(action==='close'){await sessions.readWithAccess(c.sessionId,()=>null);if(!current())throw Error();documents.clear(c.id);send(res,200,{closed:true});return true;}
    if(action==='save'){
     if(values.approved!==true||typeof values.reviewId!=='string')throw Error();
     c.recordChanging=marker={};let claim;
     result=await sessions.writeWithAccess(c.sessionId,async actor=>{
      await checkDocumentSearch(actor);
      if(!current())return false;claim=documents.claim(c.id,actor.ownerId,values.reviewId);return true;
     },async actor=>{await checkDocumentSearch(actor);if(!current())throw Error();return documents.save(claim,actor);});
    }else result=await sessions.readWithAccess(c.sessionId,actor=>readDocumentSearch(actor,async()=>{
     if(!current())throw Error();
     if(action==='list')return documents.list(c.id,actor,values.offset,c.expiresAt);
     if(action==='review')return documents.prepare(c.id,actor,values.fields,values.data);
     if(action==='organize')return documents.organize(c.id,actor,values.choice,values.changes);
     if(documentOffer){
      const filters=documents.checkedSearch(c.id,actor);
      return{filters,...savedSearches.offer(c.id,actor.ownerId,filters,c.expiresAt)};
     }
     if(action==='search-text')return documents.searchContents(c.id,actor,values);
     if(action==='search')return documents.search(c.id,actor,values.filter,values.direction);
     if(action==='suggest')return documents.suggest(c.id,actor,values.choice);
     if(action==='suggestion-review')return documents.reviewSuggestion(c.id,actor,values.choice,values.suggestion);
     const reader=favoriteDocumentReader?.current(c.id,values.choice)?favoriteDocumentReader:documents;
     if(action==='text')return reader.readText(c.id,actor,values);
     if(action==='download')return reader.download(c.id,actor,values.choice);
     throw Error();
    }));
    if(!current()||documentOffer&&!savedSearches.offerCurrent(c.id,result.saveSearchToken))throw Error();send(res,200,result);
   }catch{send(res,409,{error:action==='save'?'Could not confirm the document save. Reopen the library to check.':'Could not verify the private document request.'});}
   finally{if(marker&&c.recordChanging===marker)c.recordChanging=null;}
   return true;
  }
  if(brokerageAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to view brokerage accounts.'});return true;}
   const n=c.sequence,action=path.split('/').at(-1);
   try{
    const values=await body(req,action==='read'?['choices','confirmed']:action==='begin'?['confirmed','reauthorize']:[]);
    const result=await sessions.readWithAccess(c.sessionId,actor=>{
     if(!live(c)||c.sequence!==n)throw Error();
     if(action==='open')return brokerageSource.open(c.id,actor,c.expiresAt);
     if(action==='begin'&&values.confirmed===true&&(values.reauthorize===undefined||typeof values.reauthorize==='boolean'))
      return brokerageSource.begin(c.id,actor,c.expiresAt,values.reauthorize===true);
     if(action==='finish')return brokerageSource.finish(c.id,actor);
     if(action==='close'){brokerageSource.clear(c.id);return {closed:true};}
     if(action!=='read'||values.confirmed!==true)throw Error();
     return brokerageSource.read(c.id,actor,values.choices);
    });
    if(!live(c)||c.sequence!==n){send(res,401,{error:'Private sign-in changed.'});return true;}
    send(res,200,result);
   }catch(error){const safe=providerReadFailure(error);send(res,safe.status,{error:safe.error,code:safe.outcome});}
   return true;
  }
  if(routineProgressAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to view routine progress.'});return true;}
   const sequence=c.sequence;
   try {
    const {taskReadToken}=await body(req,['taskReadToken']);
    const reader=taskReaderFor(c.id,taskReadToken);
    if(!reader||!live(c)||c.sequence!==sequence)throw Error();
    const result=await sessions.readWithAccess(c.sessionId,actor=>readRoutineProgress({reader,contextId:c.id,actor,taskReadToken,api,now}));
    if(!live(c)||c.sequence!==sequence||!reader.current(c.id,taskReadToken))throw Error();
    send(res,200,result);
   } catch {send(res,409,{error:'The complete routine history is unavailable. Reopen the task to check again.'});}
   return true;
  }
  if (manualAccountAction || manualBudgetAction || incomeAction || billAction || categoryAction || holdingAction) {
   const finance=holdingAction?holdings:categoryAction?categories:billAction?bills:incomeAction?income:manualBudgetAction?manualBudgets:manualFinance;
   const label=holdingAction?'manual holdings':categoryAction?'transaction categories':billAction?'bills':incomeAction?'manual income':manualBudgetAction?'the budget period':'manual accounts';
   if (!c.sessionId) { send(res,401,{error:'Sign in to manage '+label+'.'}); return true; }
   if (c.recordChanging || c.manualAccountBusy) { send(res,409,{error:'Another change is in progress.'}); return true; }
   c.manualAccountBusy=true;
   const action=path.split('/').at(-1), sequence=c.sequence;
   const current=()=>live(c) && c.sequence===sequence;
   let attempted=false, marker;
   try {
    const fields={periods:['before'],months:['year'],receipts:categoryAction?['transactionToken','offset']:['index','offset'],'receipt-download':categoryAction?['transactionToken']:['index'],widget:['showAmounts','showPercentages','limit'],'brief-week':['anchor','range','weekStart'],'brief-day':['day','includeSources','offset','viewToken'],'brief-read':['billReadToken'],expenses:['transactionToken','period','offset'],list:[],'cash-flow':[],candidates:['billToken','dueDay','offset'],read:holdingAction?['holdingToken']:categoryAction?['transactionToken']:[billAction?'billToken':'sourceToken','from','to'],open:categoryAction?['offset']:['period','periodStart','periodEnd'],review:holdingAction?['holdingToken','settings','activity','index']:categoryAction?['transactionToken','categories','expenseToken',...(documents?['receiptChoice']:[])]:billAction?['bill','billToken','dueDay','paidDay','amountMinor','transactionToken']:incomeAction?['sourceToken','schedule','payment']:manualBudgetAction?['budget','carryFrom','expense','index',...(documents?['receiptChoice']:[])]:['account','accountToken'],save:['approved','reviewId'],cancel:[]};
    const values=await body(req,fields[action],(manualBudgetAction||incomeAction)&&action==='review'?65536:4096);
    if (!current() || c.recordChanging) throw Error();
    let result;
    if (action==='save') {
     if (values.approved!==true || typeof values.reviewId!=='string') throw Error();
     c.recordChanging=marker={};
     let claim;
     result=await sessions.writeWithAccess(c.sessionId,actor=>{
      if (!current()) return false;
      claim=finance.claim(c.id,actor.ownerId,values.reviewId);
      return true;
     },actor=>{
      if (!current()) throw Error();
      attempted=true;
      return finance.save(claim,actor);
     });
    } else if (action==='cancel') {
     finance.clear(c.id);
     result={cancelled:true};
    } else {
     result=await sessions.readWithAccess(c.sessionId,actor=>{
      if (!current()) throw Error();
      if(action==='receipts')return finance.receipts(c.id,actor,values);
      if(action==='receipt-download')return finance.receiptDownload(c.id,actor,values);
      if(action==='brief-week')return readBriefBillWeek({api,actor,fields:privateBriefWeekFields(values),now:now(),expiresAt:c.expiresAt});
      if(action==='brief-day'){
       if(Object.hasOwn(values,'includeSources')&&typeof values.includeSources!=='boolean')throw Error();
       const paged=Object.hasOwn(values,'offset')||Object.hasOwn(values,'viewToken');
       if(paged&&(!values.includeSources||!Number.isInteger(values.offset)||Object.hasOwn(values,'viewToken')&&!/^[A-Za-z0-9_-]{43}$/.test(values.viewToken)))throw Error();
       if(values.includeSources)return briefBillSources.list(c.id,actor,values.day,c.expiresAt,paged?{offset:values.offset,...(Object.hasOwn(values,'viewToken')?{viewToken:values.viewToken}:{})}:null);
       briefBillSources.clear(c.id);
       return readBriefBills({api,actor,day:values.day,now:now(),expiresAt:c.expiresAt});
      }
      if(action==='brief-read')return briefBillSources.read(c.id,actor,values.billReadToken);
      if(action==='widget')return readFinanceWidget({api,actor,type:holdingAction?'investments':billAction?'bills':'budget',options:values,now:now(),expiresAt:c.expiresAt});
      if(action==='periods')return finance.savedPeriods(actor,values,c.expiresAt);
      if(action==='months')return finance.savedMonths(actor,values,c.expiresAt);
      if(action==='cash-flow')return finance.cashFlow(c.id,actor);
      if(action==='expenses')return finance.expenses(c.id,actor,values);
      if(action==='candidates')return finance.candidates(c.id,actor,values);
      if(action==='read')return finance.read(c.id,actor,values);
      if(action==='open')return finance.open(c.id,actor,values,c.expiresAt);
      return action==='list' ? finance.list(c.id,actor,c.expiresAt) : finance.prepare(c.id,actor,values);
     });
    }
    if (!current()) throw Error();
    send(res,200,result);
   } catch {
    send(res,409,{error:attempted?'Save could not be confirmed. Open '+label+' again before retrying.':'Open '+label+' again to review this change.'});
   } finally {
    if (marker && marker===c.recordChanging) c.recordChanging=null;
    c.manualAccountBusy=false;
   }
   return true;
  }
  if(savedFinanceAction){if(!c.sessionId){send(res,401,{error:'Sign in to view saved accounts.'});return true;}try{const values=await body(req,[]);if(Object.keys(values).length)throw Error();const n=c.sequence,result=await sessions.readWithAccess(c.sessionId,async actor=>privateSavedFinanceAccounts(await savedFinanceReader(actor),actor.ownerId,{now:now(),expiresAt:c.expiresAt}));if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,409,{error:'Saved accounts could not be verified. No bank was refreshed and no records changed.'});}return true;}
  if(savedMailAction){if(!c.sessionId){send(res,401,{error:'Sign in to view saved email.'});return true;}try{const values=await body(req,['offset']),offset=values.offset??0;if(!Number.isInteger(offset)||offset<0||offset>495||offset%5||values.offset===null)throw Error();const n=c.sequence,result=await sessions.readWithAccess(c.sessionId,async actor=>privateSavedMail(await api.listSavedMailMetadata(actor.accessToken,actor.ownerId,{offset}),actor.ownerId,{now:now(),expiresAt:c.expiresAt,offset}));if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,409,{error:'Saved email could not be verified. No provider was refreshed and no records changed.'});}return true;}
  if(macPauseAction){if(!c.sessionId){send(res,401,{error:'Sign in before pausing Calendar checks.'});return true;}try{const values=await body(req,[]);if(Object.keys(values).length)throw Error();const n=c.sequence,result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)throw Error();const paused=await macCalendarOpenPreviewIO.pause(actor.ownerId);macOpenPreview?.forgetSession(actor.ownerId,c.id);return paused;});if(!live(c)||c.sequence!==n||result?.paused!==true)throw Error();send(res,200,{paused:true});}catch{send(res,409,{error:'Pausing Calendar checks could not be confirmed. Sign out to stop app access and review this setting before trying again.'});}return true;}
  if(macPreviewAction){res.once?.('close',()=>{if(!res.writableEnded&&c?.macPreviewOwner)macOpenPreview?.forgetSession(c.macPreviewOwner,c.id);});if(!c.sessionId){send(res,401,{error:'Sign in before opening the private Mac preview.'});return true;}try{const values=await body(req,[]);if(Object.keys(values).length||!live(c))throw Error();const n=c.sequence,result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)throw Error();c.macPreviewOwner=actor.ownerId;return macOpenPreview.open({ownerId:actor.ownerId,binding:c.id,sessionExpiresAt:c.expiresAt});});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch(error){const reasons={MAC_CALENDAR_APPROVAL_REQUIRED:'Apple Calendar checks are not authorized for this account or selection.',MAC_CALENDAR_PERMISSION:'Calendar read permission is not available to the helper. Reconnect it before a newly approved attempt.',MAC_CALENDAR_SELECTION:'A remembered calendar is no longer available. Review the selection before another attempt.',MAC_CALENDAR_LIMIT:'More events match than the approved preview limit. Choose a smaller window or approve a larger limit before another attempt.'};send(res,409,{error:(reasons[error.code]||'Mac calendar preview could not be verified.')+' No partial events returned; nothing saved.',...(reasons[error.code]?{reason:error.code}:{})});}return true;}
  if(calendarSelectionAction){if(!c.sessionId){send(res,401,{error:'Sign in before choosing calendars.'});return true;}try{const values=await body(req,[]);if(Object.keys(values).length||!live(c))throw Error();const n=c.sequence,result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)throw Error();c.selectionOwner=actor.ownerId;return calendarSelection.prepare({ownerId:actor.ownerId,binding:c.id,sessionExpiresAt:c.expiresAt});});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,409,{error:'Calendar-selection setup could not be prepared. No events read.'});}return true;}
  if(briefHistoryAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to view Brief history.'});return true;}
   const sequence=c.sequence;
   const current=()=>live(c)&&c.sequence===sequence;
   try{
    if(path.endsWith('/capture')){
     const {day,approved}=await body(req,['day','approved']);
     if(approved!==true||typeof day!=='string'||!validDay(day)||!current()||c.recordChanging||c.briefHistoryCapturing)throw Error();
     const marker={};
     c.briefHistoryCapturing=marker;
     let attempted=false;
     try{
      const snapshotId=await sessions.writeWithAccess(c.sessionId,()=>current(),async actor=>{
       const {layout}=await briefLayouts.read(c.id,actor,c.expiresAt);
       const rows=await api.listPrivateBriefRecords(actor.accessToken,actor.ownerId);
       if(!current())throw Error();
       const store={insert(ownerId,snapshot){
        if(!current())throw Error();
        attempted=true;
        return briefHistory.store.insert(ownerId,snapshot);
       }};
       const history=createPrivateBriefHistory({
        store,now,canRead:(_owner,section)=>briefHistory.canRead(actor,section)
       });
       return history.capture({ownerId:actor.ownerId,rows,layout,day,allowUndated:allowUndatedTasks});
      });
      if(!current())throw Error();
      send(res,200,snapshotId?{saved:true,snapshotId}:{saved:false});
     }catch{
      send(res,attempted?503:409,{error:attempted?
       'Snapshot save could not be confirmed. Check Brief history before trying again.':
       'The Brief snapshot could not be captured.'});
     }finally{
      if(c.briefHistoryCapturing===marker)c.briefHistoryCapturing=false;
     }
     return true;
    }
    if(path.endsWith('/list')){
     const {offset=0}=await body(req,['offset']);
     if(!Number.isSafeInteger(offset)||offset<0||offset>25000||offset%25||!current())throw Error();
     const page=await sessions.readWithAccess(c.sessionId,actor=>createPrivateBriefHistory({
      store:briefHistory.store,now,canRead:(_owner,section)=>briefHistory.canRead(actor,section)
     }).list(actor.ownerId,offset));
     if(!current())throw Error();
     send(res,200,page);
     return true;
    }
    const {snapshotId}=await body(req,['snapshotId']);
    if(typeof snapshotId!=='string'||!current()||
       !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(snapshotId))throw Error();
    const snapshot=await sessions.readWithAccess(c.sessionId,actor=>{
     if(!current())throw Error();
     const history=createPrivateBriefHistory({
      store:briefHistory.store,now,canRead:(_owner,section)=>briefHistory.canRead(actor,section)
     });
     return history.read(actor.ownerId,snapshotId);
    });
    if(!current())throw Error();
    send(res,200,snapshot&&Object.keys(snapshot.counts).length?{available:true,snapshot}:{available:false});
   }catch{send(res,409,{error:'The saved Brief snapshot could not be verified.'});}
   return true;
  }
  if(briefDateAction){try{const values=await body(req,['day']);if(typeof values.day!=='string'||!validDay(values.day))throw Error();return await serveBrief(req,res,c,values.day);}catch{send(res,409,{error:'Choose a valid Brief date. No records were changed.'});return true;}}
  if(briefWeekAction){if(!c.sessionId){send(res,401,{error:'Sign in to view saved days.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;try{const {includeRoutines=false,...fields}=await body(req,['anchor','range','weekStart',...(allowRecurringChores?['includeRoutines']:[])]);if(typeof includeRoutines!=='boolean')throw Error();const values=privateBriefWeekFields(fields);if(!live(c)||c.sequence!==n)throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{let rows;try{rows=await api.listPrivateBriefRecords(actor.accessToken,actor.ownerId);}catch{rows=null;}if(!live(c)||c.sequence!==n)throw Error();if(rows===null)return{available:false};try{return privateBriefWeek({rows,ownerId:actor.ownerId,values,now:now(),expiresAt:c.expiresAt,allowUndated:allowUndatedTasks,includeRoutines});}catch{return{available:false};}});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,409,{error:'The saved seven-day view could not be verified. Fetch latest before trying again.'});}return true;}
  if(commonTaskAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to review task memberships.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const action=path.split('/').at(-1);if(['begin','cancel'].includes(action)){clearCommonTaskPicker(c);if(action==='begin'){projectTaskLinks?.clear(c.id);projectTaskReader?.clear(c.id);clearSchoolEdits(c);clearSchoolRecords(c);projects.clear(c.id);c.projectOpenGeneration=(c.projectOpenGeneration??0)+1;}}
   if(['choose','select','review','target-summary','source-read','source-manage'].includes(action)){c.commonTaskGeneration=(c.commonTaskGeneration??0)+1;if(action==='target-summary'||action==='source-read'||action==='source-manage')commonTaskPicker.retireSelection(c.id);else commonTaskPicker.retireReview(c.id);}
   const managingSource=action==='source-manage';if(action==='source-read'||managingSource){clearSchoolEdits(c);clearSchoolRecords(c);}if(managingSource){c.taskEditOpenGeneration=(c.taskEditOpenGeneration??0)+1;taskEdits?.clear(c.id);searchTaskEdits?.clear(c.id);}const sourceSchoolGeneration=c.schoolEditOpenGeneration,sourceTaskGeneration=c.taskEditOpenGeneration,generation=c.commonTaskGeneration,n=c.sequence,current=()=>live(c)&&c.sequence===n&&c.commonTaskGeneration===generation&&(!managingSource||c.taskEditOpenGeneration===sourceTaskGeneration&&c.schoolEditOpenGeneration===sourceSchoolGeneration);let attempted=false,marker=null;
   try{const keys={begin:['referenceReadToken','query','offset','includeSubprojects'],choose:['viewId','sourceToken','targetToken','offset'],'target-summary':['viewId','targetToken','offset'],'source-read':['viewId','sourceReadToken'],'source-manage':['viewId','sourceReadToken'],select:['viewId','taskToken'],review:['viewId','linked'],save:['reviewId','approved'],cancel:[]},values=await body(req,keys[action]);if(!current())throw Error();
    if(action==='cancel'){if(Object.keys(values).length)throw Error();send(res,200,{cancelled:true});return true;}
    if(action==='save'){if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!current())return false;claim=commonTaskPicker.claim(c.id,actor.ownerId,values.reviewId);return commonTaskPicker.authorize(claim,actor);},async actor=>{if(!current())throw Error();attempted=true;return commonTaskPicker.save(claim,actor);});if(!current())throw Error();commonProjects.clear(c.id);schoolReader.clear(c.id);searchSchoolReader?.clear(c.id);clearSchoolEdits(c);projects.clear(c.id);commonTaskPicker.clear(c.id);send(res,200,result);return true;}
    const result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!current()||c.recordChanging)throw Error();if(action==='begin'){if(!/^[A-Za-z0-9_-]{43}$/.test(values.referenceReadToken||''))throw Error();const selected=await commonProjects.selectedRecord(c.id,actor,values.referenceReadToken);if(!current()||!commonProjects.isCurrentToken(c.id,values.referenceReadToken))throw Error();return commonTaskPicker.begin(c.id,actor,{targetRow:selected.record,targetReference:{kind:selected.sourceKind,recordId:selected.record.id},expiresAt:Math.min(c.expiresAt,selected.expiresAt),...Object.fromEntries(Object.entries(values).filter(([k])=>k!=='referenceReadToken'))});}if(action==='source-read'||managingSource){const selected=await commonTaskPicker.sourceRead(c.id,actor,values);if(!current())throw Error();if(managingSource){if(selected.task.reference.kind==='school-step'){if(!allowSchoolEdit)throw Error();const row=selected.task.source,ref=selected.task.reference,parent=row.payload.assessments.find(a=>a.academicId===ref.assessmentId);if(!parent)throw Error();const read=schoolReader.begin(c.id,actor.ownerId,selected.expiresAt)(row),edit=schoolEdits.begin(c.id,actor,row,selected.expiresAt);if(!current())throw Error();return{sourceKind:'school-step',taskTitle:selected.task.title,completed:selected.task.completed,assessmentTitle:parent.title,expiresAt:edit.expiresAt,schoolReadToken:read.schoolReadToken,editor:verifyCommonProjectEdit({sourceKind:'school-course',expiresAt:edit.expiresAt,edit},{now:now()})};}if(!allowTaskRead||!allowTaskEdit||!allowTaskDescriptionEdit||selected.task.reference.kind!=='task'||selected.task.completed)throw Error();const issued=taskEdits.begin(c.id,actor.ownerId,selected.expiresAt,1)(selected.task.source),editor=await taskEdits.read(c.id,actor,issued.editToken);if(!current())throw Error();return{sourceKind:'task',taskTitle:selected.task.title,completed:false,expiresAt:editor.expiresAt,editToken:issued.editToken,editor};}const row=selected.task.source,ref=selected.task.reference;if(ref.kind==='task'){if(!allowTaskRead)throw Error();const read=taskReader.begin(c.id,actor.ownerId,selected.expiresAt,1)(row),record=await taskReader.read(c.id,actor,read.taskReadToken);if(!current())throw Error();return{readOnly:true,sourceKind:'task',expiresAt:Math.min(selected.expiresAt,record.expiresAt),taskTitle:selected.task.title,completed:selected.task.completed,record};}const parent=row.payload.assessments.find(a=>a.academicId===ref.assessmentId);if(!parent)throw Error();const read=schoolReader.begin(c.id,actor.ownerId,selected.expiresAt)(row),record=await schoolReader.read(c.id,actor,read.schoolReadToken);if(!current())throw Error();return{readOnly:true,sourceKind:'school-step',expiresAt:Math.min(selected.expiresAt,record.expiresAt),taskTitle:selected.task.title,completed:selected.task.completed,assessmentTitle:parent.title,record};}return commonTaskPicker[action==='target-summary'?'targetSummary':action](c.id,actor,values);});
    if(!current()||action==='begin'&&!commonTaskPicker.currentView(c.id,result.viewId)||(action==='choose'||action==='target-summary'||action==='source-read'||action==='source-manage')&&!commonTaskPicker.currentView(c.id,action==='choose'?result.viewId:values.viewId)||action==='select'&&!commonTaskPicker.currentReviewView(c.id,result.viewId)||action==='review'&&!result.noChanges&&!commonTaskPicker.current(c.id,result.reviewId))throw Error();send(res,200,result);
   }catch(error){send(res,attempted?503:409,{error:attempted?'Task membership save could not be confirmed and may have completed. Fetch current sources before trying again.':error.code==='SCHOOL_IDENTITIES_REQUIRED'?'Prepare and approve academic identities in the original course before selecting its steps.':'Task sources or review changed. Fetch current sources before reviewing again.',...(!attempted&&error.code==='SCHOOL_IDENTITIES_REQUIRED'?{code:error.code}:{})});}finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;
  }
  if(commonProjectAction){projectTaskLinks?.clear(c.id);projectTaskReader?.clear(c.id);if(!c.sessionId){send(res,401,{error:'Sign in to browse saved programs and projects.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence,managing=path.endsWith('/references-manage');if(managing){clearSchoolRecords(c);clearSchoolEdits(c);projects.clear(c.id);c.projectOpenGeneration=(c.projectOpenGeneration??0)+1;}const schoolGeneration=c.schoolEditOpenGeneration,projectGeneration=c.projectOpenGeneration;const current=()=>live(c)&&c.sequence===n&&(!managing||c.schoolEditOpenGeneration===schoolGeneration&&c.projectOpenGeneration===projectGeneration);try{const listing=path.endsWith('/references-list'),values=await body(req,listing?['query','kind','section','offset']:['referenceReadToken']);if(!listing&&(Object.keys(values).length!==1||!/^[A-Za-z0-9_-]{43}$/.test(values.referenceReadToken||''))||!current())throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!current()||c.recordChanging)throw Error();if(!managing)return listing?commonProjects.list(c.id,actor,c.expiresAt,values):commonProjects.read(c.id,actor,values.referenceReadToken);const selected=await commonProjects.selectedRecord(c.id,actor,values.referenceReadToken);if(!current()||c.recordChanging||!commonProjects.isCurrentToken(c.id,values.referenceReadToken))throw Error();const expiresAt=Math.min(selected.expiresAt,c.expiresAt),edit=selected.sourceKind==='project'?projects.openRecord(c.id,actor,selected.record,expiresAt):schoolEdits.begin(c.id,actor,selected.record,expiresAt);return verifyCommonProjectEdit({sourceKind:selected.sourceKind,expiresAt:edit.expiresAt,edit},{now:now()});});if(!current()||listing&&!commonProjects.currentView(c.id,result.viewId)||!listing&&!commonProjects.isCurrentToken(c.id,values.referenceReadToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'Saved programs and projects could not be verified. Fetch current items before opening them again.'});}return true;}
  if(schoolRecordsAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to review School programs and courses.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence,action=path.split('/').at(-1),generation=action==='records-open'?(clearSchoolRecords(c),clearSchoolEdits(c),c.schoolRecordsGeneration):c.schoolRecordsGeneration;let attempted=false,marker=null;
   try{
    const keys={'records-open':['schoolReadToken'],'records-review':['viewId','kind','fields','programToken'],'records-save':['reviewId','approved'],'records-cancel':[]},values=await body(req,keys[action],16384);
    if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation||c.recordChanging)throw Error();
    if(action==='records-cancel'){if(Object.keys(values).length)throw Error();clearSchoolRecords(c);send(res,200,{cancelled:true});return true;}
    if(action==='records-save'){
     if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;
     const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation)return false;claim=schoolRecords.claim(c.id,actor.ownerId,values.reviewId);return schoolRecords.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation)throw Error();attempted=true;return schoolRecords.save(claim,actor);});
     if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation)throw Error();schoolReader.clear(c.id);clearSchoolEdits(c);searchSchoolReader?.clear(c.id);commonProjects?.clear(c.id);send(res,200,result);return true;
    }
    const result=await sessions.readWithAccess(c.sessionId,async actor=>{
     if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation||c.recordChanging)throw Error();
     if(action==='records-open'){
      if(Object.keys(values).length!==1||typeof values.schoolReadToken!=='string'||values.schoolReadToken!==''&&!/^[A-Za-z0-9_-]{43}$/.test(values.schoolReadToken))throw Error();
      let course=null;if(values.schoolReadToken){course=await schoolReader.selectedRecord(c.id,actor,values.schoolReadToken);if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation||c.recordChanging||!schoolReader.isCurrentToken(c.id,values.schoolReadToken))throw Error();}
      return schoolRecords.open(c.id,actor,c.expiresAt,{course});
     }
     return schoolRecords.prepare(c.id,actor,values);
    });
    if(!live(c)||c.sequence!==n||c.schoolRecordsGeneration!==generation||action==='records-open'&&!schoolRecords.currentView(c.id,result.viewId)||action==='records-review'&&!result.noChanges&&!schoolRecords.current(c.id,result.reviewId))throw Error();send(res,200,result);
   }catch{send(res,attempted?503:409,{error:attempted?'School save could not be confirmed and may have completed. Keep your draft and fetch current School records before trying again.':'School source, schema or review changed. Keep your draft and fetch current School records before reviewing again.'});}
   finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;
  }
  if(schoolEditAction){if(!c.sessionId){send(res,401,{error:'Sign in to review saved School changes.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence,action=path.split('/').at(-1);if(['edit-read','edit-cancel'].includes(action))clearSchoolEdits(c);if(action==='edit-read')clearSchoolRecords(c);const generation=c.schoolEditOpenGeneration;let attempted=false,marker=null;try{const keys={'edit-read':['schoolReadToken'],'edit-review':['editToken','fields'],'edit-save':['reviewId','approved'],'edit-cancel':[],'identity-review':['editToken'],'academic-read':['editToken'],'academic-review':['editToken','viewId','assessments'],'structure-read':['editToken'],'structure-review':['editToken','viewId','operation'],'recovery-read':['editToken'],'recovery-review':['editToken','viewId','operation']},values=await body(req,keys[action],action==='academic-review'?524288:16384);if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation||c.recordChanging)throw Error();if(action==='edit-cancel'){send(res,200,{cancelled:true});return true;}if(action==='edit-save'){if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation)return false;claim=schoolEdits.claim(c.id,actor.ownerId,values.reviewId);return schoolEdits.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation)throw Error();attempted=true;return schoolEdits.save(claim,actor);});if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation)throw Error();schoolReader.clear(c.id);searchSchoolReader?.clear(c.id);commonProjects?.clear(c.id);send(res,200,result);return true;}const result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation||c.recordChanging)throw Error();if(action==='edit-read'){if(Object.keys(values).length!==1||!/^[A-Za-z0-9_-]{43}$/.test(values.schoolReadToken||''))throw Error();const row=await schoolReader.selectedRecord(c.id,actor,values.schoolReadToken);if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation||c.recordChanging||!schoolReader.isCurrentToken(c.id,values.schoolReadToken))throw Error();return schoolEdits.begin(c.id,actor,row,c.expiresAt);}if(action==='recovery-read')return schoolEdits.readAcademicRecovery(c.id,actor,values);if(action==='recovery-review')return schoolEdits.reviewAcademicRecovery(c.id,actor,values);if(action==='structure-read')return schoolEdits.readAcademicStructure(c.id,actor,values);if(action==='structure-review')return schoolEdits.reviewAcademicStructure(c.id,actor,values);if(action==='academic-read')return schoolEdits.readAcademic(c.id,actor,values);if(action==='academic-review')return schoolEdits.reviewAcademic(c.id,actor,values);return action==='identity-review'?schoolEdits.reviewIdentities(c.id,actor,values):schoolEdits.review(c.id,actor,values);});if(!live(c)||c.sequence!==n||c.schoolEditOpenGeneration!==generation||action==='edit-read'&&!schoolEdits.isCurrentToken(c.id,result.editToken)||['academic-read','structure-read','recovery-read'].includes(action)&&!schoolEdits.currentAcademicView(c.id,result.viewId)||['edit-review','identity-review','academic-review','structure-review','recovery-review'].includes(action)&&!result.noChanges&&!schoolEdits.current(c.id,result.reviewId))throw Error();send(res,200,result);}catch(err){if(!attempted&&err?.code==='SCHOOL_IDENTITIES_REQUIRED'){send(res,409,{error:'Prepare and approve academic record identities before editing assessments and steps.',code:'SCHOOL_IDENTITIES_REQUIRED'});return true;}send(res,attempted?503:409,{error:attempted?'School save could not be confirmed and may have completed. Keep your draft and fetch current School records before trying again.':'School record or review changed. Keep your draft and fetch current School records before reviewing again.'});}finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;}
  if(schoolHistoryAction){if(!c.sessionId){send(res,401,{error:'Sign in to open saved record history.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;try{const list=path.endsWith('/history-list'),values=await body(req,list?['schoolReadToken','offset']:['historyReadToken']);if(list?Object.keys(values).length<1||Object.keys(values).length>2||!/^[A-Za-z0-9_-]{43}$/.test(values.schoolReadToken||'')||Object.hasOwn(values,'offset')&&(!Number.isInteger(values.offset)||values.offset<0||values.offset>999950||values.offset%50):Object.keys(values).length!==1||!/^[A-Za-z0-9_-]{43}$/.test(values.historyReadToken||''))throw Error();if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();const result=await sessions.readWithAccess(c.sessionId,actor=>{if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();return list?schoolReader.listVersions(c.id,actor,values.schoolReadToken,{offset:values.offset??0}):schoolReader.readVersion(c.id,actor,values.historyReadToken);});if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();send(res,200,result);}catch{send(res,409,{error:'Saved record history could not be verified. Fetch current School records before opening history again.'});}return true;}
  if(academicCalendarAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to open the academic calendar.'});return true;}
   const sequence=c.sequence;
   try{
    const values=await body(req,['viewId','program','day','offset']);
    if(Object.keys(values).length!==4||!live(c)||sequence!==c.sequence||c.recordChanging)throw Error();
    const result=await sessions.readWithAccess(c.sessionId,actor=>schoolReader.calendar(c.id,actor,values));
    if(!live(c)||sequence!==c.sequence||c.recordChanging||!schoolReader.currentView(c.id,values.viewId))throw Error();
    send(res,200,result);
   }catch{send(res,409,{error:'The saved School calendar changed. Fetch latest School before reopening it.'});}
   return true;
  }
  if(schoolLibraryAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to open School Library.'});return true;}
   const n=c.sequence,action=path.split('/').at(-1);
   const keys={'library-open':['schoolReadToken','offset'],'library-review':['viewId','choice','kind'],'library-save':['viewId','reviewId','approved'],'library-download':['viewId','choice'],'library-close':[],'library-plan':['viewId','choice'],'library-apply':['viewId','choice','approved']};
   let writing=null;
   try{
    const values=await body(req,keys[action]);
    if(Object.keys(values).length!==keys[action].length||!live(c)||c.sequence!==n||c.recordChanging)throw Error();
    const marker=c.schoolLibraryOperation={};
    const current=()=>live(c)&&c.sequence===n&&c.schoolLibraryOperation===marker&&(!c.recordChanging||c.recordChanging===writing);
    if(action==='library-close'){c.schoolLibrary=null;send(res,200,{closed:true});return true;}
    if(action==='library-save'||action==='library-apply'){
     const view=c.schoolLibrary,claim=action==='library-save'?view?.review:view?.proposals?.get(values.choice);
     if(!claim||view.id!==values.viewId||values.approved!==true||action==='library-save'&&values.reviewId!==claim.id)throw Error();
     view.review=null;view.proposals=null;c.recordChanging=writing={};
     const result=await sessions.writeWithAccess(c.sessionId,actor=>current()&&view.owner===actor.ownerId&&view.expiresAt>now()&&schoolReader.isCurrentToken(c.id,view.schoolReadToken),
      actor=>schoolLibrary.save(c,actor,values,claim,current));
     if(!current())throw Error();schoolReader.clear(c.id);clearSchoolEdits(c);searchSchoolReader?.clear(c.id);commonProjects?.clear(c.id);send(res,200,result);
    }else{
     if(action==='library-open')c.schoolLibrary=null;
     else if(c.schoolLibrary){c.schoolLibrary.review=null;c.schoolLibrary.proposals=null;}
     const result=await sessions.readWithAccess(c.sessionId,actor=>{
      if(!current())throw Error();
      if(action==='library-open')return schoolLibrary.open(c,actor,values.schoolReadToken,values.offset,allowSchoolEdit,current);
      if(action==='library-plan')return schoolLibrary.inspectPlan(c,actor,values,current);
      return action==='library-review'?schoolLibrary.review(c,actor,values,current):schoolLibrary.download(c,actor,values,current);
     });
     if(!current())throw Error();send(res,200,result);
    }
   }catch{send(res,409,{error:['library-save','library-apply'].includes(action)?'Guide save could not be confirmed. Reopen the School record to check its history.':'The file or School record changed, or this version is already linked. Reopen School Library to check.'});}
   finally{if(writing&&c.recordChanging===writing)c.recordChanging=null;}
   return true;
  }
  if(studyAvailabilityAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to check saved study availability.'});return true;}
   const n=c.sequence,action=path.split('/').at(-1);
   let writing=null;
   try{
    const v=await body(req,action==='study-availability'?['viewId','availability','sessionMinutes']:action==='study-review'?['viewId','schoolReadToken','day','start','end']:['reviewId','approved']);
    const active=()=>live(c)&&n===c.sequence&&(!c.recordChanging||c.recordChanging===writing);
    if(!active()||c.recordChanging)throw Error();
    if(action==='study-save'){
     const r=c.studyReview;
     if(!r||v.reviewId!==r.id||v.approved!==true||!schoolReader.currentView(c.id,r.viewId)||r.expiresAt<=now())throw Error();
     c.studyReview=null;c.recordChanging=writing={};
     const current=()=>active()&&schoolReader.currentView(c.id,r.viewId)&&r.expiresAt>now();
     const result=await sessions.writeWithAccess(c.sessionId,actor=>current()&&actor.ownerId===r.owner,async actor=>{
      const course=await schoolReader.selectedRecord(c.id,actor,r.schoolReadToken);
      const rows=await api.listPrivateStudySchedule(actor.accessToken,actor.ownerId);
      const available=availableStudyWindows({rows,owner:actor.ownerId,...r.request,notBefore:newYorkTaskDay(now())});
      if(!current()||course.id!==r.courseId||course.version!==r.version||!available.some(w=>stableStringify(w)===stableStringify(r.slot)))throw Error();
      const schedule=rows.map(row=>[row.id,row.version]).sort(([a],[b])=>a.localeCompare(b));
      if(schedule.some(([id,version])=>typeof id!=='string'||!Number.isInteger(version)||version<1))throw Error();
      const ack=await api.appendPrivateStudySession(actor.accessToken,course.id,course.version,schedule,r.session);
      const expected={...course.payload,studySessions:[...course.payload.studySessions,r.session]};
      if(!Array.isArray(ack)||ack.length!==1||ack[0].owner_id!==actor.ownerId||ack[0].id!==course.id||ack[0].version!==course.version+1||stableStringify(ack[0].payload)!==stableStringify(expected))throw Error();
      const [verified]=await api.getPrivateSchoolRecord(actor.accessToken,course.id,actor.ownerId);
      if(!current()||verified?.version!==ack[0].version||stableStringify(verified.payload)!==stableStringify(expected))throw Error();
      return {saved:true};
     });
     if(!active())throw Error();c.studyOptions=null;schoolReader.clear(c.id);send(res,200,result);
    }else{
     if(!schoolReader.currentView(c.id,v.viewId))throw Error();
     const marker={};c.studyOperation=marker;c.studyReview=null;
     const current=()=>active()&&c.studyOperation===marker&&schoolReader.currentView(c.id,v.viewId);
     const result=await sessions.readWithAccess(c.sessionId,async actor=>{
      if(action==='study-availability'){
       c.studyOptions=null;
       const request={availability:v.availability,sessionMinutes:v.sessionMinutes};
       const windows=availableStudyWindows({rows:await api.listPrivateStudySchedule(actor.accessToken,actor.ownerId),owner:actor.ownerId,...request,notBefore:newYorkTaskDay(now())});
       if(!current())throw Error();
       c.studyOptions={request,windows,viewId:v.viewId};
       return {viewId:v.viewId,windows,providerRead:false};
      }
      const options=c.studyOptions,slot=options?.windows.find(w=>w.day===v.day&&w.start===v.start&&w.end===v.end);
      if(options?.viewId!==v.viewId||!slot)throw Error();
      const course=await schoolReader.selectedRecord(c.id,actor,v.schoolReadToken);
      if(!current()||course.payload.kind!=='course'||course.payload.status==='Completed'||course.payload.studySessions.length>=50)throw Error();
      const rows=await api.listPrivateStudySchedule(actor.accessToken,actor.ownerId);
      const available=availableStudyWindows({rows,owner:actor.ownerId,...options.request,notBefore:newYorkTaskDay(now())});
      if(!current()||!available.some(w=>stableStringify(w)===stableStringify(slot)))throw Error();
      const session={title:'Study session',day:slot.day,time:slot.start,endTime:slot.end,...(course.payload.academicIdentityVersion===1?{academicId:randomUUID()}:{})};
      const expiresAt=Math.min(c.expiresAt,now()+300000),id=random();
      c.studyReview={id,expiresAt,viewId:v.viewId,owner:actor.ownerId,schoolReadToken:v.schoolReadToken,courseId:course.id,version:course.version,slot,request:options.request,session};
      return {reviewId:id,expiresAt,title:course.payload.title,...slot};
     });
     if(!current())throw Error();send(res,200,result);
    }
   }catch{send(res,409,{error:action==='study-save'?'The study session save could not be confirmed. Reopen the course before retrying.':'The saved schedule or course changed. Check availability again.'});}
   finally{if(writing&&c.recordChanging===writing)c.recordChanging=null;}
   return true;
  }
  if(schoolReadAction){if(!c.sessionId){send(res,401,{error:'Sign in to open saved School records.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;try{const overview=path.endsWith('/overview'),values=await body(req,overview?[]:['schoolReadToken']);if(Object.keys(values).length!==(overview?0:1)||!overview&&!/^[A-Za-z0-9_-]{43}$/.test(values.schoolReadToken||'')||!live(c)||c.sequence!==n||c.recordChanging)throw Error();if(overview){clearSchoolRecords(c);clearSchoolEdits(c);}const result=await sessions.readWithAccess(c.sessionId,actor=>{if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();return overview?schoolReader.overview(c.id,actor,c.expiresAt):schoolReader.read(c.id,actor,values.schoolReadToken);});if(!live(c)||c.sequence!==n||overview&&!schoolReader.currentView(c.id,result.viewId)||!overview&&!schoolReader.isCurrentToken(c.id,values.schoolReadToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'Saved School records could not be verified. Fetch current School records before opening them again.'});}return true;}
  if(calendarDayAction){if(!c.sessionId){send(res,401,{error:'Sign in to open a saved day schedule.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;try{const listing=path.endsWith('/list'),values=await body(req,listing?['day','query','offset','eventKind','eventSource','eventCategory']:['eventReadToken']);if(!live(c)||c.sequence!==n)throw Error();if(!listing&&(Object.keys(values).length!==1||!/^[A-Za-z0-9_-]{43}$/.test(values.eventReadToken||'')))throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{
 await checkSearchSection(actor,'Calendar');
 const result=await (listing?calendarDays.list(c.id,actor,c.expiresAt,values):calendarDays.read(c.id,actor,values.eventReadToken));
 await checkSearchSection(actor,'Calendar');
 return result;
});if(!live(c)||c.sequence!==n||listing&&!calendarDays.currentView(c.id,result.viewId)||!listing&&!calendarDays.isCurrentToken(c.id,values.eventReadToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'This saved day schedule could not be verified. Open the date again to check its current records.'});}return true;}
  if(favoriteItemAction){
   const [service,field]=favoriteItem;
   if(!c.sessionId){send(res,401,{error:'Sign in to view favorite items.'});return true;}
   const operation=favoriteItemRoute[2],seq=c.sequence,lockGeneration=c.scopedLockGeneration;
   const documentFavorite=field==='documentReadToken';
   const current=()=>live(c)&&c.sequence===seq&&
    (!documentFavorite||!c.scopedLockPending&&c.scopedLockGeneration===lockGeneration);
   const readFavorite=(actor,read)=>documentFavorite?readDocumentSearch(actor,read):read();
   const changing=()=>c.recordChanging||c.saving||c.noteSaving||c.taskSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating;
   let attempted=false,marker=null;
   try{
    const keys={list:['offset','collection'],open:[field],read:[field],review:['baseTag','favorite','members'],save:['reviewId','approved'],cancel:[]};
    const values=await body(req,keys[operation],8192);if(!current()||changing())throw Error();
    if(operation==='cancel'){service.clear(c.id);send(res,200,{cancelled:true});return true;}
    let result;
    if(operation==='save'){
     if(values.approved!==true)throw Error();
     c.recordChanging=marker={};let claim;
     result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(documentFavorite)await checkDocumentSearch(actor);if(!current()||c.recordChanging!==marker)return false;claim=service.claim(c.id,actor,values.reviewId);return service.authorize(claim,actor);},async actor=>{if(documentFavorite)await checkDocumentSearch(actor);if(!current()||c.recordChanging!==marker)throw Error();attempted=true;return service.save(claim,actor);});
    }else if(operation==='open'&&field==='documentReadToken'){
     const key=values.documentReadToken;
     const source=await sessions.readWithAccess(c.sessionId,actor=>readDocumentSearch(actor,()=>favoriteDocumentReader.selected(c.id,actor,key)));
     if(!favoriteDocumentReader.current(c.id,key)||changing())throw Error();
     result={fields:source.doc.fields,expiresAt:source.expiresAt};
    }else if(operation==='open'&&field==='schoolReadToken'){
     const key=values.schoolReadToken;
     result=await sessions.readWithAccess(c.sessionId,actor=>favoriteSchoolReader.read(c.id,actor,key));
     if(!favoriteSchoolReader.isCurrentToken(c.id,key)||changing()||result.kind!==(favoriteItemRoute[1]==='programs'?'degree':'course'))throw Error();
    }else if(operation==='open'){
     const key=values[field];if(!favoriteEventReader.hasAction(c.id,key))throw Error();
     result=await sessions.readWithAccess(c.sessionId,async actor=>({...await favoriteEventReader.read(c.id,actor,key),readOnly:true}));
     if(!favoriteEventReader.hasAction(c.id,key)||changing())throw Error();
    }else if(operation==='list'){
     const generation=c.favoriteNoteListGeneration=(c.favoriteNoteListGeneration??0)+1;
     const valid=()=>current()&&!changing()&&c.favoriteNoteListGeneration===generation;
     result=await sessions.readWithAccess(c.sessionId,actor=>readFavorite(actor,()=>service.list(c.id,actor,c.expiresAt,values.offset??0,valid,values.collection)));if(!valid())throw Error();
    }else result=await sessions.readWithAccess(c.sessionId,actor=>readFavorite(actor,()=>operation==='read'?service.read(c.id,actor,c.expiresAt,values[field]):service.review(c.id,actor,values)));
    if(!current())throw Error();send(res,200,result);
   }catch{send(res,attempted?503:409,{error:attempted?'Favorite save could not be confirmed. Fetch the current item and Favorites.':'Favorites changed or are unavailable. Fetch the current item and Favorites.'});}
   finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;
  }
  if(calendarPresentationAction||quickAddLayoutAction||onboardingAction||favoritesAction){
   const presentation=favoritesAction?favorites:onboardingAction?onboarding:quickAddLayoutAction?quickAddLayouts:calendarPresentations;
   const label=favoritesAction?'Favorites':onboardingAction?'personal setup':quickAddLayoutAction?'Quick Add settings':'Calendar display';
   if(!c.sessionId){send(res,401,{error:'Sign in to customize '+label+'.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;
   if(widgetFavoritesAction){
    const selecting=path.endsWith('/widget-select'),marker=selecting?Symbol():null;
    if(selecting)c.favoriteWidgetSelection=marker;
    const current=()=>live(c)&&c.sequence===n&&!c.recordChanging&&(!selecting||c.favoriteWidgetSelection===marker);
    try{
     const values=await body(req,selecting?['filter','choice']:['filter']);
     if(!current())throw Error();
     const result=await sessions.readWithAccess(c.sessionId,actor=>selecting
      ?favoritesWidget.select(c,actor,values,current)
      :favoritesWidget.list(c,actor,values.filter,current));
     if(!current())throw Error();
     send(res,200,result);
    }catch{send(res,409,{error:'Favorites changed or are unavailable. Refresh the widget to try again.'});}
    return true;
   }
   if(favoritesAction&&path.endsWith('/pages')){
    try{
     await body(req,[]);if(!live(c)||c.sequence!==n)throw Error();
     const saved=await sessions.readWithAccess(c.sessionId,actor=>favorites.valueFor(actor));
     if(!live(c)||c.sequence!==n)throw Error();
     send(res,200,{readOnly:true,pages:saved.pages.map(row=>row.page).filter(page=>favoritePages.includes(page)),expiresAt:Math.min(c.expiresAt,now()+300000)});
    }catch{send(res,409,{error:'Saved favorite pages are unavailable.'});}
    return true;
   }
   let attempted=false,marker=null;try{const action=path.split('/').at(-1),keys={read:[],review:['baseTag','layout'],save:['reviewId','approved'],cancel:[]},values=await body(req,keys[action],favoritesAction?131072:4096);if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();if(action==='cancel'){presentation.clear(c.id);send(res,200,{cancelled:true});return true;}if(action==='save'){if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;claim=presentation.claim(c.id,actor.ownerId,values.reviewId);return presentation.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return presentation.save(claim,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);return true;}const result=await sessions.readWithAccess(c.sessionId,actor=>action==='read'?presentation.read(c.id,actor,c.expiresAt):presentation.prepare(c.id,actor,values));if(!live(c)||c.sequence!==n||action==='read'&&!presentation.currentView(c.id,result.viewId)||action==='review'&&!result.noChanges&&!presentation.current(c.id,result.reviewId))throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?label+' save could not be confirmed and may have completed. Keep your draft and fetch the latest settings before trying again.':label+' settings or review changed. Fetch current settings before reviewing again.'});}finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;}
  if(widgetLayoutAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to customize The Curation.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence;let marker=null,attempted=false;try{
    const action=path.split('/').at(-1),values=await body(req,{read:[...(allowWidgetPages?['page']:[]),...(allowWidgetSourceAssociations?['sourceChoices']:[])],review:['baseTag','layouts',...(allowWidgetSourceAssociations?['sourceSelections']:[])],save:['reviewId','approved'],cancel:[],'source-read':['viewId','associationId'],'history-list':['viewId','offset'],'history-read':['historyReadToken']}[action],65536);
    if(!live(c)||c.sequence!==n)throw Error();
    if(action==='cancel'){if(Object.keys(values).length)throw Error();c.widgetLayoutOpenGeneration=(c.widgetLayoutOpenGeneration??0)+1;widgetLayouts.clear(c.id);send(res,200,{cancelled:true});return true;}
    if(action==='read'){if(Object.keys(values).length>(allowWidgetPages?1:0)+(allowWidgetSourceAssociations?1:0)||values.page!==undefined&&typeof values.page!=='string'||values.sourceChoices!==undefined&&values.sourceChoices!==true)throw Error();const generation=c.widgetLayoutOpenGeneration=(c.widgetLayoutOpenGeneration??0)+1,result=await sessions.readWithAccess(c.sessionId,actor=>widgetLayouts.read(c.id,actor,c.expiresAt,{page:values.page??'curation',sourceChoices:values.sourceChoices===true}));if(!live(c)||c.sequence!==n||c.widgetLayoutOpenGeneration!==generation||!widgetLayouts.currentView(c.id,result.viewId))throw Error();send(res,200,result);return true;}
    if(action==='source-read'){if(!allowWidgetSourceAssociations||Object.keys(values).length!==2||!/^[A-Za-z0-9_-]{43}$/.test(values.viewId||'')||!/^([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(values.associationId||'')||!widgetLayouts.currentView(c.id,values.viewId))throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{const [selected,display]=await Promise.all([widgetLayouts.readSource(c.id,actor,values.viewId,values.associationId),visibleRecordColors(actor)]);if(!live(c)||c.sequence!==n||!widgetLayouts.currentView(c.id,values.viewId))throw Error();const recovery=allowRecentlyDeleted?recoveryServices[selected.source.type==='project'?3:0].add(c.id,actor.ownerId,selected.expiresAt,selected.source.record):null;if(selected.source.type==='note'){const action=noteReader?.add(c.id,actor.ownerId,selected.expiresAt,selected.source.record);if(!action?.noteToken)throw Error();return{...display?.(selected.source.record),type:'note',title:selected.source.title,section:selected.source.section,noteToken:action.noteToken,expiresAt:Math.min(action.expiresAt,recovery?.expiresAt??action.expiresAt),...(recovery?.recordToken?{recordToken:recovery.recordToken}:{})};}if(selected.source.type==='project'){const action=briefProjectReader?.add(c.id,actor.ownerId,selected.expiresAt,selected.source.record);if(!action?.projectReadToken)throw Error();return{...display?.(selected.source.record),type:'project',title:selected.source.title,section:selected.source.section,status:selected.source.status,projectReadToken:action.projectReadToken,expiresAt:Math.min(action.expiresAt,recovery?.expiresAt??action.expiresAt),...(recovery?.recordToken?{recordToken:recovery.recordToken}:{})};}throw Error();});if(!live(c)||c.sequence!==n||!widgetLayouts.currentView(c.id,values.viewId))throw Error();send(res,200,result);return true;}
    if(action==='history-list'||action==='history-read'){if(action==='history-list'&&(typeof values.viewId!=='string'||values.offset!==undefined&&(!Number.isInteger(values.offset)||values.offset<0||values.offset%50))||action==='history-read'&&(Object.keys(values).length!==1||typeof values.historyReadToken!=='string'))throw Error();const result=await sessions.readWithAccess(c.sessionId,actor=>action==='history-list'?widgetLayouts.listVersions(c.id,actor,values.viewId,{offset:values.offset??0}):widgetLayouts.readVersion(c.id,actor,values.historyReadToken));if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);return true;}
    if(action==='review'){if(Object.keys(values).length!==(allowWidgetSourceAssociations&&Object.hasOwn(values,'sourceSelections')?3:2))throw Error();const result=await sessions.readWithAccess(c.sessionId,actor=>widgetLayouts.prepare(c.id,actor,values));if(!live(c)||c.sequence!==n||!result.noChanges&&!widgetLayouts.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}
    if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.recordChanging!==marker)return false;claim=widgetLayouts.claim(c.id,actor.ownerId,values.reviewId);return widgetLayouts.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n||c.recordChanging!==marker)throw Error();attempted=true;return widgetLayouts.save(claim,actor);});if(!live(c)||c.sequence!==n||c.recordChanging!==marker)throw Error();send(res,200,result);
   }catch{send(res,attempted?503:409,{error:attempted?'Widget layout save could not be confirmed. Keep the draft and fetch latest before another review.':'Widget layouts could not be verified. Fetch current settings before reviewing again.'});}finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;
  }
  if(briefLayoutAction){if(!c.sessionId){send(res,401,{error:'Sign in to customize your Daily Brief.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;let attempted=false,marker=null;try{const action=path.split('/').at(-1),keys={read:[],review:['baseTag','layout'],save:['reviewId','approved'],cancel:[]},values=await body(req,keys[action]);if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();if(action==='cancel'){briefLayouts.clear(c.id);send(res,200,{cancelled:true});return true;}if(action==='save'){if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;claim=briefLayouts.claim(c.id,actor.ownerId,values.reviewId);return briefLayouts.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return briefLayouts.save(claim,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);return true;}const result=await sessions.readWithAccess(c.sessionId,actor=>action==='read'?briefLayouts.read(c.id,actor,c.expiresAt):briefLayouts.prepare(c.id,actor,values));if(!live(c)||c.sequence!==n||action==='read'&&!briefLayouts.currentView(c.id,result.viewId)||action==='review'&&!result.noChanges&&!briefLayouts.current(c.id,result.reviewId))throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Brief layout save could not be confirmed and may have completed. Keep your draft and fetch the latest settings before trying again.':'Brief settings or review changed. Fetch current settings before reviewing again.'});}finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;}
  if(projectAction){commonProjects?.clear(c.id);clearProjectOverview(c);searchProjectReader?.clear(c.id);projectTaskReader?.clear(c.id);if(!c.sessionId){send(res,401,{error:'Sign in to use private projects.'});return true;}if(c.recordChanging||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating||c.saving){send(res,409,{error:'A saved change is still being checked.'});return true;}const action=path.split('/').at(-1);if(['tasks-source-read','tasks-source-manage'].includes(action)){projectTaskLinks.retireReviews(c.id);clearSchoolEdits(c);clearSchoolRecords(c);if(action==='tasks-source-manage'){c.taskEditOpenGeneration=(c.taskEditOpenGeneration??0)+1;taskEdits?.clear(c.id);searchTaskEdits?.clear(c.id);}c.projectOpenGeneration=(c.projectOpenGeneration??0)+1;}if(['list','pipeline','profile','read','cancel'].includes(action)){c.projectOpenGeneration=(c.projectOpenGeneration??0)+1;if(action!=='read'){projects.clear(c.id);if(c.searchProjectSection){projectTaskLinks?.clear(c.id);hierarchy?.clear(c.id);}c.searchProjectSection=null;}}const sourceManaging=action==='tasks-source-manage',sourceGeneration=c.schoolEditOpenGeneration,sourceTaskGeneration=c.taskEditOpenGeneration,projectGeneration=c.projectOpenGeneration,n=c.sequence,service=hierarchyAction?hierarchy:projectTaskAction?projectTaskLinks:projects;let attempted=false,marker=null;
   try{const keys={'structure-list':['projectToken','offset','query','direction'],'structure-review':['projectToken','linked'],'structure-save':['reviewId','approved'],'structure-cancel':[],list:['offset','query','section','status'],pipeline:['offset','query','stage'],profile:['offset','query'],'note-options':['projectToken','query','offset','linkedOnly'],'note-review':['projectToken','choice','linked'],'note-read':['projectToken','choice'],'mail-options':['projectToken','offset'],'mail-review':['projectToken','choice'],read:['projectToken'],receipts:['projectToken','offset'],'receipt-download':['projectToken'],review:['action','fields','projectToken',...(allowDocuments?['receiptChoice']:[])],save:['reviewId','approved'],cancel:[],'tasks-list':['projectToken','offset','query','linkedOnly',...(allowProjectHierarchy?['includeSubprojects']:[])],'tasks-review':['taskToken','linked'],'tasks-save':['reviewId','approved'],'tasks-cancel':[],'tasks-source-read':['taskToken'],'tasks-source-manage':['taskToken']},values=await body(req,keys[action],action==='review'?65536:4096);if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration)||c.recordChanging)throw Error();if(!projectTaskAction){projectTaskReader?.clear(c.id);projectTaskLinks?.clear(c.id);}if(!hierarchyAction)hierarchy?.clear(c.id);if(action.endsWith('cancel')){if(projectTaskAction)projectTaskReader?.clear(c.id);service.clear(c.id);if(!projectTaskAction)recoveryServices[3]?.clear(c.id);send(res,200,{cancelled:true});return true;}if(action==='save'||action==='tasks-save'||action==='structure-save'){if(values.approved!==true||Object.keys(values).length!==2)throw Error();c.recordChanging=marker={};let claim;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration))return false;await checkProjectSearchHandoff(actor,c,action);claim=service.claim(c.id,actor.ownerId,values.reviewId);return service.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration))throw Error();await checkProjectSearchHandoff(actor,c,action);attempted=true;const saved=await service.save(claim,actor);if(hierarchyAction)projects.advanceHierarchyVersions(c.id,actor,[claim.parent,claim.child]);return saved;});if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration))throw Error();send(res,200,result);return true;}
    const result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration)||c.recordChanging)throw Error();await checkProjectSearchHandoff(actor,c,action);if(action==='tasks-source-read'||sourceManaging){if(Object.keys(values).length!==1||!/^[A-Za-z0-9_-]{43}$/.test(values.taskToken||''))throw Error();const selected=await projectTaskLinks.selectedRecord(c.id,actor,values.taskToken);if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration))throw Error();if(sourceManaging&&selected.task.reference.kind==='task'){if(!allowTaskEdit||!allowTaskDescriptionEdit||selected.task.completed)throw Error();const action=taskEdits.begin(c.id,actor.ownerId,selected.expiresAt,1)(selected.task.source);if(!action.editToken)throw Error();const editor=await taskEdits.read(c.id,actor,action.editToken);if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration||c.schoolEditOpenGeneration!==sourceGeneration)throw Error();return{sourceKind:'task',taskTitle:selected.task.title,completed:false,expiresAt:editor.expiresAt,editToken:action.editToken,editor};}if(selected.task.reference.kind!=='school-step'||sourceManaging&&!allowSchoolEdit)throw Error();const row=selected.task.source,ref=selected.task.reference;if(ref.kind==='task'){if(!allowTaskRead)throw Error();const read=taskReader.begin(c.id,actor.ownerId,selected.expiresAt,1)(row),record=await taskReader.read(c.id,actor,read.taskReadToken);if(!current())throw Error();return{readOnly:true,sourceKind:'task',expiresAt:Math.min(selected.expiresAt,record.expiresAt),taskTitle:selected.task.title,completed:selected.task.completed,record};}const parent=row.payload.assessments.find(a=>a.academicId===ref.assessmentId);if(!parent)throw Error();const read=schoolReader.begin(c.id,actor.ownerId,selected.expiresAt)(row);if(sourceManaging){const edit=schoolEdits.begin(c.id,actor,row,selected.expiresAt);return{sourceKind:'school-step',taskTitle:selected.task.title,completed:selected.task.completed,assessmentTitle:parent.title,expiresAt:Math.min(selected.expiresAt,edit.expiresAt),schoolReadToken:read.schoolReadToken,editor:verifyCommonProjectEdit({sourceKind:'school-course',expiresAt:edit.expiresAt,edit},{now:now()})};}const record=await schoolReader.read(c.id,actor,read.schoolReadToken);if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration))throw Error();return{readOnly:true,sourceKind:'school-step',expiresAt:Math.min(selected.expiresAt,record.expiresAt),taskTitle:selected.task.title,completed:selected.task.completed,assessmentTitle:parent.title,record};}const result=await (action==='structure-list'?hierarchy.list(c.id,actor,c.expiresAt,projects.selected(c.id,actor,values.projectToken),Object.fromEntries(Object.entries(values).filter(([k])=>k!=='projectToken'))):action==='structure-review'?hierarchy.prepare(c.id,actor,values.projectToken,values.linked):action==='tasks-list'?projectTaskLinks.list(c.id,actor,Math.min(c.expiresAt,projects.selectionExpiresAt(c.id,actor)),projects.selected(c.id,actor,values.projectToken),Object.fromEntries(Object.entries(values).filter(([k])=>k!=='projectToken')),projectTaskReader?.begin(c.id,actor.ownerId,Math.min(c.expiresAt,projects.selectionExpiresAt(c.id,actor)),50)):action==='tasks-review'?projectTaskLinks.prepare(c.id,actor,values.taskToken,values.linked):action==='note-options'?projects.noteOptions(c.id,actor,values):['note-review','note-read'].includes(action)?projects.selectedNote(c.id,actor,values,action==='note-read'):action==='mail-options'?projects.mailOptions(c.id,actor,values.projectToken,values.offset):action==='mail-review'?projects.reviewMail(c.id,actor,values.projectToken,values.choice):action==='profile'?projects.profile(c.id,actor,c.expiresAt,values):action==='pipeline'?projects.pipeline(c.id,actor,c.expiresAt,values):action==='list'?projects.list(c.id,actor,c.expiresAt,values):action==='read'?projects.read(c.id,actor,values.projectToken):action==='receipts'?projects.receipts(c.id,actor,values.projectToken,values.offset):action==='receipt-download'?projects.receiptDownload(c.id,actor,values.projectToken):projects.prepare(c.id,actor,values));await checkProjectSearchHandoff(actor,c,action);if(action==='list'&&allowRecentlyDeleted){if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration)||!projects.currentView(c.id,result.viewId))throw Error();const issue=recoveryServices[3].begin(c.id,actor.ownerId,result.expiresAt,50);return{...result,projects:result.projects.map(p=>({...p,...issue(projects.selected(c.id,actor,p.projectToken))}))};}return result;});if(!live(c)||c.sequence!==n||c.projectOpenGeneration!==projectGeneration||sourceManaging&&(c.schoolEditOpenGeneration!==sourceGeneration||c.taskEditOpenGeneration!==sourceTaskGeneration)||['list','pipeline','profile','tasks-list','structure-list'].includes(action)&&!service.currentView(c.id,result.viewId)||action==='read'&&!projects.hasAction(c.id,values.projectToken)||['review','note-review','mail-review','tasks-review','structure-review'].includes(action)&&!result.noChanges&&!service.current(c.id,result.reviewId))throw Error();send(res,200,result);
   }catch(error){if(!attempted&&error.code==='PROJECT_HIERARCHY_CYCLE'){send(res,409,{error:'A project cannot contain itself through its subprojects. Unlink the conflicting relationship before reviewing again.'});return true;}if(!attempted&&error.code==='PROJECT_HIERARCHY_SINGLE_PARENT'){send(res,409,{error:'A smaller project can belong to only one master project. Unlink its current master before linking another.'});return true;}send(res,attempted?503:409,{error:attempted?'Project save could not be confirmed and may have saved. Fetch latest before trying again.':'Project, task or review changed. Keep your draft and fetch projects again.'});}finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;
  }
  if(savedSearchAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to use saved searches.'});return true;}
   if(c.recordChanging||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating||c.saving){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence,lockGeneration=c.scopedLockGeneration;
   const current=()=>live(c)&&c.sequence===n&&!c.scopedLockPending&&c.scopedLockGeneration===lockGeneration;
   let attempted=false,marker=null;
   try{
    const action=path.split('/').at(-1),keys={'history-list':['savedSearchToken','offset'],'history-read':['historyReadToken'],'work-lists':['offset','expiresAt'],list:['removed','offset'],load:['savedSearchToken'],review:['action','name','saveSearchToken','savedSearchToken'],save:['reviewId','approved','offerUndo'],cancel:[]},values=await body(req,keys[action]);
    if(!current()||c.recordChanging)throw Error();
    if(action==='history-list'||action==='history-read'){
     const result=await sessions.readWithAccess(c.sessionId,actor=>action==='history-list'?savedSearches.listVersions(c.id,actor,values.savedSearchToken,values.offset??0):savedSearches.readVersion(c.id,actor,values.historyReadToken));
     if(!current()||result.expiresAt<=now())throw Error();
     send(res,200,result);return true;
    }
    if(action==='cancel'){savedSearches.clear(c.id);send(res,200,{cancelled:true});return true;}
    if(action==='save'){
     if(values.approved!==true||!Object.hasOwn(values,'reviewId')||Object.hasOwn(values,'offerUndo')&&typeof values.offerUndo!=='boolean')throw Error();
     c.recordChanging=marker={};let claim;
     const result=await sessions.writeWithAccess(c.sessionId,async actor=>{
      if(!current())return false;
      claim=savedSearches.claim(c.id,actor.ownerId,values.reviewId);
      if(values.offerUndo&&claim.review.action!=='remove')return false;
      return savedSearches.authorize(claim,actor);
     },async actor=>{
      if(!current())throw Error();
      attempted=true;return savedSearches.save(claim,actor,{offerUndo:values.offerUndo});
     });
     if(!current())throw Error();send(res,200,result);return true;
    }
    const result=await sessions.readWithAccess(c.sessionId,actor=>action==='work-lists'?workTaskLists.list(c.id,actor,c.expiresAt,values):action==='list'?savedSearches.list(c.id,actor,c.expiresAt,values):action==='load'?savedSearches.load(c.id,actor,values.savedSearchToken):savedSearches.prepare(c.id,actor,values));
    if(!current()||action==='list'&&!savedSearches.currentView(c.id,result.viewId)||action==='load'&&!savedSearches.hasAction(c.id,values.savedSearchToken)||action==='review'&&!result.noChanges&&!savedSearches.current(c.id,result.reviewId))throw Error();send(res,200,result);
   }catch{send(res,attempted?503:409,{error:attempted?'This shortcut change could not be confirmed and may have completed. Check saved searches before reviewing again.':'Saved search or review changed. Check saved searches and review again.'});}
   finally{if(marker&&c.recordChanging===marker)c.recordChanging=false;}return true;
  }
  if(noteErasureAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to review permanent deletion.'});return true;}
   if(c.recordChanging){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const sessionId=c.sessionId,sequence=c.sequence,marker={};
   const current=()=>live(c)&&c.sequence===sequence&&c.sessionId===sessionId;
   const approving=path.endsWith('-approve');
   let attempted=false;
   c.recordChanging=marker;
   try{
    const cancelling=path.endsWith('-cancel');
    const values=await body(req,cancelling?[]:approving?['reviewId','approved','code']:['selection'],512);
    if(!current())throw Error();
    if(cancelling){noteErasure.clear(sessionId);send(res,200,{cancelled:true});return true;}
    if(!approving){
     if(typeof values.selection!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(values.selection))throw Error();
     noteErasure.clear(sessionId);
     const recordId=await (recoveryServices[2]
       ? sessions.readWithAccess(sessionId,actor=>recoveryServices[2].selectDeletedNote(c.id,actor,values.selection))
       : noteErasure.resolveSelection?.({sessionId,selection:values.selection}));
     if(!recordId||!current())throw Error();
     const result=await noteErasure.prepare(sessionId,recordId);
     if(!current()){noteErasure.clear(sessionId);throw Error();}
     if(!result)throw Error();
     send(res,200,{reviewId:result.reviewId,expiresAt:result.expiresAt,sourceState:result.sourceState,retainedVersions:result.retainedVersions});
    }else{
     if(values.approved!==true||typeof values.reviewId!=='string'||!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(values.reviewId)||
        typeof values.code!=='string'||!/^\d{6}$/.test(values.code))throw Error();
     attempted=true;
     const erased=await noteErasure.approve(sessionId,{reviewId:values.reviewId,confirmed:true,proof:{code:values.code}});
     if(!current())throw Error();
     if(erased!==true){attempted=false;throw Error();}
     send(res,200,{erased:true});
    }
   }catch{
    send(res,attempted?503:409,{error:attempted?'Permanent deletion could not be confirmed. Check the record before trying again.':'Permanent deletion is unavailable. Check the selection and review again.'});
   }finally{
    if(c.recordChanging===marker)c.recordChanging=false;
   }
   return true;
  }
  if(recoveryAction){if(!c.sessionId){send(res,401,{error:'Sign in to review removed items.'});return true;}if(c.recordChanging||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating||c.saving){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;let attempted=false,changeMarker=null;try{
   if(path.endsWith('/cancel')){clearRecovery(c.id);send(res,200,{cancelled:true});return true;}
   const values=await body(req,path.endsWith('/deleted')?['offset']:path.endsWith('/review')?['recordToken']:['reviewId','approved','offerUndo']);if(!live(c)||c.sequence!==n||c.recordChanging)throw Error();
   if(path.endsWith('/deleted')){const result=await sessions.readWithAccess(c.sessionId,actor=>recoveryServices[2].list(c.id,actor,c.expiresAt,values.offset??0));if(!live(c)||c.sequence!==n||result.expiresAt<=now()||!result.records.every(row=>recoveryServices[2].hasAction(c.id,row.recordToken)))throw Error();send(res,200,result);return true;}
   if(path.endsWith('/review')){for(const item of recoveryServices)item.cancelReview(c.id);let service;const result=await sessions.readWithAccess(c.sessionId,actor=>{service=recoveryForAction(c.id,values.recordToken);if(!service)throw Error();return service.prepare(c.id,actor,values.recordToken);});if(!live(c)||c.sequence!==n||!service.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}
   if(values.approved!==true||Object.hasOwn(values,'offerUndo')&&typeof values.offerUndo!=='boolean')throw Error();c.recordChanging=changeMarker={};let service,claim,removed;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;service=recoveryForReview(c.id,values.reviewId);if(!service)return false;claim=service.claim(c.id,actor.ownerId,values.reviewId);return service.authorize(claim,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return service.save(claim,actor,values.offerUndo?row=>{removed=row;}:undefined);});if(!live(c)||c.sequence!==n)throw Error();clearRecovery(c.id);
   if(removed){
    const selection=removalUndo.add(c.id,removed.owner_id,c.expiresAt,removed);
    send(res,200,{...result,undo:{...selection,deletedAt:removed.deleted_at}});
   }else send(res,200,result);
  }catch{send(res,attempted?503:409,{error:attempted?'This change could not be confirmed and may have completed. Fetch latest before reviewing again.':'This item or review changed. Fetch latest and review again. Unlink tasks before removing a linked project; its tasks stay saved.'});}finally{if(changeMarker&&c.recordChanging===changeMarker)c.recordChanging=false;}return true;}
  if(c?.recordChanging&&path!=='/auth/workspace/logout'){send(res,409,{error:'A saved change is still being checked.'});return true;}
  if(eventHistoryAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to open private event history.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence;try{
    const listing=path.endsWith('/history-list'),values=await body(req,listing?['eventEditToken','offset']:['historyReadToken']);
    if(Object.keys(values).length!==(listing?(Object.hasOwn(values,'offset')?2:1):1)||!/^[A-Za-z0-9_-]{43}$/.test((listing?values.eventEditToken:values.historyReadToken)||'')||!live(c)||c.sequence!==n)throw Error();
    if(listing&&Object.hasOwn(values,'offset')&&(!Number.isInteger(values.offset)||values.offset<0||values.offset%50))throw Error();
    const reader=listing?eventActionService(c.id,values.eventEditToken):c.eventHistoryReader;if(!reader)throw Error();
    if(listing)c.eventHistoryReader=reader;
    const result=await sessions.readWithAccess(c.sessionId,actor=>{if(!live(c)||c.sequence!==n||c.eventHistoryReader!==reader)throw Error();return listing?reader.listVersions(c.id,actor,values.eventEditToken,{offset:values.offset??0}):reader.readVersion(c.id,actor,values.historyReadToken);});
    if(!live(c)||c.sequence!==n||c.eventHistoryReader!==reader)throw Error();send(res,200,result);
   }catch{send(res,409,{error:'Saved event history could not be verified. Fetch the current event before opening history again.'});}return true;
  }
  if(eventEditAction){if(!c.sessionId){send(res,401,{error:'Sign in to edit a private event.'});return true;}if(c.eventEditing){send(res,409,{error:'An event edit is still being checked.'});return true;}const n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/edit-cancel')){eventEdits.clear(c.id);searchEventEdits?.clear(c.id);send(res,200,{cancelled:true});return true;}const values=await body(req,path.endsWith('/edit-read')?['editToken']:path.endsWith('/edit-review')?['editToken','title','day','time','end_time',...(allowEventDetails?['location','description']:[]),...(allowAllDayEvents?['all_day']:[]),...(allowEventRanges?['end_day']:[]),...(allowCalendarWorkspace?['calendarCategory']:[])]:['reviewId','approved'],allowEventDetails&&path.endsWith('/edit-review')?65536:4096);if(!live(c)||c.sequence!==n||c.eventEditing||c.noteCreating)throw Error();if(path.endsWith('/edit-read')){let service;const result=await sessions.readWithAccess(c.sessionId,async actor=>{service=eventActionService(c.id,values.editToken);if(!service)throw Error();const record=await service.read(c.id,actor,values.editToken);if(service===searchEventEdits)await checkSearchSection(actor,'Calendar');return record;});if(!live(c)||c.sequence!==n||!service.hasAction(c.id,values.editToken))throw Error();send(res,200,result);return true;}if(path.endsWith('/edit-review')){const result=await sessions.readWithAccess(c.sessionId,async actor=>{const service=eventActionService(c.id,values.editToken);if(!service)throw Error();if(service===searchEventEdits)await checkSearchSection(actor,'Calendar');const result=await service.prepare(c.id,actor,values);if(service===searchEventEdits)await checkSearchSection(actor,'Calendar');return result;});if(!live(c)||c.sequence!==n||!result.noChanges&&!eventReviewService(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.eventEditing=true;claimed=true;let review,service;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;service=eventReviewService(c.id,values.reviewId);if(!service)return false;if(service===searchEventEdits)await checkSearchSection(actor,'Calendar');review=service.claim(c.id,actor.ownerId,values.reviewId);return service.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();if(service===searchEventEdits)await checkSearchSection(actor,'Calendar');attempted=true;return service.save(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Event edit could not be confirmed and may have completed. Keep the draft and fetch latest before trying again.':'Event or review changed. Keep the draft and fetch latest before reviewing again.'});}finally{if(claimed)c.eventEditing=false;}return true;}
  if(taskEditAction){if(!c.sessionId){send(res,401,{error:'Sign in to edit a private task.'});return true;}if(c.taskEditing){send(res,409,{error:'A task edit is still being checked.'});return true;}if(path.endsWith('/edit-read')||path.endsWith('/edit-cancel')){c.taskEditOpenGeneration=(c.taskEditOpenGeneration??0)+1;taskEdits.retireReview(c.id);searchTaskEdits?.retireReview(c.id);}const taskGeneration=c.taskEditOpenGeneration,n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/edit-cancel')){taskEdits.clear(c.id);searchTaskEdits?.clear(c.id);send(res,200,{cancelled:true});return true;}const values=await body(req,path.endsWith('/edit-read')?['editToken']:path.endsWith('/edit-review')?['editToken','title','day','section',...(allowTaskDescriptionEdit?['description']:[]),...(allowTaskChecklistEdit?['subtaskStates']:[]),...(allowTaskChecklistTitles?['subtaskTitles']:[]),...(allowTaskChecklistStructure?['subtaskSources']:[]),...(allowTaskPriority?['priority']:[]),...(allowHomeCleaning?['homeCleaning']:[]),...(allowHomeGroceries?['homeGrocery']:[]),...(allowHomeDeliveries?['homeDelivery']:[])]:['reviewId','approved'],allowTaskChecklistTitles&&path.endsWith('/edit-review')?131072:allowTaskDescriptionEdit&&path.endsWith('/edit-review')?65536:4096);if(!live(c)||c.sequence!==n||c.taskEditOpenGeneration!==taskGeneration||c.taskEditing||c.eventEditing||c.noteCreating)throw Error();if(path.endsWith('/edit-read')){let service;const result=await sessions.readWithAccess(c.sessionId,actor=>{service=editActionService(c.id,values.editToken);if(!service)throw Error();return service.read(c.id,actor,values.editToken);});if(!live(c)||c.sequence!==n||c.taskEditOpenGeneration!==taskGeneration||!service.hasAction(c.id,values.editToken))throw Error();send(res,200,result);return true;}if(path.endsWith('/edit-review')){const result=await sessions.readWithAccess(c.sessionId,actor=>{const service=editActionService(c.id,values.editToken);if(!service)throw Error();return service.prepare(c.id,actor,values);});if(!live(c)||c.sequence!==n||c.taskEditOpenGeneration!==taskGeneration||!result.noChanges&&!editReviewService(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.taskEditing=true;claimed=true;let review,service;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.taskEditOpenGeneration!==taskGeneration)return false;service=editReviewService(c.id,values.reviewId);if(!service)return false;review=service.claim(c.id,actor.ownerId,values.reviewId);return service.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n||c.taskEditOpenGeneration!==taskGeneration)throw Error();attempted=true;return service.save(review,actor);});if(!live(c)||c.sequence!==n||c.taskEditOpenGeneration!==taskGeneration)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Task edit could not be confirmed and may have completed. Keep the draft and fetch latest before trying again.':'Task or review changed. Keep the draft and fetch latest before reviewing again.'});}finally{if(claimed)c.taskEditing=false;}return true;}
  if(searchAction){const searchGeneration=(c.searchGeneration??0)+1;c.searchGeneration=searchGeneration;searchSchoolReader?.clear(c.id);if(path==='/auth/workspace/calendar')calendarDays?.clear(c.id);searchProjectReader?.clear(c.id);if(!c.sessionId){send(res,401,{error:'Sign in to search saved titles.'});return true;}if(c.recordChanging||c.taskSaving||c.taskEditing||c.eventEditing||c.noteSaving||c.noteCreating||c.taskCreating||c.eventCreating||c.saving){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;try{const selection=combinedWork?await body(req,['choices','expiresAt','offset']):null;const values=privateSearchFields(combinedWork?{query:'',type:'task',section:'Work',status:'all',offset:selection.offset??0}:await body(req,['query','type','section','status','offset',...(path==='/auth/workspace/calendar'?['eventKind','eventSource','eventCategory']:[]),...(allowTaskPriorityLists?['priority']:[]),...(allowSearchDates?['dateFrom','dateTo']:[]),...(allowUndatedTasks?['dateStatus']:[])]),{allowPriority:allowTaskPriorityLists,allowDateRange:allowSearchDates,allowUndated:allowUndatedTasks,allowEventKind:path==='/auth/workspace/calendar',allowProjects:Boolean(searchProjectReader)&&path!=='/auth/workspace/calendar',allowSchool:Boolean(searchSchoolReader)&&path!=='/auth/workspace/calendar'});if(path==='/auth/workspace/calendar'&&values.type!=='event')throw Error();if(!live(c)||c.sequence!==n||c.searchGeneration!==searchGeneration||c.recordChanging)throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||c.searchGeneration!==searchGeneration||c.recordChanging)throw Error();const workFilters=combinedWork?await workTaskLists.selected(c.id,actor,c.expiresAt,selection):null;const [rows,projectRows,schoolRows,colorRows]=await Promise.all([['project','home-maintenance','career-goal','job-application'].includes(values.type)||isSchoolSearchType(values.type)?[]:api.listPrivateBriefRecords(actor.accessToken,actor.ownerId),searchProjectReader&&path!=='/auth/workspace/calendar'&&['all','project','home-maintenance','career-goal','job-application'].includes(values.type)?api.listPrivateProjects(actor.accessToken,actor.ownerId,values.type==='home-maintenance'?{maintenanceSummary:true}:values.type==='career-goal'?{searchCareerKind:'goal'}:values.type==='job-application'?{searchCareerKind:'application'}:undefined):[],searchSchoolReader&&path!=='/auth/workspace/calendar'&&(values.type==='all'||isSchoolSearchType(values.type))&&['all','School'].includes(values.section)?api.listPrivateSchoolSummaries(actor.accessToken,actor.ownerId):[],allowCategoryColorPreferences&&(['task','event','note','project','all'].includes(values.type)||isSchoolSearchType(values.type))?api.listPrivateAppearance(actor.accessToken,actor.ownerId,{allowCategoryColorPreferences:true}).catch(()=>null):null]);if(!live(c)||c.sequence!==n||c.searchGeneration!==searchGeneration||c.recordChanging)throw Error();const noteAction=searchNoteReader?.begin(c.id,actor.ownerId,c.expiresAt,50),edit=searchTaskEdits?.begin(c.id,actor.ownerId,c.expiresAt,50),complete=searchTaskCompletion?.begin(c.id,actor.ownerId,c.expiresAt,50),taskAction=edit||complete?row=>({...edit?.(row),...complete?.(row)}):null;const recordHandle=recoveryServices[1]?.begin(c.id,actor.ownerId,c.expiresAt,50);const display=colorRows&&privateWorkspaceAppearance(colorRows,actor.ownerId).available?withRecordColors(null,colorRows[0]?.payload?.categoryColors):null;const recordAction=display?row=>({...recordHandle?.(row),...display(row)}):recordHandle;const unlocked=await searchUnlockedSections(actor);
const visible=list=>unlocked===null?list:list.filter(row=>unlocked.includes(row.section));
if(!live(c)||c.sequence!==n||c.searchGeneration!==searchGeneration||c.recordChanging)throw Error();
const search=privateWorkspaceSearch({rows:visible(rows),projectRows:visible(projectRows),schoolRows:visible(schoolRows),displayColorFor:display,workFilters,includeSchool:Boolean(searchSchoolReader)&&path!=='/auth/workspace/calendar',schoolAction:path!=='/auth/workspace/calendar'?searchSchoolReader?.begin(c.id,actor.ownerId,c.expiresAt,50):null,includeProjects:Boolean(searchProjectReader)&&path!=='/auth/workspace/calendar',projectAction:path!=='/auth/workspace/calendar'?searchProjectReader?.begin(c.id,actor.ownerId,c.expiresAt):null,ownerId:actor.ownerId,values,now:now(),eventOrderByTime:path==='/auth/workspace/calendar',includePriority:allowTaskPriorityLists,includeDates:allowSearchDates,allowUndated:allowUndatedTasks,recordAction,noteAction,taskAction,completedAction:searchTaskReopening?.begin(c.id,actor.ownerId,c.expiresAt,50),eventAction:searchEventEdits?.begin(c.id,actor.ownerId,c.expiresAt,50),taskReadAction:searchTaskReader?.begin(c.id,actor.ownerId,c.expiresAt,50)});const {offset,...reusable}=values;return{...search,...(combinedWork?{workListCount:workFilters.length}:savedSearches?savedSearches.offer(c.id,actor.ownerId,reusable,c.expiresAt):{})};}),status=await sessions.inspect(c.sessionId);if(!live(c)||c.sequence!==n||c.searchGeneration!==searchGeneration||c.recordChanging)throw Error();if(combinedWork&&selection.expiresAt<=now())throw Error();if(savedSearches&&!combinedWork&&!savedSearches.offerCurrent(c.id,result.saveSearchToken))throw Error();c.expiresAt=status.expiresAt;schedule(c);send(res,200,{...result,expiresAt:path==='/auth/workspace/calendar'?Math.min(status.expiresAt,Date.parse(result.checkedAt)+300000):status.expiresAt},{'Set-Cookie':cookie(c.id,Math.max(1,Math.floor((c.expiresAt-now())/1000)))});}catch{send(res,409,{error:'Saved title search could not be verified. Check your search and sign-in, then try again.'});}return true;}
  if(projectOverviewAction){if(!c.sessionId){send(res,401,{error:'Sign in to view current private projects.'});return true;}if(c.recordChanging||c.saving){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;clearProjectOverview(c);const view=c.projectOverviewSequence;try{await body(req,[]);const result=await sessions.readWithAccess(c.sessionId,async actor=>{let rows,display;try{[rows,display]=await Promise.all([api.listPrivateProjects(actor.accessToken,actor.ownerId,{homeSummary:allowWidgetLayouts}),visibleRecordColors(actor)]);}catch{rows=null;}if(!live(c)||c.sequence!==n||c.projectOverviewSequence!==view)throw Error();if(rows===null)return{available:false};try{return privateProjectOverview({rows,display,includeWidgets:allowWidgetLayouts,ownerId:actor.ownerId,projectAction:briefProjectReader.begin(c.id,actor.ownerId,c.expiresAt),now:now(),expiresAt:c.expiresAt});}catch{briefProjectReader.clear(c.id);return{available:false};}});if(!live(c)||c.sequence!==n||c.projectOverviewSequence!==view)throw Error();send(res,200,result);}catch{send(res,409,{error:'Current project overview could not be verified. Fetch latest before opening it.'});}return true;}
  if(schoolSearchReadAction){if(!c.sessionId){send(res,401,{error:'Sign in to open a saved School search result.'});return true;}if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;try{const values=await body(req,['schoolReadToken']);if(Object.keys(values).length!==1||!/^[A-Za-z0-9_-]{43}$/.test(values.schoolReadToken||'')||!live(c)||c.sequence!==n||c.recordChanging||!searchSchoolReader.isCurrentToken(c.id,values.schoolReadToken))throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{return searchSchoolReader.read(c.id,actor,values.schoolReadToken);});if(!live(c)||c.sequence!==n||c.recordChanging||!searchSchoolReader.isCurrentToken(c.id,values.schoolReadToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'This School record could not be verified. Search again before opening it.'});}return true;}
  if(projectTasksSummaryAction){if(!c.sessionId){send(res,401,{error:'Sign in to view linked project tasks.'});return true;}const n=c.sequence,view=c.projectTaskSummaryGeneration=(c.projectTaskSummaryGeneration??0)+1;try{const shared=path==='/auth/workspace/projects/references-tasks',key=shared?'referenceReadToken':'projectReadToken',values=await body(req,[key,'offset',...(allowProjectHierarchy?['includeSubprojects']:[])]),offset=values.offset===undefined?0:values.offset,includeSubprojects=values.includeSubprojects===undefined?false:values.includeSubprojects,reader=shared?commonProjects:[searchProjectReader,briefProjectReader,favoriteProjectReader].find(r=>r?.current(c.id,values[key]));if(!Number.isInteger(offset)||offset<0||offset>1950||offset%50||typeof includeSubprojects!=='boolean'||includeSubprojects&&!allowProjectHierarchy||!reader)throw Error();const current=()=>live(c)&&c.sequence===n&&c.projectTaskSummaryGeneration===view&&!c.recordChanging&&(shared?reader.isCurrentToken(c.id,values[key]):reader.current(c.id,values[key]));if(!current())throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{const selected=await reader.selectedRecord(c.id,actor,values[key]);if(!current())throw Error();if(shared&&selected.sourceKind!=='project'){if(includeSubprojects)throw Error();const reference={kind:selected.sourceKind,recordId:selected.record.id},[snapshot,display]=await Promise.all([readPrivateAcademicProjectTasks({api,actor,selectedSource:selected.record,reference,isCurrent:current}),inheritedRecordColors(actor)]);if(!current())throw Error();return academicTaskSummary(snapshot,{display,offset,expiresAt:selected.expiresAt,now:now()});}const [snapshot,display]=await Promise.all([readPrivateCommonProjectTasks({api,actor,selectedProject:selected.record,includeSubprojects,isCurrent:current}),inheritedRecordColors(actor)]);if(reader===searchProjectReader){
     const sections=await searchUnlockedSections(actor);
     if(sections!==null&&(!sections.includes(selected.record.section)||snapshot.tasks.some(task=>!sections.includes(task.section))))throw Error();
    }if(!current())throw Error();return projectTaskSummary(snapshot,{display,project:selected.record,includeSubprojects,hierarchyAvailable:allowProjectHierarchy,offset,expiresAt:selected.expiresAt,now:now()});});if(!current())throw Error();send(res,200,result);}catch(error){send(res,409,{error:error.code==='SCHOOL_IDENTITIES_REQUIRED'?'Prepare and approve academic identities in each original course before fetching academic task progress.':'Linked project tasks could not be verified. Fetch the project again before retrying.',...(error.code==='SCHOOL_IDENTITIES_REQUIRED'?{code:error.code}:{})});}return true;}
  if(projectHistoryAction||projectSourceManageAction){
   if(!c.sessionId){send(res,401,{error:projectSourceManageAction?'Sign in to edit the selected private project.':'Sign in to open private project history.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence;try{
    const listing=path.endsWith('/history-list'),managing=projectSourceManageAction||path.endsWith('/history-manage'),sourceAction=listing||managing,values=await body(req,sourceAction?['projectReadToken',...(listing?['offset']:[])]:['historyReadToken']);
    if(Object.keys(values).length!==(listing?(Object.hasOwn(values,'offset')?2:1):1)||!/^[A-Za-z0-9_-]{43}$/.test((sourceAction?values.projectReadToken:values.historyReadToken)||'')||!live(c)||c.sequence!==n)throw Error();
    if(listing&&Object.hasOwn(values,'offset')&&(!Number.isInteger(values.offset)||values.offset<0||values.offset%50))throw Error();
    const reader=sourceAction?[searchProjectReader,briefProjectReader,favoriteProjectReader].find(r=>r?.current(c.id,values.projectReadToken)):c.projectHistoryReader;if(!reader)throw Error();
    if(listing)c.projectHistoryReader=reader;
    const projectGeneration=managing?(c.projectOpenGeneration=(c.projectOpenGeneration??0)+1):null;if(managing)projects.clear(c.id);
    const result=await sessions.readWithAccess(c.sessionId,async actor=>{
     if(!live(c)||c.sequence!==n||c.recordChanging||managing&&c.projectOpenGeneration!==projectGeneration||!sourceAction&&c.projectHistoryReader!==reader)throw Error();
     if(managing){const source=await reader.selectedRecord(c.id,actor,values.projectReadToken);if(reader===searchProjectReader&&c.scopedLockPending)throw Error();if(!live(c)||c.sequence!==n||c.recordChanging||c.projectOpenGeneration!==projectGeneration||!reader.current(c.id,values.projectReadToken))throw Error();projectTaskLinks?.clear(c.id);hierarchy?.clear(c.id);c.searchProjectSection=reader===searchProjectReader?source.record.section:null;return projects.openRecord(c.id,actor,source.record,Math.min(source.expiresAt,c.expiresAt));}
     return listing?reader.listVersions(c.id,actor,values.projectReadToken,{offset:values.offset??0}):reader.readVersion(c.id,actor,values.historyReadToken);
    });
    if(!live(c)||c.sequence!==n||c.recordChanging||managing&&(c.projectOpenGeneration!==projectGeneration||!reader.current(c.id,values.projectReadToken)||!projects.hasAction(c.id,result.projectToken))||!sourceAction&&c.projectHistoryReader!==reader)throw Error();send(res,200,result);
   }catch{send(res,409,{error:projectSourceManageAction?'Current project editor could not be verified. Fetch the current project before trying again.':'Saved project history or its current editor could not be verified. Fetch the current project before trying again.'});}return true;
  }
  if(projectReadAction){if(!c.sessionId){send(res,401,{error:'Sign in to open a saved project.'});return true;}const n=c.sequence;try{const values=await body(req,['projectReadToken']),reader=[searchProjectReader,briefProjectReader,favoriteProjectReader].find(r=>r?.current(c.id,values.projectReadToken));if(!live(c)||c.sequence!==n||c.recordChanging||!reader)throw Error();const result=await sessions.readWithAccess(c.sessionId,actor=>reader.read(c.id,actor,values.projectReadToken));if(!live(c)||c.sequence!==n||!reader.current(c.id,values.projectReadToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'This project could not be verified. Search again before opening it.'});}return true;}
  if(noteCreateAction){if(!c.sessionId){send(res,401,{error:'Sign in to add a private note.'});return true;}if(c.noteCreating){send(res,409,{error:'Note creation is still being checked.'});return true;}const n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/create-cancel')){noteCreation.clear(c.id);send(res,200,{cancelled:true});return true;}const values=await body(req,path.endsWith('/create-review')?['title','body',...(allowNoteCopy?['preserveWhitespace']:[])]:['reviewId','approved'],path.endsWith('/create-review')?(allowLongNotes?65536:8192):4096);if(!live(c)||c.sequence!==n||c.noteCreating)throw Error();if(path.endsWith('/create-review')){const result=await sessions.readWithAccess(c.sessionId,actor=>noteCreation.prepare(c.id,actor,values,c.expiresAt));if(!live(c)||c.sequence!==n||!noteCreation.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.noteCreating=true;claimed=true;let review;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;review=noteCreation.claim(c.id,actor.ownerId,values.reviewId);return noteCreation.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return noteCreation.save(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Note creation could not be confirmed and may have completed. Keep the draft and fetch latest before trying again.':'Note review ended or its fields are invalid. Keep the draft and review again after checking the latest records.'});}finally{if(claimed)c.noteCreating=false;}return true;}
  if(eventCreateAction){if(!c.sessionId){send(res,401,{error:'Sign in to add a private event.'});return true;}if(c.eventCreating){send(res,409,{error:'Event creation is still being checked.'});return true;}const n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/create-cancel')){eventCreation.clear(c.id);send(res,200,{cancelled:true});return true;}const values=await body(req,path.endsWith('/create-review')?['title','day','time','end_time',...(allowEventDetails?['location','description']:[]),...(allowAllDayEvents?['all_day']:[]),...(allowEventRanges?['end_day']:[]),...(allowCalendarWorkspace?['calendarCategory']:[])]:['reviewId','approved'],allowEventDetails&&path.endsWith('/create-review')?65536:4096);if(!live(c)||c.sequence!==n||c.eventCreating)throw Error();if(path.endsWith('/create-review')){const result=await sessions.readWithAccess(c.sessionId,actor=>eventCreation.prepare(c.id,actor,values,c.expiresAt));if(!live(c)||c.sequence!==n||!eventCreation.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.eventCreating=true;claimed=true;let review;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;review=eventCreation.claim(c.id,actor.ownerId,values.reviewId);return eventCreation.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return eventCreation.save(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Event creation could not be confirmed and may have completed. Keep the draft and fetch latest before trying again.':'Event review ended or its fields are invalid. Keep the draft and review again after checking the latest records.'});}finally{if(claimed)c.eventCreating=false;}return true;}
  if(taskCreateAction){if(!c.sessionId){send(res,401,{error:'Sign in to add a private task.'});return true;}if(c.taskCreating){send(res,409,{error:'Task creation is still being checked.'});return true;}const n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/create-cancel')){taskCreation.clear(c.id);send(res,200,{cancelled:true});return true;}const values=await body(req,path.endsWith('/create-review')?['title','day','section',...(allowTaskDescriptions?['description']:[]),...(allowTaskSubtasks?['subtasks']:[]),...(allowTaskPriority?['priority']:[]),...(allowHomeCleaning?['homeCleaning']:[]),...(allowHomeGroceries?['homeGrocery']:[]),...(allowHomeDeliveries?['homeDelivery']:[]),...(allowRecurringChores?['schedule']:[])]:['reviewId','approved'],allowLongTaskDescriptions&&path.endsWith('/create-review')?131072:allowTaskSubtasks&&path.endsWith('/create-review')?32768:allowTaskDescriptions&&path.endsWith('/create-review')?8192:4096);if(!live(c)||c.sequence!==n||c.taskCreating)throw Error();if(path.endsWith('/create-review')){const result=await sessions.readWithAccess(c.sessionId,actor=>taskCreation.prepare(c.id,actor,values,c.expiresAt));if(!live(c)||c.sequence!==n||!taskCreation.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.taskCreating=true;claimed=true;let review;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;review=taskCreation.claim(c.id,actor.ownerId,values.reviewId);return taskCreation.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return taskCreation.save(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Task creation could not be confirmed and may have completed. Keep the draft and fetch latest before trying again.':'Task review ended or its fields are invalid. Keep the draft and review again after checking the latest records.'});}finally{if(claimed)c.taskCreating=false;}return true;}
  if(projectTemplateAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to access private project templates.'});return true;}
   const mode=path.split('-').at(-1),sequence=c.sequence;
   const current=()=>live(c)&&c.sequence===sequence;
   let marker=null,attempted=false;
   try{
    const values=await body(req,{list:[],read:['selectionToken'],review:['fields'],save:['reviewId','approved']}[mode],mode==='review'?65536:4096);
    if(!current()||c.recordChanging)throw Error();
    let result;
    if(mode==='save'){
     if(values.approved!==true)throw Error();
     c.recordChanging=marker={};
     let review;
     result=await sessions.writeWithAccess(c.sessionId,actor=>{
      if(!current())return false;
      review=projectTemplates.claim(c.id,actor,values.reviewId);
      return true;
     },actor=>{
      if(!current())throw Error();
      attempted=true;
      return projectTemplates.save(review,actor);
     });
    }else result=await sessions.readWithAccess(c.sessionId,actor=>{
     if(!current())throw Error();
     if(mode==='list')return projectTemplates.list(c.id,actor,c.expiresAt);
     if(mode==='read')return projectTemplates.read(c.id,actor,values.selectionToken);
     return projectTemplates.prepare(c.id,actor,values.fields);
    });
    if(!current())throw Error();
    send(res,200,result);
   }catch{send(res,attempted?503:409,{error:attempted?'Template save is unconfirmed. Reopen Project templates before retrying.':'Project template or review unavailable.'});}
   finally{if(marker&&c.recordChanging===marker)c.recordChanging=null;}
   return true;
  }
  if(listTemplateAction){if(!c.sessionId){send(res,401,{error:'Sign in to access private list templates.'});return true;}if(c.listTemplateSaving||c.taskCreating||c.taskSaving||c.recordChanging){send(res,409,{error:'A saved change is still being checked.'});return true;}const n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/templates-cancel')){listTemplates.clear(c.id);send(res,200,{cancelled:true});return true;}const mode=path.endsWith('/templates-list')?'list':path.endsWith('/templates-read')?'read':path.endsWith('/templates-instantiate')?'instantiate':path.endsWith('/templates-review')?'review':'save',values=await body(req,mode==='list'?[]:mode==='read'||mode==='instantiate'?['selectionToken']:mode==='review'?['action','selectionToken','fields','section']:['reviewId','approved'],mode==='review'?8192:4096);if(!live(c)||c.sequence!==n)throw Error();if(mode==='list'||mode==='read'||mode==='instantiate'||mode==='review'){const result=await sessions.readWithAccess(c.sessionId,actor=>mode==='list'?listTemplates.list(c.id,actor,c.expiresAt):mode==='read'?listTemplates.read(c.id,actor,values.selectionToken):mode==='instantiate'?listTemplates.instantiate(c.id,actor,values.selectionToken):listTemplates.prepare(c.id,actor,values));if(!live(c)||c.sequence!==n||mode==='review'&&!result.noChanges&&!listTemplates.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.listTemplateSaving=true;claimed=true;let review;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;review=listTemplates.claim(c.id,actor.ownerId,values.reviewId,true);return listTemplates.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return listTemplates.save(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'List-template save could not be confirmed and may have completed. Check latest before trying again.':'List-template source or review changed. Fetch latest and review the exact fields again.'});}finally{if(claimed)c.listTemplateSaving=false;}return true;}
  if(noteEditAction){if(!c.sessionId){send(res,401,{error:'Sign in to review note changes.'});return true;}if(c.noteSaving){send(res,409,{error:'A note save is still being checked.'});return true;}const n=c.sequence;let claimed=false,attempted=false;try{if(path.endsWith('/cancel')){noteEdits.clear(c.id);send(res,200,{cancelled:true});return true;}const values=await body(req,path.endsWith('/review')?['noteToken','title','body']:['reviewId','approved'],allowLongNotes&&path.endsWith('/review')?65536:8192);if(!live(c)||c.sequence!==n||c.noteSaving)throw Error();if(path.endsWith('/review')){const result=await sessions.readWithAccess(c.sessionId,actor=>noteEdits.prepare(c.id,actor,values));if(!live(c)||c.sequence!==n||!result.noChanges&&!noteEdits.current(c.id,result.reviewId))throw Error();send(res,200,result);return true;}if(values.approved!==true)throw Error();c.noteSaving=true;claimed=true;let review;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;review=noteEdits.claim(c.id,actor.ownerId,values.reviewId);return noteEdits.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return noteEdits.save(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);}catch{send(res,attempted?503:409,{error:attempted?'Note save could not be confirmed and may have completed. Keep your draft and fetch latest before trying again.':'This note or review changed. Keep your draft and fetch latest before reviewing again.'});}finally{if(claimed)c.noteSaving=false;}return true;}
  if(taskHistoryAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to open private task history.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence;try{
    const listing=path.endsWith('/history-list'),managing=path.endsWith('/history-manage'),sourceAction=listing||managing,values=await body(req,sourceAction?['taskReadToken',...(listing?['offset']:[])]:['historyReadToken']);
    if(Object.keys(values).length!==(listing?(Object.hasOwn(values,'offset')?2:1):1)||!/^[A-Za-z0-9_-]{43}$/.test((sourceAction?values.taskReadToken:values.historyReadToken)||'')||!live(c)||c.sequence!==n)throw Error();
    if(listing&&Object.hasOwn(values,'offset')&&(!Number.isInteger(values.offset)||values.offset<0||values.offset%50))throw Error();
    const reader=sourceAction?taskReaderFor(c.id,values.taskReadToken):c.taskHistoryReader;if(!reader)throw Error();
    if(listing)c.taskHistoryReader=reader;
    if(managing&&(!taskEdits||!allowTaskDescriptionEdit))throw Error();
    const editorService=reader===searchTaskReader?searchTaskEdits:taskEdits;
    const taskGeneration=managing?(c.taskEditOpenGeneration=(c.taskEditOpenGeneration??0)+1):null;if(managing){taskEdits.clear(c.id);searchTaskEdits?.clear(c.id);}
    const result=await sessions.readWithAccess(c.sessionId,async actor=>{
     if(!live(c)||c.sequence!==n||c.recordChanging||managing&&c.taskEditOpenGeneration!==taskGeneration||!sourceAction&&c.taskHistoryReader!==reader)throw Error();
     if(managing){const source=await reader.selectedRecord(c.id,actor,values.taskReadToken);if(!live(c)||c.sequence!==n||c.recordChanging||c.taskEditOpenGeneration!==taskGeneration||!reader.current(c.id,values.taskReadToken)||source.record.payload.done!==false)throw Error();const action=editorService.begin(c.id,actor.ownerId,Math.min(source.expiresAt,c.expiresAt))(source.record);if(!action.editToken)throw Error();const editor=await editorService.read(c.id,actor,action.editToken);return{editToken:action.editToken,editor,expiresAt:editor.expiresAt,taskTitle:source.record.payload.title,completed:false,sourceKind:'task'};}
     return listing?reader.listVersions(c.id,actor,values.taskReadToken,{offset:values.offset??0}):reader.readVersion(c.id,actor,values.historyReadToken);
    });
    if(!live(c)||c.sequence!==n||c.recordChanging||managing&&(c.taskEditOpenGeneration!==taskGeneration||!reader.current(c.id,values.taskReadToken)||!editorService.hasAction(c.id,result.editToken))||!sourceAction&&c.taskHistoryReader!==reader)throw Error();send(res,200,result);
   }catch{send(res,409,{error:'Saved task history or its current editor could not be verified. Fetch the current task before trying again.'});}return true;
  }
  if(taskReadAction){if(!c.sessionId){send(res,401,{error:'Sign in to open a task.'});return true;}const n=c.sequence;try{const values=await body(req,['taskReadToken']),reader=taskReaderFor(c.id,values.taskReadToken);if(!live(c)||c.sequence!==n||!reader)throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{return reader.read(c.id,actor,values.taskReadToken,inheritedRecordColors);});if(!live(c)||c.sequence!==n||!reader.current(c.id,values.taskReadToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'This task could not be verified. Fetch latest before opening it again.'});}return true;}
  if(noteHistoryAction){
   if(!c.sessionId){send(res,401,{error:'Sign in to open private note history.'});return true;}
   if(c.recordChanging||c.saving||c.taskSaving||c.noteSaving||c.taskCreating||c.eventCreating||c.taskEditing||c.eventEditing||c.noteCreating){send(res,409,{error:'A saved change is still being checked.'});return true;}
   const n=c.sequence;try{
    const listing=path.endsWith('/history-list'),values=await body(req,listing?['noteToken','offset']:['historyReadToken']);
    if(Object.keys(values).length!==(listing?(Object.hasOwn(values,'offset')?2:1):1)||!/^[A-Za-z0-9_-]{43}$/.test((listing?values.noteToken:values.historyReadToken)||'')||!live(c)||c.sequence!==n)throw Error();
    if(listing&&Object.hasOwn(values,'offset')&&(!Number.isInteger(values.offset)||values.offset<0||values.offset%50))throw Error();
    const reader=listing?selectedReader(c.id,values.noteToken):c.noteHistoryReader;if(!reader)throw Error();
    if(listing)c.noteHistoryReader=reader;
    const result=await sessions.readWithAccess(c.sessionId,actor=>{if(!live(c)||c.sequence!==n||c.noteHistoryReader!==reader)throw Error();return listing?reader.listVersions(c.id,actor,values.noteToken,{offset:values.offset??0}):reader.readVersion(c.id,actor,values.historyReadToken);});
    if(!live(c)||c.sequence!==n||c.noteHistoryReader!==reader)throw Error();send(res,200,result);
   }catch{send(res,409,{error:'Saved note history could not be verified. Fetch the current note before opening history again.'});}return true;
  }
  if(noteAction){if(!c.sessionId){send(res,401,{error:'Sign in to open a private note.'});return true;}const n=c.sequence;try{const values=await body(req,['noteToken']);if(!live(c)||c.sequence!==n)throw Error();const result=await sessions.readWithAccess(c.sessionId,async actor=>{return noteAccess.read(c.id,actor,values.noteToken,inheritedRecordColors);});if(!live(c)||c.sequence!==n||!noteAccess.current(c.id,values.noteToken))throw Error();send(res,200,result);}catch{send(res,409,{error:'This note could not be verified. Fetch latest before opening it again.'});}return true;}
  if(taskAction){if(path.endsWith('/cancel')){taskCompletion.clear(c.id);taskReopening?.clear(c.id);searchTaskCompletion?.clear(c.id);searchTaskReopening?.clear(c.id);send(res,200,{cancelled:true});return true;}if(!c.sessionId){send(res,401,{error:'Sign in to review task completion.'});return true;}if(c.taskSaving){send(res,409,{error:'Task completion is already in progress.'});return true;}const n=c.sequence;let claimed=false,attempted=false,stoppingRepeat=false;
   try{const values=await body(req,path.endsWith('/review')?['completionToken',...(allowRecurringChores?['schedule','stopRepeating']:[])]:['reviewId','approved']);if(!live(c)||c.sequence!==n||c.taskSaving)throw Error();if(path.endsWith('/review')){const review=await sessions.readWithAccess(c.sessionId,actor=>{const service=completionActionService(c.id,values.completionToken);if(!service)throw Error();return service.prepare(c.id,actor,values.completionToken,values.schedule,{stopRepeating:values.stopRepeating===undefined?false:values.stopRepeating});});if(!live(c)||c.sequence!==n||!completionReviewService(c.id,review.reviewId))throw Error();send(res,200,review);return true;}
    if(values.approved!==true)throw Error();c.taskSaving=true;claimed=true;let review,service;const result=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n)return false;service=completionReviewService(c.id,values.reviewId);if(!service)return false;review=service.claim(c.id,actor.ownerId,values.reviewId);stoppingRepeat=review.stoppingRepeat===true;return service.authorize(review,actor);},async actor=>{if(!live(c)||c.sequence!==n)throw Error();attempted=true;return service.complete(review,actor);});if(!live(c)||c.sequence!==n)throw Error();send(res,200,result);
   }catch{send(res,attempted?503:409,{error:attempted?(stoppingRepeat?'Stopping repeat could not be confirmed and may have saved. Fetch latest before trying again.':'Task completion could not be confirmed and may have completed. Fetch latest before trying again.'):'This task or review changed. Fetch latest and review again.'});}finally{if(claimed)c.taskSaving=false;}return true;
  }
  if(itemColorOpen){
   if(!c.sessionId){send(res,401,{error:'Sign in to select a record color.'});return true;}
   const n=c.sequence;
   try{
    const {itemColorToken}=await body(req,['itemColorToken']),reader=colorReaderFor(c.id,itemColorToken);
    if(!reader||c.saving)throw Error();
    const result=await sessions.readWithAccess(c.sessionId,async actor=>{
     const selected=await reader.selectedRecord(c.id,actor,itemColorToken);
     const profile=preferencesReview.read(await api.listBriefPreferences(actor.accessToken,actor.ownerId),actor.ownerId);
     if(profile.duplicateCount)throw Error();
     return {...recordColorSelection(selected.record,profile.preferences.categoryColors),baseTag:profile.baseTag,expiresAt:Math.min(selected.expiresAt,c.expiresAt)};
    });
    if(!live(c)||n!==c.sequence||!reader.current(c.id,itemColorToken))throw Error();
    send(res,200,result);
   }catch{send(res,409,{error:'Fetch the current item and color settings.'});}
   return true;
  }
  if(settingsAction){
   if(!c.sessionId){send(res,401,{error:'Sign in before reviewing changes.'});return true;}if(c.recordChanging||c.saving){send(res,409,{error:'A settings save is already being checked.'});return true;}const n=c.sequence;if(path.endsWith('/cancel')){clearReview(c);c.reviewEpoch=(c.reviewEpoch||0)+1;send(res,200,{cancelled:true});return true;}
   if(path.endsWith('/review')){clearReview(c);const epoch=c.reviewEpoch=(c.reviewEpoch||0)+1;try{const values=await body(req,['baseTag','changes',...(allowCategoryColorPreferences?['itemColorToken']:[])]);if(!live(c)||c.sequence!==n||c.reviewEpoch!==epoch||c.saving)throw Error();const prepared=await sessions.readWithAccess(c.sessionId,async actor=>{const rows=await api.listBriefPreferences(actor.accessToken,actor.ownerId);
     if(Object.hasOwn(values,'itemColorToken')){
      const reader=colorReaderFor(c.id,values.itemColorToken);
      if(!reader||!values.changes||Object.keys(values.changes).join(',')!=='itemColor')throw Error();
      const selected=await reader.selectedRecord(c.id,actor,values.itemColorToken);
      const prepared=prepareRecordColor(preferencesReview,rows,actor.ownerId,selected.record,values.baseTag,values.changes.itemColor);
      prepared.itemColor={token:values.itemColorToken,id:selected.record.id,choice:values.changes.itemColor,expiresAt:selected.expiresAt};return prepared;
     }
     if(allowCategoryColorPreferences&&Object.hasOwn(values.changes??{},'categoryColors')){
      const colors=values.changes.categoryColors,current=preferencesReview.read(rows,actor.ownerId);
      if(!colors||!colors.items||typeof colors.items!=='object'||Array.isArray(colors.items)||Object.keys(colors.items).length||values.changes.hideAmounts!==current.preferences.hideAmounts)throw Error();
      values.changes.categoryColors={...colors,items:current.preferences.categoryColors.items};
     }
     if(appearanceOnly){if(!values.changes||!['density','palette'].every(k=>Object.hasOwn(values.changes,k))||Object.keys(values.changes).some(k=>!['density','palette',...(allowAccessibleAppearance?ACCESSIBLE_FIELDS:[])].includes(k)))throw Error();values.changes={...values.changes,hideAmounts:preferencesReview.read(rows,actor.ownerId).preferences.hideAmounts};}const prepared=preferencesReview.prepare(rows,actor.ownerId,values);if(appearanceOnly&&prepared.record)prepared.payload={...prepared.record.payload,...Object.fromEntries(Object.entries(values.changes).filter(([k])=>k!=='hideAmounts'))};return prepared;});if(!live(c)||c.sequence!==n||c.reviewEpoch!==epoch||c.saving)throw Error();if(!prepared.changes.length&&(prepared.record||prepared.itemColor)){send(res,200,{noChanges:true,changes:[]});return true;}const review={id:random(),prepared,expiresAt:Math.min(c.expiresAt,now()+300000,prepared.itemColor?.expiresAt??Infinity),timer:null};c.review=review;review.timer=setTimeout(()=>{if(c.review===review)clearReview(c);},Math.max(1,review.expiresAt-now()));review.timer.unref?.();send(res,200,{reviewId:review.id,expiresAt:review.expiresAt,changes:prepared.changes.map(change=>change.field==='categoryColors'?{...change,before:sectionColorSettings(change.before),after:sectionColorSettings(change.after)}:change),createsPreferences:!prepared.record});}catch{send(res,409,{error:'Changes could not be reviewed. Keep your draft and load the latest settings.'});}return true;}
   let attempted=false,claimed=false;try{const values=await body(req,['reviewId','approved']);const review=c.review;if(!live(c)||c.sequence!==n||c.saving||values.approved!==true||!review||review.id!==values.reviewId||review.expiresAt<=now())throw Error();clearReview(c);c.saving=true;claimed=true;
    const saved=await sessions.writeWithAccess(c.sessionId,async actor=>{if(!live(c)||c.sequence!==n||review.expiresAt<=now()||actor.ownerId!==review.prepared.ownerId)return false;const target=review.prepared.itemColor,reader=target?colorReaderFor(c.id,target.token):null;
     if(target&&(!reader||(await reader.selectedRecord(c.id,actor,target.token)).record.id!==target.id))return false;
     const current=preferencesReview.read(await api.listBriefPreferences(actor.accessToken,actor.ownerId),actor.ownerId);
     return live(c)&&c.sequence===n&&review.expiresAt>now()&&current.baseTag===review.prepared.baseTag&&(!target||reader.current(c.id,target.token));},async actor=>{if(!live(c)||c.sequence!==n||review.expiresAt<=now())throw Error();const p=review.prepared;attempted=true;const rows=p.record?await api.updateBriefPreferences(actor.accessToken,p.record,actor.ownerId,p.payload):await api.addBriefPreferences(actor.accessToken,{owner_id:actor.ownerId,household_id:null,visibility:'private',section:'Personal Life',item_type:'brief_preferences',origin:'M1F_QA_SETTINGS',payload:p.payload});const acknowledged=preferencesReview.confirmed(rows,actor.ownerId,p),latest=preferencesReview.read(await api.listBriefPreferences(actor.accessToken,actor.ownerId),actor.ownerId);if(!latest.record||latest.record.id!==acknowledged.record.id||latest.record.version<acknowledged.record.version||stableStringify(latest.record.payload)!==stableStringify(p.payload))throw Error();return {...preferenceView(latest),...(p.itemColor?{itemColor:latest.preferences.categoryColors.items[p.itemColor.id]??'section'}:{})};});if(!live(c)||c.sequence!==n)throw Error();send(res,200,{...saved,saved:true});
   }catch{send(res,attempted?503:409,{error:attempted?'Save could not be confirmed and may have completed. Keep your draft and load the latest before trying again.':'This review ended or settings changed. Keep your draft and load the latest before reviewing again.'});}finally{if(claimed)c.saving=false;}return true;
  }
  if(path==='/auth/workspace/logout'){retire(c);try{const result=c.sessionId?await sessions.signOut(c.sessionId):{signedOut:true,remoteRevoked:true};send(res,200,result,{'Set-Cookie':cookie('',0)});}catch{send(res,200,{signedOut:true,remoteRevoked:false},{'Set-Cookie':cookie('',0)});}return true;}
  if(c.sessionId){send(res,409,{error:'Sign out before changing accounts.'});return true;}
  const recentAttempts=(loginAttemptScope==='global'?attempts:c.attempts||[]).filter(time=>time>now()-60000);if(recentAttempts.length>=5){send(res,429,{error:'Too many attempts. Wait a minute and try again.'});return true;}recentAttempts.push(now());if(loginAttemptScope==='global')attempts=recentAttempts;else c.attempts=recentAttempts;const n=++c.sequence;let signed;
  try{const values=await body(req);if(!live(c)||n!==c.sequence){send(res,409,{error:'Sign-in cancelled.'});return true;}signed=await sessions.signIn(values.email,values.password);if(!live(c)||n!==c.sequence||res.destroyed){await sessions.signOut(signed.sessionId);send(res,409,{error:'Sign-in cancelled.'});return true;}c.sessionId=signed.sessionId;c.expiresAt=signed.expiresAt;schedule(c);send(res,200,{signedIn:true,...snapshotCapability,csrf:c.csrf,user:signed.user,expiresAt:signed.expiresAt,absoluteExpiresAt:signed.absoluteExpiresAt},{'Set-Cookie':cookie(c.id,Math.max(1,Math.floor((c.expiresAt-now())/1000)))});}
  catch{if(signed)await sessions.signOut(signed.sessionId);send(res,401,{error:'Sign-in could not be completed. Check your details or try again later.'});}return true;
 };
 async function dispose(){scopedReader?.dispose();projectTemplates?.dispose();favoriteDocuments?.dispose();favoriteDocumentReader?.dispose();favoritePrograms?.dispose();favoriteCourses?.dispose();favoriteSchoolReader?.dispose();favoriteEvents?.dispose();favoriteEventReader?.dispose();favoriteProjects?.dispose();favoriteProjectReader?.dispose();favoriteTasks?.dispose();favoriteTaskReader?.dispose();favoriteNotes?.dispose();favoriteNoteReader?.dispose();documentSchoolReader?.dispose();documents?.dispose();brokerageSource?.dispose();holdings?.dispose();categories?.dispose();bills?.dispose();briefBillSources?.dispose();income?.dispose();manualBudgets?.dispose();manualFinance?.dispose();widgetLayouts?.dispose();widgetSourcePicker?.dispose();commonTaskPicker?.dispose();schoolRecords?.dispose();searchSchoolReader?.dispose();schoolEdits?.dispose();commonProjects?.dispose();schoolReader?.dispose();calendarDays?.dispose();calendarPresentations?.dispose();favorites?.dispose();onboarding?.dispose();quickAddLayouts?.dispose();briefLayouts?.dispose();briefProjectReader?.dispose();searchProjectReader?.dispose();projectTaskReader?.dispose();hierarchy?.dispose();projectTaskLinks?.dispose();projects?.dispose();disposed=true;macOpenPreview?.dispose();await macCalendarOpenPreviewIO?.dispose?.();calendarSelection?.dispose();for(const c of contexts.values())retire(c);const result=await sessions.dispose?.();preferencesReview.dispose();savedSearches?.dispose();for(const service of recoveryServices)service.dispose();taskCompletion?.dispose();taskReopening?.dispose();noteReader?.dispose();taskReader?.dispose();searchTaskReader?.dispose();searchNoteReader?.dispose();noteEdits?.dispose();taskCreation?.dispose();eventCreation?.dispose();taskEdits?.dispose();eventEdits?.dispose();searchEventEdits?.dispose();searchTaskEdits?.dispose();searchTaskCompletion?.dispose();searchTaskReopening?.dispose();noteCreation?.dispose();return result;}
 return{handle,dispose};
}
