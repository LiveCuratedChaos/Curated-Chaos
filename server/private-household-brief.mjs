import {validDay} from '../src/dev-brief-model.mjs';

const briefSections=['Home','Personal Life','Work','School','Calendar'];
const scopedSections=[...briefSections,'Documents'];

export function createPrivateHouseholdBrief({api,unlockedSections}){
 if(typeof api?.listHouseholdBriefChoices!=='function'||typeof api?.readHouseholdBriefDay!=='function'||
    typeof unlockedSections!=='function')throw Error('Verified Household Brief readers and lock scope required.');
 async function visibleSections(actor){
  const sections=await unlockedSections(actor);
  if(!Array.isArray(sections)||new Set(sections).size!==sections.length||
     [...sections].some(section=>!scopedSections.includes(section)))throw Error('Household Brief lock scope unavailable.');
  return briefSections.filter(section=>sections.includes(section));
 }
 return {
  choices(actor){return api.listHouseholdBriefChoices(actor.accessToken);},
  async day(actor,{householdId,day}){
   if(!validDay(day))throw Error('A valid Household Brief date is required.');
   const before=await visibleSections(actor);
   const result=await api.readHouseholdBriefDay(actor.accessToken,{householdId,day,visibleSections:before});
   const after=await visibleSections(actor);
   if(before.length!==after.length||before.some((section,index)=>section!==after[index])){
    throw Error('Household Brief lock scope changed. Fetch latest.');
   }
   return result;
  }
 };
}
