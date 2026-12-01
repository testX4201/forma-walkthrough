import { PLANS } from './plans.js';
const form=document.querySelector('#waitlist-form'),email=document.querySelector('#waitlist-email'),name=document.querySelector('#waitlist-name'),role=document.querySelector('#waitlist-role'),submit=document.querySelector('#waitlist-submit'),error=document.querySelector('#waitlist-error'),success=document.querySelector('#waitlist-success');
const query=new URLSearchParams(location.search),plan=Object.hasOwn(PLANS,query.get('plan'))?query.get('plan'):'',billing=['monthly','annual'].includes(query.get('billing'))?query.get('billing'):'';
if(plan){const note=document.createElement('p');note.className='selected-plan';note.textContent=`Interested in ${PLANS[plan].name}${plan==='teacher'&&billing?' · '+billing+' billing':''}. Proposed plan; nothing to pay.`;form.prepend(note);}
const consent=document.querySelector('#waitlist-consent');
const showError=(message,field)=>{error.textContent=message;error.hidden=false;if(field==='email'){email.setAttribute('aria-invalid','true');email.focus();}else error.focus();};
email.addEventListener('input',()=>email.removeAttribute('aria-invalid'));
form.addEventListener('submit',async event=>{
 event.preventDefault();error.hidden=true;email.removeAttribute('aria-invalid');
 if(!email.validity.valid||!email.value.trim()){showError('Enter a valid email address.','email');return;}
 if(!consent.checked){showError('Confirm that we can contact you about early access.');consent.focus();return;}
 submit.disabled=true;submit.textContent='Saving your request…';form.setAttribute('aria-busy','true');
 try{const response=await fetch('/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email.value,name:name.value,role:role.value,plan,billing,consent:true})});let data;try{data=await response.json();}catch{throw Error('Signup is unavailable on this preview. Please try again later.');}if(!response.ok)throw Object.assign(Error(data.error||'We couldn’t save your request. Please try again.'),{field:data.field});
  form.hidden=true;success.hidden=false;success.focus();
 }catch(err){showError(err.message||'Couldn’t connect. Check your connection and try again.',err.field);}
 finally{submit.disabled=false;submit.textContent='Join the waitlist';form.removeAttribute('aria-busy');}
});
