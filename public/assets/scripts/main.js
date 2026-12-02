'use strict';
(() => {
function init() {
if (!document.getElementById('practice-form')) return;

const $ = id => document.getElementById(id);
const panels = ['setup','scenarios','simulation','results'];
let practice = null, started = 0, interval = null, elapsed = 0;
function show(id){panels.forEach(p=>$(p).hidden=p!==id);$(id).querySelector('h3').focus();}
function format(seconds){return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;}
$('practice-form').addEventListener('submit',event=>{event.preventDefault();const topic=$('topic').value.trim();if(!topic){$('topic').setCustomValidity('Escribe un tema de exposición.');$('topic').reportValidity();return;}practice={topic,duration:Number($('duration').value),goal:$('goal').value};show('scenarios');});
$('topic').addEventListener('input',()=> $('topic').setCustomValidity(''));
$('back').addEventListener('click',()=>show('setup'));
function tick(){elapsed=Math.floor((performance.now()-started)/1000);$('clock').textContent=format(elapsed);$('time-progress').value=Math.min(elapsed,practice.duration);const message=elapsed>=practice.duration?'Has alcanzado tu tiempo objetivo. Puedes finalizar cuando quieras.':'';if($('time-message').textContent!==message)$('time-message').textContent=message;}
$('start').addEventListener('click',()=>{if(!practice||interval!==null)return;practice.scenario=document.querySelector('input[name="scenario"]:checked').value;$('session-title').textContent=`${practice.topic} · ${practice.scenario}`;$('audience').src=`assets/images/${practice.scenario}.svg`;$('audience').alt=`Audiencia simulada en ${practice.scenario}`;$('target').textContent=`Objetivo: ${format(practice.duration)}`;$('time-progress').max=practice.duration;started=performance.now();tick();show('simulation');interval=setInterval(tick,200);});
const tips={claridad:'Organiza tus ideas en introducción, desarrollo y cierre.',ritmo:'Haz pausas breves entre ideas y evita acelerar al final.',fluidez:'Ensaya las transiciones entre los puntos de tu exposición.',muletillas:'Sustituye las muletillas por pausas breves y naturales.'};
function renderResults(){ $('result-topic').textContent=`${practice.topic} · ${practice.scenario}`;const data=[['Tiempo utilizado',format(elapsed)],['Ritmo (ejemplo)','125 ppm'],['Claridad (ejemplo)','82%'],['Fluidez (ejemplo)','76%'],['Muletillas (ejemplo)','4']];$('metrics').replaceChildren(...data.map(([label,value])=>{const card=document.createElement('article');const title=document.createElement('span');title.textContent=label;const number=document.createElement('strong');number.textContent=value;card.append(title,number);return card;}));const timeTip=elapsed>practice.duration?'Reduce contenido secundario para ajustarte al tiempo objetivo.':elapsed<practice.duration*.7?'Si terminaste toda tu exposición, aprovecha el tiempo restante para desarrollar tus ideas.':'Revisa tu distribución del tiempo entre las secciones.';$('recommendations').replaceChildren(...[tips[practice.goal],timeTip,'Practica nuevamente y revisa tus propias impresiones sobre la exposición.'].map(t=>{const li=document.createElement('li');li.textContent=t;return li;}));show('results');}
$('finish').addEventListener('click',()=>{if(interval===null)return;tick();clearInterval(interval);interval=null;renderResults();});
$('reset').addEventListener('click',()=>{practice=null;elapsed=0;$('practice-form').reset();document.querySelector('input[name="scenario"][value="aula"]').checked=true;show('setup');});

}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
else init();
})();
