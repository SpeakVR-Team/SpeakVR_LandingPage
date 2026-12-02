'use strict';
(() => {
function init() {
if (!document.getElementById('practice-form')) return;

const $ = id => document.getElementById(id);
const panels = ['setup','scenarios','simulation','results','history','history-detail','progress-panel'];
let practice = null, started = 0, interval = null, elapsed = 0;
let currentPanel='setup', returnPanel='setup', progressReturn='setup', paused=false, accumulated=0;
function show(id){currentPanel=id;panels.forEach(p=>$(p).hidden=p!==id);$('open-history').disabled=id==='simulation';$('open-progress').disabled=id==='simulation';$(id).querySelector('h3').focus();}
function format(seconds){return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
$('practice-form').addEventListener('submit',event=>{event.preventDefault();const topic=$('topic').value.trim();if(!topic){$('topic').setCustomValidity('Escribe un tema de exposición.');$('topic').reportValidity();return;}practice={topic,duration:Number($('duration').value),goal:$('goal').value};show('scenarios');});
$('topic').addEventListener('input',()=> $('topic').setCustomValidity(''));
$('back').addEventListener('click',()=>show('setup'));
function tick(){elapsed=Math.floor((accumulated+(paused?0:performance.now()-started))/1000);$('clock').textContent=format(elapsed);$('time-progress').value=Math.min(elapsed,practice.duration);const message=elapsed>=practice.duration?'Has alcanzado tu tiempo objetivo. Puedes finalizar cuando quieras.':'';if($('time-message').textContent!==message)$('time-message').textContent=message;}
$('start').addEventListener('click',()=>{if(!practice||interval!==null)return;practice.scenario=document.querySelector('input[name="scenario"]:checked').value;$('session-title').textContent=`${practice.topic} · ${practice.scenario}`;$('audience').src=`assets/images/${practice.scenario}.svg`;$('audience').alt=`Audiencia simulada en ${practice.scenario}`;$('target').textContent=`Objetivo: ${format(practice.duration)}`;$('time-progress').max=practice.duration;accumulated=0;paused=false;started=performance.now();updatePause();tick();show('simulation');interval=setInterval(tick,200);});
const tips={claridad:'Organiza tus ideas en introducción, desarrollo y cierre.',ritmo:'Haz pausas breves entre ideas y evita acelerar al final.',fluidez:'Ensaya las transiciones entre los puntos de tu exposición.',muletillas:'Sustituye las muletillas por pausas breves y naturales.'};
function renderResults(){ $('result-topic').textContent=`${practice.topic} · ${practice.scenario}`;const data=[['Tiempo utilizado',format(elapsed)],['Ritmo (ejemplo)','125 ppm'],['Claridad (ejemplo)','82%'],['Fluidez (ejemplo)','76%'],['Muletillas (ejemplo)','4']];$('metrics').replaceChildren(...data.map(([label,value])=>{const card=document.createElement('article');const title=document.createElement('span');title.textContent=label;const number=document.createElement('strong');number.textContent=value;card.append(title,number);return card;}));const timeTip=elapsed>practice.duration?'Reduce contenido secundario para ajustarte al tiempo objetivo.':elapsed<practice.duration*.7?'Si terminaste toda tu exposición, aprovecha el tiempo restante para desarrollar tus ideas.':'Revisa tu distribución del tiempo entre las secciones.';$('recommendations').replaceChildren(...[tips[practice.goal],timeTip,'Practica nuevamente y revisa tus propias impresiones sobre la exposición.'].map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));saveHistory(data, [tips[practice.goal],timeTip,'Practica nuevamente y revisa tus propias impresiones sobre la exposición.']);show('results');}
function updatePause(){ $('pause').textContent=paused?'Reanudar':'Pausar';$('session-state').textContent=paused?'● EN PAUSA':'● EN PRÁCTICA';$('session-state').classList.toggle('paused',paused); }
$('pause').addEventListener('click',()=>{if(interval===null)return;if(paused){started=performance.now();paused=false;}else{accumulated+=performance.now()-started;paused=true;}updatePause();tick();});
$('finish').addEventListener('click',()=>{if(interval!==null)$('finish-dialog').showModal();});
$('keep-going').addEventListener('click',()=>$('finish-dialog').close());
$('confirm-finish').addEventListener('click',()=>{if(interval===null)return;tick();clearInterval(interval);interval=null;$('finish-dialog').close();renderResults();});
function cancelSetup(){practice=null;$('practice-form').reset();$('topic').setCustomValidity('');document.querySelector('input[name="scenario"][value="aula"]').checked=true;show('setup');}
$('cancel-setup').addEventListener('click',cancelSetup);$('cancel-scenario').addEventListener('click',cancelSetup);
$('reset').addEventListener('click',()=>{practice=null;elapsed=0;$('practice-form').reset();document.querySelector('input[name="scenario"][value="aula"]').checked=true;show('setup');});

const historyKey='speakvr-demo-history-v1';
function loadHistory(){const raw=localStorage.getItem(historyKey);const rows=raw?JSON.parse(raw):[];if(!Array.isArray(rows))throw new Error('Invalid history');return rows;}
function saveHistory(metrics,recommendations){
  try {const rows=loadHistory();rows.unshift({topic:practice.topic,scenario:practice.scenario,goal:practice.goal,duration:practice.duration,elapsed,date:new Date().toISOString(),metrics,recommendations});localStorage.setItem(historyKey,JSON.stringify(rows));$('save-status').textContent='Práctica guardada en el historial.';}
  catch {$('save-status').textContent='No se pudo guardar la práctica en este navegador.';}
}
function dateLabel(value){return new Date(value).toLocaleString('es-PE');}
function node(tag,value){const el=document.createElement(tag);el.textContent=value;return el;}
function openHistory(){
  if(currentPanel==='simulation')return;
  if(!['history','history-detail'].includes(currentPanel))returnPanel=currentPanel;
  const list=$('history-list');list.replaceChildren();$('history-status').textContent='';
  try {const rows=loadHistory();$('history-status').textContent=rows.length?`${rows.length} práctica(s) registrada(s)`:'Todavía no tienes prácticas registradas.';
    rows.forEach(row=>{const card=document.createElement('article');card.className='history-card';const info=document.createElement('div');info.append(node('h4',row.topic),node('p',`${dateLabel(row.date)} · ${row.scenario} · ${format(row.elapsed)}`));const btn=node('button','Ver detalle');btn.type='button';btn.className='secondary';btn.addEventListener('click',()=>showDetail(row));card.append(info,btn);list.append(card);});
  } catch {$('history-status').textContent='No se pudo leer el historial local.';}
  show('history');
}
function showDetail(row){$('detail-topic').textContent=row.topic;$('detail-meta').textContent=`${dateLabel(row.date)} · ${row.scenario} · Objetivo: ${row.goal} · Duración objetivo: ${format(row.duration)}`;$('detail-metrics').replaceChildren(...row.metrics.map(([label,value])=>{const card=document.createElement('article');card.append(node('span',label),node('strong',value));return card;}));$('detail-tips').replaceChildren(...row.recommendations.map(t=>node('li',t)));show('history-detail');}
$('open-history').addEventListener('click',openHistory);
$('results-history').addEventListener('click',openHistory);
$('history-back').addEventListener('click',()=>show(returnPanel));
$('detail-back').addEventListener('click',openHistory);
$('open-progress').addEventListener('click',()=>{if(currentPanel==='simulation')return;if(currentPanel!=='progress-panel')progressReturn=currentPanel;const chart=$('progress-chart');chart.replaceChildren();const metrics=$('progress-metrics');metrics.replaceChildren();try{const rows=loadHistory();const total=rows.reduce((sum,r)=>sum+r.elapsed,0);for(const [label,value] of [['Prácticas',rows.length],['Tiempo total',format(total)],['Promedio',format(rows.length?Math.round(total/rows.length):0)]]){const card=node('article','');card.append(node('span',label),node('strong',value));metrics.append(card);}const recent=rows.slice(0,7).reverse();const max=Math.max(1,...recent.map(r=>r.elapsed));if(!recent.length)chart.append(node('p','Completa una práctica para visualizar tu progreso.'));recent.forEach(r=>{const item=node('div','');item.className='chart-row';item.append(node('span',r.topic+' · '+format(r.elapsed)));const bar=document.createElement('progress');bar.max=max;bar.value=r.elapsed;bar.setAttribute('aria-label',r.topic+' duración');item.append(bar);chart.append(item);});}catch{chart.append(node('p','No se pudo consultar el progreso local.'));}show('progress-panel');});
$('progress-back').addEventListener('click',()=>show(progressReturn));

}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
else init();
})();
