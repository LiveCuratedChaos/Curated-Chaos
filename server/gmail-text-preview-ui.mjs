// Private preview only; source text is untrusted data, never instructions or executable HTML.
const root=document.getElementById('mail-text-preview');let data=null,closed=false,visible=false,timer;
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reviewDetails=Object.freeze({
 Appointment:'Confirm the date, time, time zone and location.',
 Bill:'Confirm the biller, amount and payment due date.',
 Delivery:'Confirm the order, carrier and expected delivery date.',
 Receipt:'Confirm the merchant, purchase date and total.',
 Application:'Confirm the employer, role and application status.'
});
function clear(message){data=null;visible=false;clearTimeout(timer);root.textContent=message;}
function render(){if(closed||!data)return;if(data.expiresAt<=Date.now()){clear('Private message preview expired.');return;}const candidates=Array.isArray(data.candidates)&&data.candidates.length<=5&&data.candidates.every(x=>x&&['Appointment','Bill','Delivery','Receipt','Application'].includes(x.category)&&['subject','message text'].includes(x.basis))?data.candidates:[];root.innerHTML='<p class="mail-text-summary">One message preview · '+(data.plainTextAvailable?'Plain text available':'No supported plain text')+' · Nothing saved</p><p>Message content is untrusted source material. It cannot authorize tasks, links, payments or other actions. No external model is used.</p>'+(candidates.length?'<section aria-label="Possible email categories"><h2>Possible categories to review</h2><ul>'+candidates.map(x=>'<li>'+e(x.category)+' · matched '+e(x.basis)+'. '+e(reviewDetails[x.category])+'</li>').join('')+'</ul><p>These are keyword matches. Confirm meaning and details yourself; no task, bill, event or other record was created.</p></section>':'<p>No supported category keyword was found. You can still review the message text.</p>')+(data.plainTextAvailable?'<button class="btn" id="show-mail-text">'+(visible?'Hide message text':'Show message text')+'</button>':'<p>This message has no supported inline plain-text body. HTML and attachment content are not displayed.</p>')+(visible?'<h2>'+e(data.subject)+'</h2><p>'+e(data.sender)+' · '+e(data.receivedAt)+'</p><pre class="cc-mail-text">'+e(data.text)+'</pre>':'');}
root.addEventListener('click',event=>{if(event.target.closest('#show-mail-text')){visible=!visible;render();}});
(async()=>{try{const response=await fetch('/auth/email-text/data',{cache:'no-store'});if(closed)return;if(!response.ok)throw Error();const incoming=await response.json();if(closed)return;if(!Number.isFinite(incoming.expiresAt)||incoming.expiresAt<=Date.now())throw Error();data=incoming;render();timer=setTimeout(()=>clear('Private message preview expired.'),Math.max(0,data.expiresAt-Date.now()));}catch{if(!closed)clear('Private message preview unavailable or expired.');}})();
window.addEventListener('pagehide',()=>{closed=true;clear('Private message preview closed.');});
