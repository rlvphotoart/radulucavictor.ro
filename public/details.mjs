// Native modal details for source-backed CV records. Opening never resumes the tour.
export function setupDetails({onOpen=()=>{},onClose=()=>{}}={}) {
  const existing=document.querySelector('#cv-detail-dialog');
  if(existing?.__detailsController)return existing.__detailsController;
  const romanian=document.documentElement.lang==='ro';
  const copy=romanian
    ?{close:'Închide detaliile',label:'Detalii',hint:'Apasă Escape pentru a închide',share:'Copiază linkul',copied:'Link copiat',manual:'Selectează și copiază linkul'}
    :{close:'Close details',label:'Details',hint:'Press Escape to close',share:'Copy link',copied:'Link copied',manual:'Select and copy the link'};
  const dialog=document.createElement('dialog');
  dialog.id='cv-detail-dialog';dialog.className='detail-dialog';dialog.setAttribute('aria-modal','true');
  const shell=document.createElement('div');shell.className='detail-shell';
  const header=document.createElement('header');header.className='detail-header';
  const titleSlot=document.createElement('div');titleSlot.className='detail-title-slot';
  const closeButton=document.createElement('button');closeButton.type='button';closeButton.className='detail-close';
  closeButton.setAttribute('aria-label',copy.close);closeButton.title=copy.close;
  const closeLabel=document.createElement('span');closeLabel.textContent=copy.close;
  const closeIcon=document.createElement('span');closeIcon.textContent='×';closeIcon.setAttribute('aria-hidden','true');
  closeButton.append(closeLabel,closeIcon);header.append(titleSlot,closeButton);
  const content=document.createElement('article');content.className='detail-content';
  const footer=document.createElement('footer');footer.className='detail-footer';
  const hint=document.createElement('span');hint.textContent=copy.hint;
  const shareButton=document.createElement('button');shareButton.type='button';shareButton.className='detail-share';shareButton.textContent=copy.share;
  const shareStatus=document.createElement('span');shareStatus.className='sr-only';shareStatus.setAttribute('role','status');
  const shareInput=document.createElement('input');shareInput.type='url';shareInput.readOnly=true;shareInput.hidden=true;shareInput.className='detail-share-url';shareInput.setAttribute('aria-label',copy.manual);
  footer.append(hint,shareButton,shareStatus,shareInput);
  shell.append(header,content,footer);dialog.append(shell);document.body.append(dialog);
  let trigger=null,recordId=null,backdropPointer=false,ownedScrollLock=false;

  function visible(element){
    return !!element?.isConnected&&element.getClientRects().length>0&&!element.closest('[inert],[hidden]');
  }
  function close(reason='close'){
    if(dialog.open){dialog.dataset.closeReason=reason;dialog.close();}
  }
  function open(id,button=null){
    if(typeof id!=='string'||!id)return false;
    const template=document.querySelector(`#detail-templates template[data-detail-id="${CSS.escape(id)}"]`);
    if(!(template instanceof HTMLTemplateElement))return false;
    const alreadyOpen=dialog.open;
    // In-dialog proof links replace the record, while Escape still returns to the original scene card.
    const returnTrigger=alreadyOpen&&button?.closest('dialog')===dialog?trigger:button;
    const fragment=template.content.cloneNode(true);
    const heading=fragment.querySelector('h2')||document.createElement('h2');
    if(!heading.textContent.trim())heading.textContent=copy.label;
    heading.id='cv-detail-title';heading.classList.add('detail-title');heading.tabIndex=-1;
    titleSlot.replaceChildren(heading);content.replaceChildren(fragment);
    // The moved heading is no longer inside the body; all original paragraphs and links remain.
    trigger=returnTrigger;recordId=id;dialog.dataset.detail=id;dialog.setAttribute('aria-labelledby',heading.id);
    dialog.removeAttribute('data-close-reason');content.scrollTop=0;shareInput.hidden=true;shareButton.textContent=copy.share;shareStatus.textContent='';
    onOpen({id,trigger:button,dialog});
    if(!alreadyOpen)ownedScrollLock=!document.documentElement.classList.contains('details-open');
    document.documentElement.classList.add('details-open');
    try{if(!alreadyOpen)dialog.showModal();}catch(error){
      if(ownedScrollLock)document.documentElement.classList.remove('details-open');
      ownedScrollLock=false;throw error;
    }
    // Focus the heading so long records begin with their context, not their first outgoing link.
    heading.focus({preventScroll:true});content.scrollTop=0;return true;
  }
  function delegatedClick(event){
    const button=event.target instanceof Element?event.target.closest('button.entry-button[data-detail],button.detail-proof-link[data-detail]'):null;
    if(!button||button.disabled)return;
    if(open(button.dataset.detail,button))event.preventDefault();
  }
  function nativeClose(){
    const previous=trigger,closedId=recordId,reason=dialog.dataset.closeReason||'native';
    trigger=null;recordId=null;
    if(ownedScrollLock)document.documentElement.classList.remove('details-open');
    ownedScrollLock=false;
    onClose({id:closedId,reason,dialog,trigger:previous});
    if(visible(previous))previous.focus({preventScroll:true});
  }
  closeButton.addEventListener('click',()=>close('button'));
  shareButton.addEventListener('click',async()=>{
    if(!recordId)return;
    const url=new URL(document.querySelector('link[rel="canonical"]')?.href||location.href);url.hash='detail='+encodeURIComponent(recordId);url.search='';
    try{
      if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url.href);shareButton.textContent=copy.copied;shareStatus.textContent=copy.copied;
    }catch{
      shareInput.value=url.href;shareInput.hidden=false;shareInput.focus();shareInput.select();shareStatus.textContent=copy.manual;
    }
  });
  dialog.addEventListener('cancel',event=>{event.preventDefault();close('escape');});
  dialog.addEventListener('close',nativeClose);
  dialog.addEventListener('pointerdown',event=>{
    const bounds=dialog.getBoundingClientRect();
    backdropPointer=event.target===dialog&&(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom);
  });
  dialog.addEventListener('click',event=>{
    const bounds=dialog.getBoundingClientRect();
    const outside=event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom;
    if(backdropPointer&&event.target===dialog&&outside)close('backdrop');
    backdropPointer=false;
  });
  document.addEventListener('click',delegatedClick);
  const controller={dialog,open,close,destroy(){
    close('destroy');document.removeEventListener('click',delegatedClick);dialog.remove();
  }};
  // Avoid duplicate listeners if a local preview initializes the same document twice.
  Object.defineProperty(dialog,'__detailsController',{value:controller});
  return controller;
}
