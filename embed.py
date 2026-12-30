"""Regenerate the 2D layout and neighbors with a local Qwen3-Embedding-0.6B Q8_0 server."""
from pathlib import Path
import json, hashlib, os
import numpy as np
import requests
from sklearn.manifold import TSNE
from threadpoolctl import threadpool_limits
from layout import separate
root=Path(__file__).resolve().parent
papers=json.loads((root/'src/papers.json').read_text(encoding='utf8'))
ids=[x['id'] for x in papers]
inputs=[x['title'].strip()+('\n'+x['abs'].strip() if x.get('translation') else '') for x in papers]
digest=hashlib.sha256(json.dumps(inputs,ensure_ascii=False).encode()).hexdigest()
vectors=[]
for i in range(0,len(inputs),12):
 batch=inputs[i:i+12]
 response=requests.post('http://127.0.0.1:18744/v1/embeddings',json={'input':batch},timeout=120)
 response.raise_for_status()
 rows=sorted(response.json()['data'],key=lambda x:x['index'])
 assert [r['index'] for r in rows]==list(range(len(batch)))
 vectors.extend(r['embedding'] for r in rows)
 if i%120==0: print(i,flush=True)
v=np.array(vectors,dtype=np.float32)
assert v.shape==(len(papers),1024)
v/=np.linalg.norm(v,axis=1,keepdims=True)
assert np.isfinite(v).all()
with threadpool_limits(limits=3):
 sim=v@v.T
 np.fill_diagonal(sim,-np.inf)
 near=np.argsort(-sim,axis=1,kind='stable')[:,:5]
 xy=TSNE(n_components=2,perplexity=28,metric='euclidean',random_state=27,init='pca',max_iter=1300,n_jobs=3).fit_transform(v)
assert np.isfinite(xy).all()
xy-=xy.mean(axis=0)
xy,clusters=separate(v,xy)
result={pid:[*map(lambda a:round(float(a),4),xy[i]),[[ids[j],round(float(sim[i,j]),6)] for j in near[i]]] for i,pid in enumerate(ids)}
for i,pid in enumerate(ids):
 seen=set(map(str.strip,papers[i]['authors'].split(',')))
 authors=[]
 for j in np.argsort(-sim[i],kind='stable'):
  for name in map(str.strip,papers[j]['authors'].split(',')):
   if name and name not in seen:
    authors.append([name,ids[j],round(float(sim[i,j]),6)])
    seen.add(name)
  if len(authors)>=5:break
 result[pid].append(authors[:5])
(root/'src/neighbors.json').write_text(json.dumps({'hash':digest,'authors':hashlib.sha256(json.dumps([x['authors'] for x in papers],ensure_ascii=False).encode()).hexdigest(),'points':result},ensure_ascii=False,separators=(',',':')).replace(']]],"',']]],\n"'),encoding='utf8')
if os.getenv('KROC_EXPORT'):
 np.savez_compressed(os.environ['KROC_EXPORT'],ids=ids,embeddings=v,coordinates=xy,cluster=clusters,neighbors=np.array(ids)[near],cosine=np.take_along_axis(sim,near,axis=1),has_abstract=[bool(x.get('translation')) for x in papers])
