export const TASK_SEARCH_CATEGORIES=Object.freeze({
 'routine':'Routines',
 'home-grocery':'Groceries',
 'home-cleaning':'Cleaning tasks',
 'home-delivery':'Deliveries',
});

export function isTaskSearchCategory(type){
 return typeof type==='string'&&Object.hasOwn(TASK_SEARCH_CATEGORIES,type);
}

export function isTaskSearchType(type){
 return type==='task'||isTaskSearchCategory(type);
}
