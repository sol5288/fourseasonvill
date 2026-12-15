// Each announcement is typeset from the shared reader copy, including its full closing paragraphs.
function makeBulletins({base, icon, clock, cross}) {
  const choice = new URLSearchParams(location.search).get('design');
  const id = /^(0[1-9]|10)$/.test(choice) ? choice : '01';
  const art = (file, cls='') => {
    const folder = file.includes('/') ? '../' : '../edition9/assets/';
    return '<img class="plate '+cls+'" src="'+new URL(folder+file+'.webp',base)+'" alt="" draggable="false">';
  };
  const bloom = `<svg class="spray" viewBox="0 0 168 42" aria-hidden="true">
    <path d="M2 30C28 30 47 10 74 26M16 28Q28 24 29 9Q19 14 16 28M27 25Q38 24 46 35Q32 36 27 25M39 21Q43 9 55 6Q53 18 39 21M53 20Q63 29 71 29Q65 21 53 20"/>
    <path transform="translate(168 0) scale(-1 1)" d="M2 30C28 30 47 10 74 26M16 28Q28 24 29 9Q19 14 16 28M27 25Q38 24 46 35Q32 36 27 25M39 21Q43 9 55 6Q53 18 39 21M53 20Q63 29 71 29Q65 21 53 20"/>
    <path d="M84 1Q84 20 72 21Q84 22 84 40Q84 22 96 21Q84 20 84 1Z"/></svg>`;
  const seal = `<svg class="seal" viewBox="0 0 106 55" aria-hidden="true">
    <path d="M0 20q7-4 14 0t14 0 14 0 14 0M0 26q7-4 14 0t14 0 14 0 14 0M0 32q7-4 14 0t14 0 14 0 14 0"/>
    <circle cx="75" cy="27.5" r="26"/><circle cx="75" cy="27.5" r="22"/>
    <path d="M59 28l16-14 16 14M64 24v12h22V24M72 36V26h6v10M82 20v-4h3v7"/></svg>`;
  const expand = icon('M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5');
  function render(card, index, name) {
    const story = document.createElement('div');
    story.innerHTML = card.body.replaceAll('<br>', '<br> ');
    const get = selector => story.querySelector(selector);
    const text = selector => get(selector).innerHTML.trim();
    const isLetter = index===1;
    const kicker = '<p class="line-one">'+get('.notice-kicker').textContent.trim()+'</p>';
    const title = '<h3>'+text('h3')+'</h3>';
    const intro = '<p class="print-intro">'+text('h3+p')+'</p>';
    const lead = '<p class="opportunity">'+text('.notice-lead').replace('19','<b>19</b>')+'</p>';
    const date = '<p class="occupancy">'+text('.notice-lead+p')+'</p>';
    const paragraphs = [...story.querySelectorAll('details p')].map(p=>p.outerHTML);
    const body = '<div class="prose">'+paragraphs.join('')+'</div>';
    const phone = '<a class="hotline" href="tel:031-266-9970">'+card.phone+'</a>';
    const heading = kicker+title;
    const details = date+body;
    const block = (cls, content) => '<div class="'+cls+'">'+content+'</div>';
    const folio = '<span class="folio" aria-hidden="true">FOUR SEASON　/　0'+(index+1)+'</span>';
    let content;
    switch(id) {
      case '01':
        content = block('crest',bloom+heading)+block('copy',intro+lead+details)+phone;
        break;
      case '02':
        content = block('panorama',art('landscape'))+
          block('copy',block('verse',isLetter?heading:lead)+
           (isLetter ? intro+lead : heading+intro)+details+phone);
        break;
      case '03': {
        const number = isLetter ? kicker.replace('100%', '<b>100%</b>') : lead;
        const statement = isLetter ? title+intro+lead : heading+intro;
        content = block('numeral',number)+block('copy',statement+details+phone);
        break;
      }
      case '04':
        content = block('still',art(isLetter?'staged/interior-11':'staged/exterior-1')+
          (isLetter?title:lead))+block('copy',kicker+(isLetter?'':title)+intro+(isLetter?lead:'')+details+phone);
        break;
      case '05':
        content = block('blueprint',folio+art(isLetter?'08-plan':'ink'))+
          block('copy',block('spec',isLetter?heading:lead)+(isLetter?intro+lead:heading+intro)+details+phone);
        break;
      case '06':
        content = block('stationery',block('postage',art(isLetter?'dining':'picnic'))+seal+heading)+
          block('copy',intro+lead+details+phone);
        break;
      case '07':
        content = block('masthead','<span lang="en" aria-hidden="true">Four Season</span>'+kicker)+
          (isLetter ? title : art('engraving'))+
          block('copy',(isLetter?intro+art('engraving')+lead:lead+title+intro)+details+phone);
        break;
      case '08':
        content = block('model-shot',art(isLetter?'model':'notices/residence-wide')+
          (isLetter ? title : lead))+block('copy',kicker+(isLetter?'':title)+intro+(isLetter?lead:'')+details+phone);
        break;
      case '09':
        content = block('film-shot',art(isLetter?'staged/interior-8':'dusk')+
          block('caption',isLetter?heading:kicker+lead))+
          block('copy',(isLetter?'':title)+intro+(isLetter?lead:'')+details+phone);
        break;
      case '10':
        content = block('stub',folio+art(isLetter?'section':'staged/interior-1')+
          (isLetter?title:lead))+block('copy',kicker+(isLetter?'':title)+intro+(isLetter?lead:'')+details+phone);
        break;
    }
    return `<article class="notice-print ${isLetter?'letter':'offer'}" data-id="${index+1}" aria-label="${name}">
      <button type="button" data-dismiss aria-label="${name} 닫기">${cross}</button>
      <div class="print-scroll" role="region" aria-label="${name} 전문" tabindex="0"><div class="print-stock">${content}</div></div>
      <div class="print-actions">
        <button type="button" data-quiet aria-label="${name} 오늘 하루 보지 않기">${clock}오늘 하루 보지 않기</button>
        <button type="button" data-read aria-haspopup="dialog" aria-label="${name} 크게 보기">크게 보기 ${expand}</button>
      </div>
    </article>`;
  }
  return {id, render};
}
