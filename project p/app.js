var S={stage:1,tab:'paste',claims:[],sel:null,view:'graph',q:'',marks:{},notes:{},name:'',desc:'',edit:null,col:{},vw:{x:20,y:20,k:1},eid:0,src:'',msg:'',link:''};
var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var P={upload:'M12 16V4m0 0l-4 4m4-4l4 4M4 16v3a1 1 0 001 1h14a1 1 0 001-1v-3',paste:'M9 4h6v3H9zM7 5H6a1 1 0 00-1 1v14a1 1 0 001 1h12a1 1 0 001-1V6a1 1 0 00-1-1h-1M8 12h8M8 16h5',link:'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM21 21l-5-5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',fit:'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',graph:'M4 4h5v5H4zM15 4h5v5h-5zM9.5 15h5v5h-5zM9 6.5h6M6.5 9l4 6M17.5 9l-4 6',tree:'M4 4h6v4H4zM13 10h7v4h-7zM13 17h7v4h-7zM7 8v11M7 12h6M7 19h6',list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',trash:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',copy:'M9 9h11v11H9zM5 15V4h11',print:'M7 8V3h10v5M6 17H4v-6h16v6h-2M7 14h10v7H7z',file:'M6 3h8l4 4v14H6zM14 3v4h4',chev:'M6 9l6 6 6-6',out:'M14 4h6v6M20 4l-9 9M18 14v5H5V6h5'};
function ic(n){return '<svg class="ic" viewBox="0 0 24 24"><path d="'+P[n]+'"/></svg>'}
var KL={preamble:'Subject',component:'Component',relation:'Arrangement',range:'Measurement',alternative:'Options',condition:'Condition',step:'Step'};
function toast(m){var t=$('toast');t.textContent=m;t.className='toast show';clearTimeout(toast.h);toast.h=setTimeout(function(){t.className='toast'},2200)}

/* ---------- analyser ---------- */
function refsOf(b,n){var r=[],first=-1,m,re=/\bclaims?\s+(\d+)(?:\s*(?:-|to|through)\s*(\d+))?((?:\s*(?:,|or|and)\s*\d+)*)/gi;
 while((m=re.exec(b))){if(first<0)first=m.index;var a=+m[1],z=m[2]?+m[2]:a;for(var i=a;i<=z&&i<a+60;i++)r.push(i);(m[3]||'').replace(/\d+/g,function(x){r.push(+x)})}
 r=r.filter(function(x,i){return x<n&&r.indexOf(x)===i});return{r:r,first:first}}
function classify(t,c,first){
 if(first&&c.kind!=='dependent')return'preamble';
 if(/\b(between|from)\s+[\d.]+[^;]*?\b(and|to)\s+[\d.]+|\b(at least|at most|less than|greater than|more than|no more than|up to|not exceeding|about|approximately)\s+[\d.]+|\d\s?(%|mm|cm|nm|µm|°C|kg|mg|ml|Hz|rpm|bar|kPa|MPa|V|W|min)\b/i.test(t))return'range';
 if(/\b(selected from the group|at least one of|any one of|one or more of|either)\b|\sor\s/i.test(t))return'alternative';
 if(/^(when|if|such that|so that)\b|\b(configured to|adapted to|operable to|arranged to|threshold)\b/i.test(t))return'condition';
 if(/\b(coupled|connected|attached|mounted|disposed|positioned|arranged|located|between|within|inside|above|below|beneath|adjacent|secured|fixed|engag\w+)\b/i.test(t))return'relation';
 if(/^(?!having|including|comprising)\w+ing\b/i.test(t))return'step';
 return'component'}
function mk(c,s,e){var b=c.text;while(s<e&&/[\s.,;:]/.test(b[s]))s++;while(e>s&&/[\s.,;:]/.test(b[e-1]))e--;
 var m=b.slice(s,e).match(/^(and)\s+/i);if(m)s+=m[0].length;if(e-s<2)return;
 c.els.push({id:'e'+(++S.eid),s:s,e:e,t:b.slice(s,e),o:b.slice(s,e),kind:'component',ed:false})}
function extract(c){var b=c.text,start=0,m;c.els=[];
 if(c.kind==='dependent'){var re=/claims?\s+\d+(?:\s*(?:-|to|through)\s*\d+)?(?:\s*(?:,|or|and)\s*\d+)*/ig,l=null;while((m=re.exec(b)))l=m;if(l)start=l.index+l[0].length;start+=b.slice(start).match(/^[\s,:]*(?:wherein|further comprising|further including|characterized in that|which)?\s*/i)[0].length}
 else{m=b.match(/\b(comprising|comprises|including|includes|consisting of|having)\b\s*:?/i);if(m){start=m.index+m[0].length;mk(c,0,start)}}
 var seg=b.slice(start),D=/;\s*(?:and\s+)?|,?\s+wherein\s+|,\s+and\s+(?=an?\s)/g,p=0,x;
 while((x=D.exec(seg))){mk(c,start+p,start+x.index);p=x.index+x[0].length}
 mk(c,start+p,b.length);
 if(!c.els.length)mk(c,0,b.length);
 c.els.forEach(function(e,i){e.kind=classify(e.t,c,i===0)})}
