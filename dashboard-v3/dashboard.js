/* Новый кабинет использует редактор из корневой страницы: те же данные и публикация в twogis. */
(function(){
  "use strict";
  var editor=document.getElementById("site-editor"),empty=document.getElementById("empty-page"),title=document.getElementById("page-title");
  var toggle=document.getElementById("portal-toggle"),submenu=document.getElementById("portal-submenu"),mobile=document.getElementById("mobile-menu"),scrim=document.getElementById("scrim");
  var pages={"portal/site":"Сайт","portal/booking":"Бронирование","portal/clients":"Клиенты",company:"Моя компания",advertising:"Реклама 2ГИС",statistics:"Статистика",services:"Сервисы",competitors:"Конкуренты",download:"Скачать приложение",support:"Написать в поддержку",legal:"Правовая информация",profile:"Профиль"};
  function portalOpen(open){toggle.setAttribute("aria-expanded",String(open));submenu.hidden=!open}
  function mobileOpen(open){document.body.classList.toggle("nav-open",open);mobile.setAttribute("aria-expanded",String(open));scrim.hidden=!open}
  function route(){
    var page=location.hash.slice(1);
    if(!pages[page]){page="portal/site";history.replaceState(null,"","#"+page)}
    var site=page==="portal/site";
    editor.hidden=!site;empty.hidden=site;title.textContent=pages[page];
    document.getElementById("workspace").setAttribute("aria-label",pages[page]);
    document.title=pages[page]+" — 2ГИС для бизнеса";
    document.querySelectorAll(".navigation a").forEach(function(link){if(link.hash==="#"+page)link.setAttribute("aria-current","page");else link.removeAttribute("aria-current")});
    if(page.indexOf("portal/")===0)portalOpen(true);
    mobileOpen(false);
  }
  document.querySelector(".skip").addEventListener("click",function(event){event.preventDefault();document.getElementById("workspace").focus()});
  toggle.addEventListener("click",function(){portalOpen(toggle.getAttribute("aria-expanded")!=="true")});
  mobile.addEventListener("click",function(){var open=mobile.getAttribute("aria-expanded")!=="true";mobileOpen(open);if(open)document.querySelector(".navigation a").focus()});
  scrim.addEventListener("click",function(){mobileOpen(false);mobile.focus()});
  document.addEventListener("keydown",function(event){if(event.key==="Escape"&&document.body.classList.contains("nav-open")){mobileOpen(false);mobile.focus()}});
  document.querySelectorAll(".sidebar a").forEach(function(link){link.addEventListener("click",function(){mobileOpen(false)})});
  addEventListener("hashchange",route);
  /* Принимаем только публичные сведения о заведении от собственного редактора. */
  addEventListener("message",function(event){
    if(event.origin!==location.origin||event.source!==editor.contentWindow||!event.data||event.data.type!=="twogis-venue")return;
    var venue=event.data;
    if(typeof venue.name==="string"){document.getElementById("venue-name").textContent=venue.name;document.querySelector(".venue").setAttribute("aria-label",venue.name+" — Моя компания")}
    if(typeof venue.addr==="string")document.getElementById("venue-address").textContent=venue.addr==="пл. Свободы 4"?"Минск, "+venue.addr:venue.addr;
    if(typeof venue.logo==="string"&&venue.logo){
      var url=new URL(venue.logo,editor.src);
      if(url.origin===location.origin||url.protocol==="https:"||url.protocol==="data:")document.getElementById("venue-logo").src=url.href;
    }
  });
  editor.addEventListener("load",function(){editor.contentWindow.postMessage({type:"twogis-venue-request"},location.origin)});
  route();
})();
