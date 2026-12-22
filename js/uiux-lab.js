const $=id=>document.getElementById(id);
const filters=[...document.querySelectorAll("[data-filter]")];
const cards=[...document.querySelectorAll(".so-ui-card[data-category]")];
filters.forEach(button=>button.addEventListener("click",()=>{filters.forEach(item=>item.classList.toggle("active",item===button));const category=button.dataset.filter;cards.forEach(card=>{card.hidden=category!=="all"&&card.dataset.category!==category;});}));
function toast(title,message){const host=$("toastHost");if(!host)return;const item=document.createElement("div");item.className="so-ui-toast";const strong=document.createElement("strong");strong.textContent=title;const small=document.createElement("small");small.textContent=message;item.append(strong,small);host.append(item);window.setTimeout(()=>item.remove(),3600);}
$("demoToast")?.addEventListener("click",()=>toast("Action completed","Your preview interaction worked successfully."));
$("demoSecondary")?.addEventListener("click",()=>toast("Secondary action","This control is connected and responding."));
$("demoGhost")?.addEventListener("click",()=>toast("Quiet action","A low-emphasis action can still provide feedback."));
$("demoSwitch")?.addEventListener("change",event=>{$("switchState").textContent=event.currentTarget.checked?"Preview mode is on.":"Preview mode is off.";});
$("demoRange")?.addEventListener("input",event=>{$("rangeValue").textContent=event.currentTarget.value+"%";});
const tabCopy={overview:"A calm overview with the most important information first.",details:"Detailed information is grouped into clear, readable sections.",access:"Access settings explain who can see or change this content."};
document.querySelectorAll("[data-tab]").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll("[data-tab]").forEach(item=>{const active=item===tab;item.classList.toggle("active",active);item.setAttribute("aria-selected",String(active));});$("tabPanel").textContent=tabCopy[tab.dataset.tab];}));
const backdrop=$("dialogBackdrop"),open=$("openDialog"),close=$("closeDialog");let lastFocus=null;
function closeModal(){if(!backdrop||backdrop.hidden)return;backdrop.hidden=true;document.body.classList.remove("so-ui-modal-open");lastFocus?.focus();}
open?.addEventListener("click",()=>{lastFocus=document.activeElement;backdrop.hidden=false;document.body.classList.add("so-ui-modal-open");close?.focus();});
close?.addEventListener("click",closeModal);$("cancelDialog")?.addEventListener("click",closeModal);$("confirmDialog")?.addEventListener("click",()=>{closeModal();toast("All set","The dialog was closed successfully.");});
backdrop?.addEventListener("click",event=>{if(event.target===backdrop)closeModal();});
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeModal();if(event.key==="Tab"&&!backdrop.hidden){const focusable=[...backdrop.querySelectorAll("button:not([disabled])")];if(!focusable.length)return;const first=focusable[0],last=focusable[focusable.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}});
$("emptyAction")?.addEventListener("click",()=>toast("Ready to create","This empty state now has a working call to action."));