function parseClaims(text,loose){text=text.replace(/\r/g,'');var re=/(?:^|\n)\s*(\d{1,3})\s*[.)]\s+(?=\S)/g,m,ix=[],exp=1,out=[];
 while((m=re.exec(text))){if(loose?+m[1]>=exp:+m[1]===exp){ix.push({n:+m[1],s:m.index+m[0].length,h:m.index});exp=+m[1]+1}}
 ix.forEach(function(x,i){var b=text.slice(x.s,i+1<ix.length?ix[i+1].h:text.length).replace(/\s+/g,' ').trim();var f=refsOf(b,x.n);
  var kind=!f.r.length?'independent':(/^an?\s/i.test(b)&&/\b(comprising|comprises|including|consisting|having)\b/i.test(b.slice(0,f.first))?'reference':'dependent');
  var c={n:x.n,text:b,refs:f.r,kind:kind,els:[]};extract(c);out.push(c)});var have={};out.forEach(function(c){have[c.n]=1});out.forEach(function(c){var o=c.refs.length;c.refs=c.refs.filter(function(r){return have[r]});if(o&&!c.refs.length){c.kind='independent';c.note='refers to a claim that was removed'}});return out}
function head(t){return t}
function explain(e,c){var t=e.t,k=e.kind,s;
 if(k==='preamble')s='Names what is being protected, in the claim’s own words: “'+t+'”. The parts listed after it are what that thing must contain.';
 else if(k==='component')s='The claim lists this as a required part: “'+t+'”. Treat it as one box to tick when you compare a product.';
 else if(k==='relation')s='Describes how parts are arranged or joined, not only that they exist: “'+t+'”. Check where each part sits in your own product.';
 else if(k==='range'){var n=(t.match(/\d+(?:\.\d+)?(?:\s?(?:%|[a-zA-Zµ°]+))?/g)||[]).slice(0,4).join(', ');s='Sets a limit you can measure. Values in the wording: '+n+'. Check whether your product’s numbers sit inside this limit.'}
 else if(k==='alternative'){var o=t.split(/,\s*(?:or\s+|and\s+)?|\s+or\s+/).map(function(z){return z.trim()}).filter(function(z){return z.length>1}).slice(0,6);s='Gives choices. The wording offers: '+o.join(' | ')+'. Check which choice, if any, matches your product.'}
 else if(k==='condition')s='States how something must behave or be set up: “'+t+'”. Check how your product behaves here.';
 else s='A step the method must carry out: “'+t+'”. Check whether your process performs this step.';
 var cx=c.kind==='dependent'?' Context: this claim builds on claim'+(c.refs.length>1?'s ':' ')+c.refs.join(', ')+' and adds this on top of what they require.':c.kind==='reference'?' Context: this claim has its own subject but points to claim'+(c.refs.length>1?'s ':' ')+c.refs.join(', ')+'.':' Context: this claim stands alone and does not rely on other claims.';
 return s+cx}
function find(id){for(var i=0;i<S.claims.length;i++){var c=S.claims[i];for(var j=0;j<c.els.length;j++)if(c.els[j].id===id)return{c:c,e:c.els[j],i:j}}return null}
function lab(c,i){return c.n+'.'+(i+1)}

