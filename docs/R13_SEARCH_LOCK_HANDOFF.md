# R13 search lock coverage

This checkpoint follows a4ce898. Its 539 focused saved-search and shortcut-history passes remain prior evidence.

## Local verification

230 focused Node tests passed with fictional fixtures. The new HTTP cases cover independent document route refusal with all named sections unlocked, pending search-origin task edit and completion refusal after relock, and refusal to reopen or save an already-opened search-origin note after relock. Both mutation fixtures retain the original record.

Independent document search, extraction, download and filing suggestions fail closed when section lock enforcement is active. Document metadata has no authoritative lock section, and the existing saved document-search policy already excludes unclassified documents. Existing owner-private document search and filing tests pass with section lock enforcement disabled. The browser clears the document view on explicit relock.

Search-origin record readers recheck the section for original task, note, School and project selections. This reaches history source resolution and reused selection readers. Search-origin task and note edit approvals, task completion and reopening, and removal review and save use current section checks. Search-origin project task summaries reject a linked task or project in a locked section before returning titles or counts.

## Remaining verification

Audit tokens created when search hands off to the general project editor, including linked file and structure actions. Verify browser relock behavior for open views and drafts across tabs and verify remaining suggestion entry points against the confirmed release revision. Positive document search in lock-aware mode needs an approved authoritative document lock scope. Hosted acceptance and release revision confirmation are pending.

No hosted environment or production data was used.
