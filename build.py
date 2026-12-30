from pathlib import Path
import base64,json
root=Path(__file__).resolve().parent
def read(file):
    return (root/file).read_text(encoding="utf-8-sig")
def uri(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
assets=root/'assets'
art={p.stem:uri(p,'image/svg+xml') for p in sorted((assets/'art').glob('*.svg'))}
files=['room'+i+'.webp' for i in ['12','14','15','16','17','06','07']]+['room09.jpg','room12storeLevelMap.jpg','room06storeLevelMap.jpg','aerial.webp','room09storeLevelMap.jpg','rose1.jpg']
media=[uri(assets/f,'image/jpeg' if f.endswith('jpg') else 'image/webp') for f in files]
papers=json.loads(read('src/papers.json'))
assert len({p['id'] for p in papers})==len(papers)
html=read('src/index.html')
for key,value in {'CSS':read('src/base.css'),'IC':read('src/icons.js'),'ART':json.dumps(art),'MEDIA':json.dumps(media),'THREE':'/*'+read('vendor/LICENSE')+'*/\n'+read('vendor/three.min.js'),'DATA':json.dumps(papers,ensure_ascii=False).replace('<',r'\u003c')}.items():
    assert html.count('__'+key+'__')==1
    html=html.replace('__'+key+'__',value)
(root/'docs/index.html').write_bytes(html.encode('utf8'))
print(len(papers),'papers')