/* ---------- input ---------- */
function pickClaims(t){var re=/(?:what is claimed is|we claim|i claim|claimed is|claims?)\s*[:\-]?\s*\n?\s*(?=1\s*[.)])/gi,m,l=null;while((m=re.exec(t)))l=m;return l?t.slice(l.index+l[0].length):t}
async function readFile(f){var n=f.name.toLowerCase(),txt='';
 if(n.endsWith('.pdf')){pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';var d=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;for(var i=1;i<=d.numPages;i++){var tc=await(await d.getPage(i)).getTextContent();tc.items.forEach(function(it){txt+=it.str+(it.hasEOL?'\n':' ')});txt+='\n'}}
 else if(n.endsWith('.docx')){txt=(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}
 else throw new Error('Please choose a PDF or DOCX file.');
 return pickClaims(txt)}
async function onFile(f){if(!f)return;S.msg='Reading '+f.name+'…';render();
 try{S.src=await readFile(f);S.tab='paste';S.msg='Text extracted from '+f.name+'. Check that the claims look right, fix anything, then analyse.'}catch(e){S.msg='Could not read that file ('+(e.message||'error')+'). Paste the claims text instead.'}render()}
function analyse(loose){var t=($('txt')?$('txt').value:S.src).trim();S.src=t;var c=parseClaims(t,loose);
 if(!c.length){S.msg='No numbered claims found. Each claim should start with 1. 2. 3. in order.';render();return}
 S.claims=c;S.marks={};S.notes={};S.col={};S.edit=null;S.sel=c[0].els[0]?c[0].els[0].id:null;S.msg='';go(2)}
function patentLink(v){v=v.trim();if(/^https?:\/\//i.test(v))return v;var n=v.replace(/[\s,\-]/g,'').toUpperCase();return/^[A-Z]{2}\d+[A-Z0-9]*$/.test(n)?'https://patents.google.com/patent/'+n:''}

/* ---------- stages ---------- */
var STG=['Patent Input','Claim Understanding','Visual Claim Map','Product Comparison','Final Report'];
function go(n){S.stage=n;S.edit=null;render();window.scrollTo(0,0)}
function render(){var y=window.scrollY;
 $('stg').innerHTML=STG.map(function(n,i){var s=i+1;return'<button data-go="'+s+'" class="'+(s===S.stage?'on':(s<S.stage?'ok':''))+'"'+(s>1&&!S.claims.length?' disabled':'')+'><b>'+s+'</b>'+n+'</button>'}).join('');
 $('reset').hidden=!S.claims.length;
 [0,s1,s2,s3,s4,s5][S.stage]();window.scrollTo(0,y)}
function s1(){var tab=S.tab,h='<section class="hero"><svg class="lens" viewBox="0 0 120 120" fill="none"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b5bf0"/><stop offset="1" stop-color="#12b5cb"/></linearGradient></defs><circle cx="60" cy="60" r="52" stroke="url(#hg)" stroke-width="2" opacity=".35"/><circle cx="60" cy="60" r="38" stroke="url(#hg)" stroke-width="3" opacity=".6"/><circle cx="60" cy="60" r="22" stroke="url(#hg)" stroke-width="5"/></svg><h1>See what a patent claim really asks for</h1><p>Add a patent you care about. PatentLens splits each claim into its parts, shows how claims connect, and helps you compare your own product, part by part.</p></section>';
 h+='<div class="card"><div class="tabs">'+[['upload','upload','Upload a file','PDF or DOCX'],['paste','paste','Paste claims','Plain text'],['link','link','Number or URL','Open the source page']].map(function(t){return'<button data-tab="'+t[0]+'" class="'+(tab===t[0]?'on':'')+'">'+ic(t[1])+' <b>'+t[2]+'</b><small>'+t[3]+'</small></button>'}).join('')+'</div>';
 if(tab==='upload')h+='<label class="drop" id="drop" style="display:block;cursor:pointer">'+ic('file')+'<br><b>Drop a patent PDF or DOCX here</b><br>or click to choose a file<input id="file" type="file" accept=".pdf,.docx" hidden></label><p class="hint">The text is read in your browser and nothing is uploaded anywhere. Scanned PDFs without selectable text will not work.</p>';
 else if(tab==='paste')h+='<textarea id="txt" placeholder="Paste the claims here. Each claim should begin with its number:&#10;1. A … comprising: …&#10;2. The … of claim 1, wherein …">'+esc(S.src)+'</textarea><div class="row"><button class="pri" data-act="analyse">Analyse claims</button><span class="hint">Original wording is kept exactly (only extra spaces are tidied).</span></div>';
 else h+=linkTab();
 if(S.msg)h+='<p class="'+(/No numbered|Could not/.test(S.msg)?'err':'hint')+'">'+esc(S.msg)+'</p>';
 h+='</div>';$('main').innerHTML=h;
 var d=$('drop');if(d){d.ondragover=function(e){e.preventDefault();d.classList.add('over')};d.ondragleave=function(){d.classList.remove('over')};d.ondrop=function(e){e.preventDefault();onFile(e.dataTransfer.files[0])};$('file').onchange=function(){onFile(this.files[0])}}}
function hl(c){var els=c.els.filter(function(e){return e.s>=0}).sort(function(a,b){return a.s-b.s}),p=0,h='';
 els.forEach(function(e){if(e.s<p)return;h+=esc(c.text.slice(p,e.s))+'<span class="hl k-'+e.kind+(S.sel===e.id?' on':'')+'" data-el="'+e.id+'">'+esc(c.text.slice(e.s,e.e))+'<sup>'+(c.els.indexOf(e)+1)+'</sup></span>';p=e.e});return h+esc(c.text.slice(p))}
function elCard(c,e,i){var h='<li class="el k-'+e.kind+(S.sel===e.id?' sel':'')+'" data-el="'+e.id+'"><div class="num">'+lab(c,i)+'</div><div>';
 if(S.edit===e.id)return h+'<textarea data-ta style="min-height:70px">'+esc(e.t)+'</textarea><div class="acts"><button class="pri" data-save="'+e.id+'">Save</button><button data-cancel>Cancel</button>'+(e.ed?'<button data-reset="'+e.id+'">Restore extracted text</button>':'')+'</div></div></li>';
 return h+'<span class="pill">'+KL[e.kind]+'</span>'+(e.ed?' <span class="hint">edited</span>':'')+'<div class="o">'+esc(e.t)+'</div><div class="x">'+esc(explain(e,c))+'</div><div class="acts"><button data-edit="'+e.id+'">'+ic('edit')+' Edit</button><button data-del="'+e.id+'">'+ic('trash')+' Remove</button></div></div></li>'}
function s2(){var h='<div class="card"><h2>Claim Understanding</h2><p class="hint">Each colour-coded part is traceable to the exact words it came from. Click a part to find it, or edit it if the split is wrong. Explanations are built from your claim text and its structure, so check them against the original.</p></div><div style="height:14px"></div>';
 S.claims.forEach(function(c){h+='<div class="card cl"><header><h3>Claim '+c.n+'</h3><span class="pill k-component">'+({independent:'Stands alone',dependent:'Builds on claim'+(c.refs.length>1?'s ':' ')+c.refs.join(', '),reference:'Own subject, refers to claim'+(c.refs.length>1?'s ':' ')+c.refs.join(', ')})[c.kind]+'</span></header><div class="two"><div><div class="hint">Original wording</div><div class="orig">'+hl(c)+'</div></div><div><ol class="els">'+c.els.map(function(e,i){return elCard(c,e,i)}).join('')+'</ol>'+(S.edit==='new'+c.n?'<textarea data-ta placeholder="Type or paste the part’s wording. If it appears in the claim, it will be linked to its source." style="min-height:70px;margin-top:10px"></textarea><div class="acts"><button class="pri" data-addsave="'+c.n+'">Add part</button><button data-cancel>Cancel</button></div>':'<div class="acts"><button data-add="'+c.n+'">'+ic('plus')+' Add a part</button></div>')+'</div></div></div>'});
 h+='<div class="row"><button data-go="1">Back</button><span class="sp"></span><button class="pri" data-go="3">Build the visual claim map</button></div>';$('main').innerHTML=h}

/* graph */
var W=270,HH=36,RH=30;
function layout(){var by={},dm={},ys={},nd=[],md=0,mh=0;S.claims.forEach(function(c){by[c.n]=c});
 function dp(c){if(dm[c.n]!==undefined)return dm[c.n];dm[c.n]=0;var d=0;c.refs.forEach(function(r){if(by[r])d=Math.max(d,dp(by[r])+1)});return dm[c.n]=d}
 S.claims.forEach(function(c){var d=dp(c),h=HH+(S.col[c.n]?0:c.els.length*RH+10),y=ys[d]||0;nd[c.n]={c:c,x:d*(W+70),y:y,h:h};ys[d]=y+h+26;md=Math.max(md,d);mh=Math.max(mh,ys[d])});return{nd:nd,w:(md+1)*(W+70),h:mh}}
function match(e,c){var q=S.q.trim().toLowerCase();return q&&(e.t.toLowerCase().indexOf(q)>-1||('claim '+c.n)===q||e.kind.indexOf(q)>-1)}
function graph(){var L=layout(),g='';L.w;
 S.claims.forEach(function(c){c.refs.forEach(function(r){var a=L.nd[r],b=L.nd[c.n];if(!a)return;var x1=a.x+W,y1=a.y+HH/2,x2=b.x,y2=b.y+HH/2;g+='<path class="edge'+(c.kind==='reference'?' rf':'')+'" d="M'+x1+' '+y1+'C'+(x1+40)+' '+y1+' '+(x2-40)+' '+y2+' '+x2+' '+y2+'"/>'})});
 S.claims.forEach(function(c){var n=L.nd[c.n];g+='<g class="cd" data-cl="'+c.n+'" transform="translate('+n.x+' '+n.y+')"><rect class="c" width="'+W+'" height="'+n.h+'" rx="14"/><path d="M0 14a14 14 0 0114-14h'+(W-28)+'a14 14 0 0114 14v'+(S.col[c.n]?n.h-28+14:HH-14)+'H0z" fill="url(#g)"/><text class="hd" x="14" y="23" style="cursor:pointer">Claim '+c.n+' · '+(c.kind==='independent'?'stands alone':c.kind==='dependent'?'builds on '+c.refs.join(', '):'refers to '+c.refs.join(', '))+'</text><text class="nm" x="'+(W-18)+'" y="23" text-anchor="end">'+(S.col[c.n]?'+':'–')+'</text>';
  if(!S.col[c.n])c.els.forEach(function(e,i){var y=HH+8+i*RH,m=match(e,c),dim=S.q.trim()&&!m;g+='<g class="row k-'+e.kind+(S.sel===e.id?' sel':'')+(dim?' dim':'')+(m?' hit':'')+'" data-el="'+e.id+'"><title>'+esc(e.t)+'</title><rect class="rr" x="8" y="'+y+'" width="'+(W-16)+'" height="'+(RH-4)+'" rx="8"/><circle class="dt" cx="22" cy="'+(y+13)+'" r="9"/><text x="22" y="'+(y+17)+'" text-anchor="middle" style="fill:#fff;font-size:9px;font-weight:800">'+(i+1)+'</text><text x="38" y="'+(y+17)+'">'+esc(e.t.length>33?e.t.slice(0,32)+'…':e.t)+'</text></g>'});g+='</g>'});
 $('vp').innerHTML=g;apply()}
function apply(){var v=$('vp');if(v)v.setAttribute('transform','translate('+S.vw.x+' '+S.vw.y+') scale('+S.vw.k+')')}
function fit(){var L=layout(),b=$('cv').getBoundingClientRect(),k=Math.min(b.width/(L.w+10),b.height/(L.h+40),1.1);S.vw={k:k,x:Math.max(10,(b.width-(L.w-70)*k)/2),y:16};apply()}
function zoom(f,cx,cy){var b=$('cv').getBoundingClientRect();cx=cx===undefined?b.width/2:cx;cy=cy===undefined?b.height/2:cy;var k=Math.max(.25,Math.min(2.5,S.vw.k*f)),r=k/S.vw.k;S.vw.x=cx-(cx-S.vw.x)*r;S.vw.y=cy-(cy-S.vw.y)*r;S.vw.k=k;apply()}
function hier(){return'<ul class="hier t">'+S.claims.filter(function(c){return!c.refs.length}).map(function li(c){var kids=S.claims.filter(function(q){return q.refs.length&&Math.min.apply(null,q.refs)===c.n});return'<li><span class="c">Claim '+c.n+'</span> <span class="hint">'+(c.kind==='independent'?'stands alone':'refers to '+c.refs.join(', '))+'</span>'+c.els.map(function(e,i){return'<button class="e k-'+e.kind+'" data-el="'+e.id+'"><b>'+lab(c,i)+'</b> '+esc(e.t)+'</button>'}).join('')+(kids.length?'<ul class="hier">'+kids.map(li).join('')+'</ul>':'')+'</li>'}).join('')+'</ul>'}
function listv(){var r='';S.claims.forEach(function(c){c.els.forEach(function(e,i){var m=match(e,c);if(S.q.trim()&&!m)return;r+='<tr data-el="'+e.id+'" class="k-'+e.kind+(S.sel===e.id?' sel':'')+'"><td><b>'+lab(c,i)+'</b></td><td><span class="pill">'+KL[e.kind]+'</span></td><td class="o">'+esc(e.t)+'</td></tr>'})});return'<div style="overflow-x:auto"><table><tr><th>#</th><th>Type</th><th>Original wording</th></tr>'+r+'</table></div>'}
function drawView(){var v=$('view');
 if(S.view==='graph'){v.innerHTML='<div class="cv" id="cv"><svg id="svg"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5b5bf0"/><stop offset="1" stop-color="#12b5cb"/></linearGradient></defs><g id="vp"></g></svg></div>';graph();if(!S.fitted){fit();S.fitted=1}wire()}
 else v.innerHTML='<div class="card">'+(S.view==='tree'?hier():listv())+'</div>'}
function wire(){var cv=$('cv'),drag=null;S.moved=false;
 cv.onwheel=function(e){e.preventDefault();var b=cv.getBoundingClientRect();zoom(e.deltaY<0?1.12:.89,e.clientX-b.left,e.clientY-b.top)};
 cv.onpointerdown=function(e){drag={x:e.clientX,y:e.clientY,vx:S.vw.x,vy:S.vw.y};S.moved=false};
 cv.onpointermove=function(e){if(!drag)return;var dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)+Math.abs(dy)>4)S.moved=true;if(S.moved){S.vw.x=drag.vx+dx;S.vw.y=drag.vy+dy;apply()}};
 cv.onpointerup=cv.onpointerleave=function(){drag=null}}
function detail(){var f=find(S.sel),d=$('detail');
 if(!f){d.innerHTML='<div class="card"><h3>Part details</h3><p class="hint">Select a node, a highlighted phrase, or a row to see its original wording, plain-English meaning and relationships.</p></div>';return}
 var c=f.c,e=f.e,inh=[];c.refs.forEach(function(r){var p=S.claims.filter(function(q){return q.n===r})[0];if(p)inh.push('claim '+p.n+' ('+p.els.length+' parts)')});
 var src=e.s>=0?esc(c.text.slice(0,e.s))+'<mark>'+esc(c.text.slice(e.s,e.e))+'</mark>'+esc(c.text.slice(e.e)):esc(c.text)+'<p class="hint">Added manually. No exact source span found in the claim.</p>';
 d.innerHTML='<div class="card k-'+e.kind+'"><span class="num">Part '+lab(c,f.i)+'</span> <span class="pill">'+KL[e.kind]+'</span><h3 style="margin:6px 0">Claim '+c.n+'</h3><div class="hint">Original wording</div><div class="o" style="margin-bottom:8px">'+esc(e.t)+'</div><div class="hint">In plain English</div><p style="margin:2px 0 8px">'+esc(explain(e,c))+'</p><div class="hint">Where it comes from</div><div class="o" style="font-size:.88rem;margin-bottom:8px">'+src+'</div><div class="hint">Relationships</div><p style="margin:2px 0">'+(inh.length?'Builds on '+inh.join(', ')+'. Those claims’ parts also apply.':'Stands alone.')+' '+(S.claims.filter(function(q){return q.refs.indexOf(c.n)>-1}).length?'Referred to by claim'+(S.claims.filter(function(q){return q.refs.indexOf(c.n)>-1}).length>1?'s ':' ')+S.claims.filter(function(q){return q.refs.indexOf(c.n)>-1}).map(function(q){return q.n}).join(', ')+'.':'')+'</p><p class="hint">Relationships between parts are shown only where the claim wording states them.</p><div class="acts"><button data-go2="'+e.id+'">'+ic('edit')+' Edit in Claim Understanding</button></div></div>'}
function s3(){S.fitted=0;$('main').innerHTML='<div class="tb"><div class="seg" id="seg">'+[['graph','graph','Blueprint'],['tree','tree','Hierarchy'],['list','list','List']].map(function(v){return'<button data-v="'+v[0]+'" class="'+(S.view===v[0]?'on':'')+'">'+ic(v[1])+' '+v[2]+'</button>'}).join('')+'</div><input type="text" id="q" placeholder="Search parts or claim 3…" value="'+esc(S.q)+'" aria-label="Search">'+
 '<span class="sp"></span><span id="gt" style="display:'+(S.view==='graph'?'flex':'none')+';gap:6px"><button data-z="1.25" aria-label="Zoom in">'+ic('plus')+'</button><button data-z=".8" aria-label="Zoom out">'+ic('minus')+'</button><button data-fit aria-label="Fit to screen">'+ic('fit')+'</button><button data-all="0">Expand all</button><button data-all="1">Collapse all</button></span></div><div class="grid3"><div id="view"></div><aside class="det" id="detail"></aside></div><p class="hint">Drag to pan, scroll or use + / − to zoom, click a claim header to collapse it. Dashed lines mean a claim with its own subject that refers to another claim.</p><div class="row"><button data-go="2">Back</button><span class="sp"></span><button class="pri" data-go="4">Compare my product</button></div>';
 drawView();detail()}
function hint(e){var w={},d=S.desc.toLowerCase(),r=[];(e.t.toLowerCase().match(/[a-z][a-z-]{4,}/g)||[]).forEach(function(x){if(!w[x]&&!/^(wherein|comprising|having|between|within|configured|including|claim|thereof|therein)$/.test(x)){w[x]=1;if(d.indexOf(x)>-1)r.push(x)}});return r.slice(0,4)}
function s4(){var h='<div class="card"><h2>Product Comparison</h2><p class="hint">Describe your own product, then mark each part of the claims as present, absent or unsure. Hints only show words that appear in both your description and the claim. They are not a conclusion.</p><div style="display:grid;gap:10px;margin-top:10px"><input type="text" id="pn" placeholder="Your product name" value="'+esc(S.name)+'"><textarea id="pd" style="min-height:110px" placeholder="Describe your product: what it is made of, how the parts are arranged, key measurements, how it works.">'+esc(S.desc)+'</textarea></div></div><div style="height:14px"></div>';
 S.claims.forEach(function(c){h+='<div class="card cl"><h3>Claim '+c.n+'</h3><div style="margin-top:10px">'+c.els.map(function(e,i){var m=S.marks[e.id]||'',ht=S.desc?hint(e):[];return'<div class="cmp k-'+e.kind+'"><div><span class="num">'+lab(c,i)+'</span> <span class="pill">'+KL[e.kind]+'</span><div class="o">'+esc(e.t)+'</div><div class="x">'+esc(explain(e,c))+'</div>'+(ht.length?'<div class="hint">Your description mentions: '+esc(ht.join(', '))+'</div>':'')+'</div><div class="seg3">'+[['p','Present','Present in my product'],['a','Absent','Not in my product'],['u','Unsure','Not sure']].map(function(b){return'<button class="'+b[0]+(m===b[0]?' on':'')+'" data-m="'+e.id+':'+b[0]+'">'+b[2]+'</button>'}).join('')+'</div><input type="text" data-note="'+e.id+'" placeholder="Your note (optional)" value="'+esc(S.notes[e.id]||'')+'"></div>'}).join('')+'</div></div>'});
 $('main').innerHTML=h+'<div class="row"><button data-go="3">Back</button><span class="sp"></span><button class="pri" data-go="5">Create final report</button></div>'}
function sheet(){var L=['PATENTLENS REPORT','Product: '+(S.name||'(not named)'),'Date: '+new Date().toLocaleDateString(),'For learning and planning only. Not legal advice.','','QUESTIONS FOR A PATENT AGENT','- Is this patent in force, and what is its current status in the country that matters to me?','- How did the patent office process change what the claims cover?','- Do other rights (designs, other patents, trade secrets) matter for my product?',''];
 S.claims.forEach(function(c){var q=[];c.els.forEach(function(e,i){var m=S.marks[e.id],n=S.notes[e.id]?' (my note: '+S.notes[e.id]+')':'';if(m==='p')q.push('- '+lab(c,i)+' My product has “'+e.t+'”'+n+'. How broadly or narrowly is this wording read here?');if(m==='a')q.push('- '+lab(c,i)+' My product lacks “'+e.t+'”'+n+'. Could an alternative or equivalent still count?');if(m==='u')q.push('- '+lab(c,i)+' I am unsure about “'+e.t+'”'+n+'. Where does the patent explain it?')});if(q.length){L.push('Claim '+c.n);L=L.concat(q);L.push('')}});
 L.push('ORIGINAL CLAIMS');S.claims.forEach(function(c){L.push(c.n+'. '+c.text)});return L.join('\n')}
function s5(){var t=0,p=0,a=0,u=0;S.claims.forEach(function(c){c.els.forEach(function(e){t++;var m=S.marks[e.id];if(m==='p')p++;else if(m==='a')a++;else if(m==='u')u++})});
 var h='<div class="card"><h2>Final Report'+(S.name?': '+esc(S.name):'')+'</h2><p class="hint">Your own checklist against the claim wording. It is not a legal conclusion about anything.</p><div class="stats"><div><b>'+S.claims.length+'</b><br>claims</div><div><b>'+t+'</b><br>parts</div><div><b>'+p+'</b><br>marked present</div><div><b>'+a+'</b><br>marked absent</div><div><b>'+u+'</b><br>unsure</div><div><b>'+(t-p-a-u)+'</b><br>unanswered</div></div>';
 S.claims.forEach(function(c){var n=c.els.filter(function(e){return S.marks[e.id]==='p'}).length;h+='<p style="margin:10px 0 4px"><b>Claim '+c.n+'</b> <span class="hint">'+n+' of '+c.els.length+' parts marked present</span></p><div class="bar"><i style="width:'+Math.round(n/c.els.length*100)+'%"></i></div>'});
 h+='</div><div style="height:14px"></div><div class="card"><h3>Questions and original claims</h3><pre style="white-space:pre-wrap;font:.88rem/1.6 Manrope,sans-serif;margin:10px 0 0" id="rep">'+esc(sheet())+'</pre><div class="row"><button class="pri" data-act="copy">'+ic('copy')+' Copy report</button><button data-act="print">'+ic('print')+' Print or save as PDF</button><span class="sp"></span><button data-go="4">Back to edit</button></div></div>';$('main').innerHTML=h}

/* ---------- events ---------- */
function saveEl(id,txt,cn){txt=txt.trim();if(!txt)return;
 if(id){var f=find(id);f.e.t=txt;f.e.ed=txt!==f.e.o;f.e.kind=classify(txt,f.c,f.i===0&&f.c.kind!=='dependent')}
 else{var c=S.claims.filter(function(q){return q.n===cn})[0],i=c.text.indexOf(txt);c.els.push({id:'e'+(++S.eid),s:i,e:i>-1?i+txt.length:-1,t:txt,o:txt,kind:classify(txt,c,false),ed:i<0});}
 S.edit=null}
document.addEventListener('click',function(ev){var b=ev.target.closest('button'),t=ev.target,d,x;
 if(S.moved&&t.closest('.cv')){S.moved=false;return}
 if(b&&!b.disabled){d=b.dataset;
  if(d.go)return go(+d.go);
  if(d.tab){S.tab=d.tab;S.msg='';return render()}
  if(b.id==='reset'){S.claims=[];S.src='';S.link='';S.name='';S.desc='';S.msg='';S.pv=null;S.pvState='idle';return go(1)}
  if(d.act==='analyse')return analyse();
  if(d.act==='fetch')return fetchPatent();
  if(d.act==='analysepv')return analysePv();
  if(d.rm!==undefined){S.pv.claims.splice(+d.rm,1);return render()}
  if(d.addclaim!==undefined){var cs=S.pv.claims;cs.push({n:cs.length?cs[cs.length-1].n+1:1,text:''});return render()}
  if(d.dismiss!==undefined){S.pvState='idle';S.pv=null;return render()}
  if(d.act==='copy'){var tx=sheet();try{navigator.clipboard.writeText(tx).then(function(){toast('Report copied')},function(){toast('Select the text and copy it')})}catch(e){toast('Select the text and copy it')}return}
  if(d.act==='print')return window.print();
  if(d.edit){S.edit=d.edit;S.sel=d.edit;return render()}
  if(d.add){S.edit='new'+d.add;return render()}
  if(d.cancel!==undefined){S.edit=null;return render()}
  if(d.save){saveEl(d.save,document.querySelector('[data-ta]').value);return render()}
  if(d.addsave){saveEl(null,document.querySelector('[data-ta]').value,+d.addsave);return render()}
  if(d.reset){var f=find(d.reset);f.e.t=f.e.o;f.e.ed=false;f.e.kind=classify(f.e.t,f.c,f.i===0&&f.c.kind!=='dependent');S.edit=null;return render()}
  if(d.del){var f2=find(d.del);f2.c.els.splice(f2.i,1);if(S.sel===d.del)S.sel=null;return render()}
  if(d.go2){S.sel=d.go2;S.edit=d.go2;return go(2)}
  if(d.v){S.view=d.v;S.fitted=0;return s3()}
  if(d.z)return zoom(+d.z);
  if(d.fit!==undefined)return fit();
  if(d.all!==undefined){S.claims.forEach(function(c){S.col[c.n]=d.all==='1'});return graph()}
  if(d.m){x=d.m.split(':');S.marks[x[0]]=S.marks[x[0]]===x[1]?'':x[1];return render()}}
 var el=t.closest('[data-el]');if(el){S.sel=el.dataset.el;if(S.stage===2)return render();if(S.view==='graph')graph();else drawView();return detail()}
 var cl=t.closest('[data-cl]');if(cl){S.col[cl.dataset.cl]=!S.col[cl.dataset.cl];graph()}});
document.addEventListener('input',function(e){var t=e.target;
 if(t.id==='q'){S.q=t.value;drawView()}
 else if(t.id==='pn')S.name=t.value;else if(t.dataset.note)S.notes[t.dataset.note]=t.value;else if(t.id==='txt')S.src=t.value;else if(t.id==='num')S.link=t.value});
document.addEventListener('change',function(e){if(e.target.id==='pd'){S.desc=e.target.value;render()}});
window.addEventListener('resize',function(){if(S.stage===3&&S.view==='graph')fit()});

/* ---------- automatic retrieval by patent number or URL ---------- */
S.pv=null;S.pvState='idle';S.pvErr=null;S.ldt='';
var ERRT={EMPTY:['Enter a patent number or link','Type a publication number such as US20240012345A1, or paste a Google Patents link.'],INVALID_NUMBER:['Invalid patent number','That does not look like a publication number. Try a format like US7654321B2, US20240012345A1, EP1234567B1 or WO2020123456A1.'],UNSUPPORTED_URL:['Unsupported link','Only Google Patents links are supported, for example https://patents.google.com/patent/US7654321B2/en. You can also type the publication number.'],NOT_FOUND:['Patent record not found','No record was found for that number. Check the digits and kind code (A1, B2…), or try it without the kind code.'],NO_CLAIMS:['No claims found','The record was found, but its claims could not be extracted.'],BLOCKED:['Source is limiting requests','The patent source is temporarily refusing automated requests. Wait a minute and try again.'],TIMEOUT:['The source took too long','The patent source did not answer in time. Please try again.'],UPSTREAM:['Could not reach the patent source','The server could not retrieve the record right now. Try again later.'],RATE:['Too many requests','Please wait a minute and try again.'],NETWORK:['PatentLens server not reachable','Automatic retrieval needs the PatentLens server. Start it with “node server.js” and open http://localhost:3000, or use one of the options below.']};
function checkInput(v){v=v.trim();if(!v)return'EMPTY';
 if(/^https?:\/\//i.test(v)){try{var u=new URL(v);if(u.hostname!=='patents.google.com'||!/^\/patent\/[A-Za-z0-9]+/.test(u.pathname))return'UNSUPPORTED_URL'}catch(e){return'UNSUPPORTED_URL'}return''}
 return/^[A-Za-z]{2}\d{5,15}([A-Za-z]\d?)?$/.test(v.replace(/[\s,\/.\-]/g,''))?'':'INVALID_NUMBER'}
function kindOf(b,n){var f=refsOf(b,n);return!f.r.length?['independent',[]]:[/^an?\s/i.test(b)&&/\b(comprising|comprises|including|consisting|having)\b/i.test(b.slice(0,f.first))?'reference':'dependent',f.r]}
function linkTab(){var h='<div class="lk"><div class="lkrow"><input type="text" id="num" placeholder="Patent number (US20240012345A1) or Google Patents link" value="'+esc(S.link)+'" autocomplete="off" aria-label="Patent number or link"><button class="pri" data-act="fetch"'+(S.pvState==='loading'?' disabled':'')+'>'+ic('search')+' Fetch claims</button></div><p class="hint">Paste a publication number such as US7654321B2, US20240012345A1 or EP1234567B1, or a Google Patents link. The claims are retrieved for you.</p>';
 if(S.pvState==='loading')h+='<div class="ld" role="status"><div class="spin"></div><div><b>Retrieving patent…</b><div class="hint" id="ldt">'+esc(S.ldt)+'</div></div></div><div class="sk"></div><div class="sk s2"></div>';
 else if(S.pvState==='error'){var e=ERRT[S.pvErr.code]||ERRT.UPSTREAM;h+='<div class="errc" role="alert"><b>'+esc(S.pvErr.title||e[0])+'</b><p>'+esc(S.pvErr.message||e[1])+'</p><div class="row"><button data-tab="paste">'+ic('paste')+' Paste claims manually</button><button data-tab="upload">'+ic('upload')+' Upload PDF or DOCX</button></div></div>'}
 else if(S.pvState==='ok')h+=preview();
 return h+'</div>'}
function preview(){var p=S.pv,ind=0,dep=0;p.claims.forEach(function(c){kindOf(c.text,c.n)[0]==='dependent'?dep++:ind++});
 var h='<div class="pvh"><div class="pvt"><span class="pill k-component">'+esc(p.number)+'</span><h3>'+esc(p.title||'Untitled record')+'</h3></div><div class="pvs"><span><b>'+p.claims.length+'</b> claims</span><span><b>'+ind+'</b> independent</span><span><b>'+dep+'</b> dependent</span>'+(p.url?'<a href="'+esc(p.url)+'" target="_blank" rel="noopener noreferrer">'+esc(p.source||'Source')+' '+ic('out')+'</a>':'')+'</div>'+(p.abstract?'<details><summary>Abstract</summary><p class="abs">'+esc(p.abstract)+'</p></details>':'<p class="hint">No abstract available for this record.</p>')+'</div>';
 h+='<h3 style="margin:14px 0 4px">Review the extracted claims</h3><p class="hint">Edit any claim, remove ones you do not need, or add a missing claim. Only what is shown here is analysed.</p>';
 p.claims.forEach(function(c,i){var k=kindOf(c.text,c.n),lbl=k[0]==='dependent'?'Dependent · builds on '+k[1].join(', '):k[0]==='reference'?'Independent · refers to claim '+k[1].join(', '):'Independent',cls=k[0]==='dependent'?'k-relation':k[0]==='reference'?'k-range':'k-component';
  h+='<div class="cc '+cls+'"><div class="cch"><b>Claim '+c.n+'</b><span class="pill">'+lbl+'</span><span class="sp"></span><button data-rm="'+i+'" aria-label="Remove claim '+c.n+'">'+ic('trash')+'</button></div><textarea data-ct="'+i+'" rows="'+Math.min(9,Math.ceil(c.text.length/85)+1)+'" aria-label="Claim '+c.n+' text">'+esc(c.text)+'</textarea></div>'});
 return h+'<div class="row"><button data-addclaim>'+ic('plus')+' Add a claim</button><span class="sp"></span><button data-dismiss>Clear</button><button class="pri big" data-act="analysepv">Analyse Extracted Claims</button></div>'}
async function fetchPatent(){var v=($('num')?$('num').value:S.link).trim();S.link=v;var bad=checkInput(v);
 if(bad){S.pvState='error';S.pvErr={code:bad};return render()}
 S.pvState='loading';S.ldt='Contacting the PatentLens server…';render();
 var setL=function(m){S.ldt=m;if($('ldt'))$('ldt').textContent=m},t1=setTimeout(function(){setL('Reading the patent record…')},1500),t2=setTimeout(function(){setL('Extracting and numbering the claims…')},4500);
 try{var ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},30000),r=await fetch('/api/patent?q='+encodeURIComponent(v),{signal:ctl.signal});clearTimeout(to);
  var j=await r.json();if(j&&j.ok){S.pv=j;S.pvState='ok'}else{S.pvState='error';S.pvErr=j&&j.code?j:{code:'UPSTREAM'}}}
 catch(e){S.pvState='error';S.pvErr={code:e.name==='AbortError'?'TIMEOUT':'NETWORK'}}
 clearTimeout(t1);clearTimeout(t2);render()}
function analysePv(){var cs=S.pv.claims.filter(function(c){return c.text.trim()});
 if(!cs.length){S.msg='Add at least one claim before analysing.';return render()}
 S.src=cs.map(function(c){return c.n+'. '+c.text.trim().replace(/\s+/g,' ')}).join('\n');analyse(true)}
document.addEventListener('keydown',function(e){if(e.target.id==='num'&&e.key==='Enter')fetchPatent()});
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.ct!==undefined&&S.pv)S.pv.claims[+t.dataset.ct].text=t.value});
document.addEventListener('change',function(e){var t=e.target;if(t.dataset&&t.dataset.ct!==undefined)render()});
render();
