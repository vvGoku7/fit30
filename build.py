"""Build the offline HTML from the mobile templates with Python's standard library."""
import base64,json,re
from pathlib import Path
from html.parser import HTMLParser
from types import SimpleNamespace
root=Path(__file__).resolve().parent
src=root/'src'
def read(name):return (src/name).read_text()
class Tree(HTMLParser):
 def __init__(self):
  super().__init__()
  self.stack=[SimpleNamespace(children=[])]
 def handle_starttag(self,tag,attrs):
  node=SimpleNamespace(tag=tag,attrs=dict(attrs),children=[])
  self.stack[-1].children.append(node)
  self.stack.append(node)
 def handle_endtag(self,tag):
  assert self.stack.pop().tag==tag
 def handle_data(self,data):
  if data.strip():self.stack[-1].children.append(data)
def expand(s):
 return re.sub(r'{{(.*?)}}',lambda m:'${esc('+m[1]+')}',s)
def compile_node(node):
 if isinstance(node,str):return expand(node)
 a=node.attrs
 tag={'view':'div','text':'span','scroll-view':'div','image':'img','block':''}.get(node.tag,node.tag)
 attrs=''
 for name,value in a.items():
  if name in ('class','style','value','type','placeholder','aria-label') or name.startswith('data-'):
   if value=='digit':value='number'
   attrs+=' '+name+'="'+expand(value)+'"'
  if name=='src':attrs+=' src="${images[`'+expand(value)+'`]}" alt=""'
  if name=='disabled':attrs+=' ${'+value[2:-2]+'?"disabled":""}'
  if name in ('bindtap','catchtap') and value!='copyRecipe':
   attrs+=' data-act="'+value+'"'
   if tag!='button' and value!='noop':attrs+=' tabindex="0" role="button"'
  if name=='bindinput':attrs+=' data-find="'+value+'"'
  if name=='bindblur':attrs+=' step="any"'
 body=''.join(map(compile_node,node.children))
 if a.get('bindtap')=='copyRecipe':
  tag='a'
  attrs+=' target="_blank" rel="noopener noreferrer" href="${item.'+a['data-kind']+'}"'
  body='▶ 抖音视频' if a['data-kind']=='video' else '图文食谱'
 if tag=='picker':
  label=expand(node.children[0].children[0])
  if a['mode']=='date':
   body=label+'<input type="date" min="1900-02-01" max="9999-11-30" '+attrs+'>'
  else:
   body=label+'<select data-k="${item.key}">${item.opts.map((opt,n)=>`<option value="${n}" ${item.n===n?"selected":""}>${opt}</option>`).join("")}</select>'
  tag='label';attrs=' class="row field"'
 html=('<'+tag+attrs+'>' if tag else '')+body+('</'+tag+'>' if tag and tag not in ('input','img') else '')
 if 'tt:if' in a:html='${'+a['tt:if'][2:-2]+'?`'+html+'`:""}'
 if 'tt:for' in a:html='${'+a['tt:for'][2:-2]+'.map(('+a.get('tt:for-item','item')+',index)=>`'+html+'`).join("")}'
 return html
t=Tree()
template=read('pages/index.ttml')
for cond in ('tab===3','!showMacros','!all'):template=template.replace('tt:else','tt:if="{{'+cond+'}}"',1)
t.feed(template)
assert len(t.stack)==1
markup=''.join(map(compile_node,t.stack[0].children))
css=read('pages/index.ttss').replace('page{','body{').replace('image','img').replace(' view{',' div{')
css=re.sub(r'\btext(?=[,{])','span',css)
css=re.sub(r'([\d.]+)rpx',lambda m:str(float(m[1])/100)+'rem',css)
images={'/'+p.relative_to(src).as_posix():'data:image/png;base64,'+base64.b64encode(p.read_bytes()).decode() for p in sorted(src.rglob('*.png'))}
js='const images='+json.dumps(images)+';\nconst modules={};const require=name=>modules[name.split("/").pop()];\n'
for name in ('extra','recipes','logic'):
 js+='modules["'+name+'"]=(()=>{const module={};\n'+read(name+'.js')+'\nreturn module.exports})();\n'
js+=read('web.js').replace('/*MARKUP*/',markup)+'\n;(()=>{\n'+read('pages/index.js')+'\n})();\napp.onLoad();'
(root/'index.html').write_text("""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#faf9f1"><title>减脂大决战 · 30 天计划</title><style>"""+css+read('web.css')+'</style><body><main></main><aside role="status"></aside><script>'+js+'</script></body></html>')
