(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const o of a)if(o.type==="childList")for(const y of o.addedNodes)y.tagName==="LINK"&&y.rel==="modulepreload"&&i(y)}).observe(document,{childList:!0,subtree:!0});function e(a){const o={};return a.integrity&&(o.integrity=a.integrity),a.referrerPolicy&&(o.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?o.credentials="include":a.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function i(a){if(a.ep)return;a.ep=!0;const o=e(a);fetch(a.href,o)}})();const d=t=>`./img/${t}.webp`,m=d("hero_m"),b=d("hero_f"),f=[d("item_1"),d("item_2"),d("item_3"),d("item_4"),d("item_5")],l=5,w=[{key:"wash",title:"씻기",say:"일단… 씻는 것부터 시작하자!",art:{img:m,fx:"grime"},item:f[0],emoji:"",choices:[{t:"따뜻한 물로 샤워하기",ok:!0,icon:"🚿"},{t:"물티슈로 대충 닦기",bad:["찝찝함이 그대로예요","물티슈로는 며칠 묵은 꼬질함을 이길 수 없어요."]},{t:"향수만 잔뜩 뿌리기",bad:["냄새가 섞여버렸어요","안 씻고 뿌린 향수는 오히려 역효과예요."]},{t:"내일 씻기로 하기",bad:["내일의 나도 미뤘어요","변신은 오늘의 샤워에서 시작돼요."]}]},{key:"face",title:"세수 + 여드름 케어",say:"거울 속 피부… 내가 구해줄게!",art:{img:m,fx:"skin"},item:f[1],emoji:"",choices:[{t:"여드름 손으로 짜기",bad:["흉터가 남았어요","손으로 짜면 세균이 들어가 자국이 깊어져요."]},{t:"약산성 폼 세안 + 진정 패치",ok:!0,icon:"🫧"},{t:"때수건으로 박박 밀기",bad:["피부가 뒤집어졌어요","강한 자극은 피부 장벽을 무너뜨려요."]},{t:"비누로 하루 10번 세수",bad:["얼굴이 땅겨요","과한 세안은 유분을 더 폭발시켜요."]}]},{key:"dry",title:"머리 말리기",say:"젖은 머리, 어떻게 말리지?",art:{img:m,fx:"wet"},item:f[3],emoji:"",choices:[{t:"젖은 채로 그냥 자기",bad:["까치집이 생겼어요","젖은 머리로 자면 두피도 머릿결도 상해요."]},{t:"수건으로 박박 비비기",bad:["머릿결이 푸석해졌어요","젖은 머리카락은 마찰에 아주 약해요."]},{t:"수건으로 톡톡 + 찬바람 드라이",ok:!0,icon:"💨"},{t:"뜨거운 바람을 바짝 대기",bad:["머리카락이 타버렸어요","뜨거운 바람을 가까이 대면 큐티클이 손상돼요."]}]},{key:"diet",title:"다이어트",say:"오늘부터 식단 관리 시작!",art:{img:m,fx:"tone"},item:"",emoji:"🥗",choices:[{t:"샐러드 + 닭가슴살 식단",ok:!0,icon:"🥗"},{t:"일주일 내내 굶기",bad:["요요가 왔어요","굶어서 뺀 살은 금방 두 배로 돌아와요."]},{t:"치킨은 살 안 쪄, 내가 쪄",bad:["야식의 유혹에 졌어요","체중계 숫자가 오히려 늘었어요."]},{t:"제로콜라만 마시기",bad:["기운이 하나도 없어요","영양이 없으면 예뻐질 힘도 없어요."]}]},{key:"workout",title:"운동하기",say:"땀 흘린 만큼 라인이 달라져!",art:{img:m,fx:"tone"},item:"",emoji:"💪",choices:[{t:"침대에서 숨쉬기 운동",bad:["그대로 잠들었어요","숨쉬기는 운동으로 쳐주지 않아요."]},{t:"첫날부터 3시간 고강도",bad:["근육통으로 앓아누웠어요","무리한 운동은 작심삼일의 지름길이에요."]},{t:"운동 영상 시청만 하기",bad:["눈만 운동했어요","보는 것만으로는 살이 빠지지 않아요."]},{t:"매일 스트레칭 + 필라테스",ok:!0,icon:"🧘"}]},{key:"hair",title:"헤어케어",say:"찰랑이는 머릿결을 위해!",art:{img:m,fx:"shine"},item:f[3],emoji:"",choices:[{t:"주방 세제로 감기",bad:["머리가 수세미가 됐어요","세정력이 너무 강해 머릿결이 다 상했어요."]},{t:"트리트먼트 + 헤어 에센스",ok:!0,icon:"✨"},{t:"셀프 탈색 3번 연속",bad:["머리카락이 끊어졌어요","연속 탈색은 머리카락을 녹여버려요."]},{t:"젖은 머리 억지로 빗기",bad:["머리카락이 빠졌어요","엉킨 머리는 끝부터 살살 풀어야 해요."]}],after:"ts"},{key:"top",title:"예쁜 옷 · 상의",say:"이제 옷을 고르자! 상의부터!",art:{img:b,fx:"none"},item:f[4],emoji:"",choices:[{t:"보풀 가득 늘어난 회색 티",bad:["후줄근해 보여요","애써 가꾼 모습이 옷에 가려졌어요."]},{t:"아빠 등산 조끼",bad:["산악회 느낌이에요","기능성은 최고지만 지금은 아니에요."]},{t:"아이보리 오프숄더 니트",ok:!0,icon:"🎀"},{t:"해골 무늬 박스티",bad:["분위기가 안 맞아요","청순한 얼굴과 따로 놀아요."]}]},{key:"bottom",title:"예쁜 옷 · 하의",say:"어울리는 하의를 골라보자!",art:{img:b,fx:"none"},item:f[4],emoji:"",choices:[{t:"블랙 플리츠 스커트 + 롱부츠",ok:!0,icon:"👗"},{t:"남자 정장 바지",badEnd:!0},{t:"남자 카고 바지",badEnd:!0},{t:"무릎 나온 남자 추리닝",badEnd:!0}]},{key:"voice",title:"목소리 다듬기",say:"아, 아— 마이크 테스트!",art:{img:b,fx:"voice"},item:f[2],emoji:"",choices:[{t:"목에 힘 주고 굵게 내기",bad:["동굴 목소리가 나왔어요","모습과 목소리가 따로 놀아요."]},{t:"노래방에서 3시간 샤우팅",bad:["목이 쉬어버렸어요","성대를 혹사하면 고운 소리가 안 나와요."]},{t:"헛기침으로 버티기",bad:["어색한 침묵만 흘렀어요","연습 없이는 달라지지 않아요."]},{t:"가늘고 맑은 목소리 내기",ok:!0,icon:"🎵"}]},{key:"motion",title:"미소녀 모션 연습",say:"몸짓 하나에도 분위기가 담겨!",art:{img:b,fx:"none"},item:"",emoji:"💖",choices:[{t:"쩍벌 + 팔짱 끼기",bad:["아저씨 자세가 나왔어요","습관은 무의식중에 튀어나와요."]},{t:"윙크 + 손끝 살짝 브이",ok:!0,icon:"💖"},{t:"뒷짐 지고 팔자걸음",bad:["부장님 걸음이에요","위풍당당하지만 미소녀는 아니에요."]},{t:"주머니에 손 넣고 구부정",bad:["거북목이 됐어요","자세가 무너지면 분위기도 무너져요."]}]},{key:"style",title:"헤어스타일 정하기",say:"마지막! 운명의 헤어스타일은?",art:{img:b,fx:"none"},item:f[3],emoji:"",choices:[{t:"긴 생머리 그대로",bad:["조금 더 특별한 머리가 좋아요","예쁘지만 대작전의 마무리로는 무난해요."]},{t:"반삭 스포츠 머리",bad:["처음으로 돌아간 기분이에요","기른 머리가 아까워요."]},{t:"트윈테일",ok:!0,icon:"🎀"},{t:"5:5 가르마 올백",bad:["이마가 너무 눈부셔요","단정하지만 사랑스러움이 줄었어요."]}]}],p={poster:d("poster"),arrow:d("arrow"),before:m,after:b,final:b,badEnd:m,failM:m,failF:b},V=["poster","arrow","hero_m","hero_f","item_1","item_2","item_3","item_4","item_5"].map(d),n=document.getElementById("app"),P=["첫","두","세","네","다섯","여섯","일곱","여덟","아홉","열","열한"],_="bishoujo-save-v3",R="bishoujo-best-v3";let c={step:0,sec:0},r=[0,0,0,0],C=null;const X=()=>{try{return JSON.parse(localStorage.getItem(_))}catch{return null}},q=()=>{try{localStorage.setItem(_,JSON.stringify(c))}catch{}},M=()=>{try{localStorage.removeItem(_)}catch{}},x=()=>{try{return Number(localStorage.getItem(R))||0}catch{return 0}},K=t=>{try{(!x()||t<x())&&localStorage.setItem(R,String(t))}catch{}},$=t=>`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`,S=t=>{try{navigator.vibrate?.(t)}catch{}},u=t=>String(t).replace(/[&<>"]/g,s=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[s]);let h=null;function g(t=720,s=.07,e="sine",i=.05){try{h=h||new(window.AudioContext||window.webkitAudioContext);const a=h.createOscillator(),o=h.createGain();a.type=e,a.frequency.value=t,o.gain.value=i,a.connect(o),o.connect(h.destination),a.start(),o.gain.exponentialRampToValueAtTime(1e-4,h.currentTime+s),a.stop(h.currentTime+s+.02)}catch{}}function T(t){t.forEach(([s,e],i)=>setTimeout(()=>g(s,.12,"triangle",.06),i*90+(e||0)))}function v(t){clearInterval(C),t&&(C=setInterval(()=>{c.sec++;const s=document.querySelector(".time");s&&(s.textContent=$(c.sec))},1e3))}function j(){v(!1);const t=X(),s=x();n.innerHTML=`
  <main class="home">
    <div class="poster-wrap">
      <img class="poster" src="${p.poster}" alt="미소녀 되기 대작전">
      <button class="cta-hot" data-a="new" aria-label="지금, 미소녀로 변신하기"><i></i></button>
    </div>
    <div class="home-foot">
      <div class="home-mid">
        ${t&&t.step>0?`<button class="btn ghost" data-a="cont">이어하기 · ${P[t.step]||t.step+1} 번째 단계부터</button>`:""}
        <p class="home-tag">씻기부터 트윈테일까지 · <b>3분</b> 완성 변신</p>
        <p class="home-best">${s?`최고 기록 <b>${$(s)}</b>`:"11단계 · 정답을 5번 탭하면 다음 단계"}</p>
        <div class="home-info">
          <p><b>1</b> 씻기부터 트윈테일까지 11단계</p>
          <p><b>2</b> 정답을 5번 누르면 자기관리 게이지 완성</p>
          <p><b>3</b> 남자 옷을 고르면 배드엔딩</p>
        </div>
      </div>
      <p class="home-credit">ⓒ ifmst · 과장된 가상 변신 게임</p>
    </div>
  </main>`,n.querySelector("[data-a=new]").onclick=()=>{g(880,.08,"sine",.05),c={step:0,sec:0},M(),E()};const e=n.querySelector("[data-a=cont]");e&&(e.onclick=()=>{g(760,.08,"sine",.05),c=t,E()})}function E(){r=[0,0,0,0],L(),v(!0)}function F(t,s){const e=s/l;switch(t.fx){case"grime":return`filter:sepia(${.3*(1-e)}) brightness(${.83+.17*e}) saturate(${.8+.2*e}) contrast(${.98+.04*e})`;case"skin":return`filter:brightness(${1+.1*e}) contrast(${1.06-.08*e}) saturate(${1+.06*e})`;case"wet":return`filter:brightness(${.88+.12*e}) contrast(${1.12-.12*e}) saturate(${.9+.1*e})`;case"shine":return`filter:brightness(${1+.08*e}) saturate(${1+.3*e}) contrast(${1+.04*e})`;case"tone":return`filter:saturate(${1+.22*e}) contrast(${1.04+.06*e}) brightness(${1+.03*e})`;case"voice":return`filter:brightness(${1+.06*e}) drop-shadow(0 0 ${10*e}px #ff9ed0)`;default:return`filter:brightness(${1+.05*e}) saturate(${1+.1*e})`}}function U(t){return`
    <div class="gauge">
      <span class="gauge-label">자기관리</span>
      <span class="gauge-track"><b style="width:${t/l*100}%"></b></span>
      <span class="gauge-num">${t}/${l}</span>
    </div>`}function L(){const t=w[c.step],s=Math.max(...r);n.innerHTML=`
  <main class="play">
    <header class="bar">
      <span class="chip">${P[c.step]||c.step+1} 번째 관리</span>
      <span class="time">${$(c.sec)}</span>
      <button class="chip tap" data-a="home">처음으로</button>
    </header>
    <div class="dots">${w.map((e,i)=>`<i class="${i<c.step?"on":i===c.step?"now":""}"></i>`).join("")}</div>
    <section class="stage">
      <p class="say">${u(t.say)}</p>
      <div class="frame${s>=l?" done":""}" id="frame">
        <img class="art" id="artA" src="${t.art.img}" style="${F(t.art,s)}" alt="">
        <span class="glow"></span>
        <span class="tool">${t.item?`<img src="${t.item}" alt="">`:`<b>${t.emoji}</b>`}</span>
        ${U(s)}
      </div>
      <span class="spark s1">✦</span><span class="spark s2">✧</span><span class="spark s3">✦</span>
    </section>
    <p class="hint">${s?`<b>${u(t.title)}</b> · 한 번 더! <em>${s} / ${l}</em>`:`<b>${u(t.title)}</b> · 어떤 선택을 해볼까요?`}</p>
    <section class="grid">
      ${t.choices.map((e,i)=>`
      <button class="choice ${r[i]?"hot":""}" data-i="${i}">
        <em>${i+1}</em><span>${u(e.t)}</span><small>${r[i]}/${l}</small>
        <b class="fill" style="width:${r[i]/l*100}%"></b>
      </button>`).join("")}
    </section>
    <p class="foot">과장된 가상 변신 게임 · 실제 건강 효과와는 달라요</p>
  </main>`,n.querySelector("[data-a=home]").onclick=()=>{q(),j()},n.querySelectorAll(".choice").forEach(e=>e.onclick=i=>z(+e.dataset.i,i))}function Y(t,s){const e=document.createElement("span");e.className="pop",e.textContent=s,e.style.left=`${t.clientX}px`,e.style.top=`${t.clientY}px`,document.body.appendChild(e),setTimeout(()=>e.remove(),800)}function z(t,s){const e=w[c.step],i=e.choices[t];if(i.badEnd)return W(i);if(!i.ok)return Q(i);r[t]++,S(12),Y(s,i.icon),g(620+r[t]*90,.06,"sine",.045);const a=document.getElementById("artA");a&&(a.style.cssText=F(e.art,r[t]));const o=Math.max(...r),y=n.querySelector(".gauge-track b");y&&(y.style.width=`${o/l*100}%`);const A=n.querySelector(".gauge-num");A&&(A.textContent=`${o}/${l}`);const I=n.querySelector(`.choice[data-i="${t}"] .fill`);I&&(I.style.width=`${r[t]/l*100}%`);const O=n.querySelector(`.choice[data-i="${t}"] small`);O&&(O.textContent=`${r[t]}/${l}`);const N=n.querySelector(`.choice[data-i="${t}"]`);if(N&&N.classList.add("hot"),r[t]<l){const k=n.querySelector(".hint");k&&(k.innerHTML=`<b>${u(e.title)}</b> · 한 번 더! <em>${r[t]} / ${l}</em>`);return}T([[880,0],[1100,0]]);const B=document.getElementById("frame");B&&B.classList.add("done"),n.querySelectorAll(".choice").forEach(k=>k.disabled=!0);const H=n.querySelector(".hint");H&&(H.innerHTML=`<b>완성!</b> ${u(e.title)}`),q(),setTimeout(()=>e.after==="ts"?G():D(),950)}function D(){if(c.step++,r=[0,0,0,0],c.step>=w.length)return J();q(),L()}function Q(t){S(60),g(180,.18,"square",.05);const s=c.step>=6;n.innerHTML=`
  <main class="play">
    <header class="bar"><span class="chip">변신 결과</span><span class="time">${$(c.sec)}</span>
      <button class="chip tap" data-a="home">처음으로</button></header>
    <section class="stage sad">
      <p class="say">괜찮아, 이 단계부터 다시 해보자!</p>
      <div class="frame">
        <img class="art" src="${s?p.failF:p.failM}" alt="">
        <span class="stamp">탈락</span>
      </div>
    </section>
    <section class="result">
      <small>이번 선택은 탈락</small>
      <h2>${u(t.bad[0])}</h2>
      <p>${u(t.bad[1])}</p>
      <button class="btn plum" data-a="retry">이 단계 다시 하기</button>
    </section>
  </main>`,n.querySelector("[data-a=home]").onclick=()=>{q(),j()},n.querySelector("[data-a=retry]").onclick=()=>{r=[0,0,0,0],g(760,.08,"sine",.05),L()}}function W(t){S(140),v(!1),T([[440,0],[330,120],[247,240]]),n.innerHTML=`
  <main class="play dark">
    <header class="bar"><span class="chip">BAD ENDING</span><span class="time">${$(c.sec)}</span><span></span></header>
    <section class="stage sad">
      <p class="say">어…? 마법이… 풀려버렸다…!</p>
      <div class="frame">
        <img class="art fadein" src="${p.badEnd}" alt="">
        <span class="glow dim"></span>
        <span class="stamp bad">변신 해제</span>
      </div>
    </section>
    <section class="result">
      <small>배드 엔딩 · ${u(t.t)}</small>
      <h2>변신이 풀려버렸어요</h2>
      <p>남자 옷을 입는 순간 지금까지의 노력이 원래대로 돌아갔어요. 미소녀의 완성은 예쁜 옷이에요!</p>
      <button class="btn plum" data-a="retry">이 단계 다시 하기</button>
      <button class="btn ghost" data-a="new">처음부터 다시 하기</button>
    </section>
  </main>`,n.querySelector("[data-a=retry]").onclick=()=>{r=[0,0,0,0],L(),v(!0)},n.querySelector("[data-a=new]").onclick=()=>{M(),c={step:0,sec:0},E()}}function G(){S(220),T([[523,0],[659,0],[784,0],[1046,180]]),n.innerHTML=`
  <main class="ts">
    <p class="ts-top">자기관리 게이지 MAX!</p>
    <div class="ts-art">
      <img class="a" src="${p.before}" alt="">
      <img class="b" src="${p.after}" alt="">
      <img class="arw" src="${p.arrow}" alt="">
      <i class="ring"></i>
    </div>
    <h2 class="ts-title">TS 변신!</h2>
    <p class="ts-sub">꾸준한 관리가 기적을 불렀어요</p>
    <button class="btn primary late" data-a="go">옷 고르러 가기</button>
  </main>`,n.querySelector("[data-a=go]").onclick=()=>{g(900,.08,"sine",.05),D()}}function J(){v(!1),M(),S(220);const t=x();K(c.sec),T([[784,0],[988,0],[1175,0],[1568,220]]),n.innerHTML=`
  <main class="end">
    <p class="ts-top">쨘—!</p>
    <div class="end-art">
      <img src="${p.final}" alt="변신 완료">
      <span class="tt l">✦</span><span class="tt r">✦</span>
      <i class="ring"></i>
    </div>
    <h2 class="ts-title">미소녀 변신 대성공!</h2>
    <p class="ts-sub">클리어 타임 <b>${$(c.sec)}</b>${t&&c.sec<t?" · 신기록!":""}</p>
    <div class="ba">
      <figure><img src="${p.before}" alt=""><figcaption>BEFORE</figcaption></figure>
      <img class="arw" src="${p.arrow}" alt="">
      <figure><img src="${p.after}" alt=""><figcaption>AFTER</figcaption></figure>
    </div>
    <button class="btn primary" data-a="new">처음부터 다시 하기</button>
  </main>`,n.querySelector("[data-a=new]").onclick=j}V.forEach(t=>{const s=new Image;s.src=t});j();new URLSearchParams(location.search).has("debug")&&(window.__game={jump:t=>{c.step=t,E()},ts:G,end:J,time:t=>{c.sec=t},state:()=>({...c,prog:r})});
