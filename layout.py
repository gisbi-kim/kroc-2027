"""Use the cosine-neighbor graph to separate communities for display only."""
import random
import igraph
import numpy as np
from scipy.spatial import cKDTree
from sklearn.manifold import TSNE
from threadpoolctl import threadpool_limits

def separate(vectors,initial):
    with threadpool_limits(limits=3):
        v=vectors.astype('float64')
        sim=v@v.T
        np.fill_diagonal(sim,-np.inf)
        order=np.argsort(-sim,axis=1,kind='stable')
        a=np.repeat(np.arange(len(v)),12)
        b=order[:,:12].ravel()
        weights=np.exp((sim[a,b]-sim[a,order[a,0]])/.075)
        graph=igraph.Graph(len(v),list(zip(a.tolist(),b.tolist())),directed=False)
        igraph.set_random_number_generator(random.Random(27))
        try:
            groups=np.array(graph.community_leiden(objective_function='modularity',
                weights=weights.tolist(),resolution=1.3,n_iterations=8).membership)
        finally:
            igraph.set_random_number_generator(None)
        dist=1-sim
        np.fill_diagonal(dist,0)
        dist=np.sqrt(np.maximum(dist,0)*(1+.18*(groups[:,None]!=groups[None,:])))
        q=TSNE(metric='precomputed',init=initial.copy(),random_state=27,
            perplexity=17,max_iter=1100,early_exaggeration=2,n_jobs=3).fit_transform(dist).astype(float)
        q-=q.mean(axis=0)
        # Align the longest axis with the horizontal dimension of the plot.
        q=q@np.linalg.svd(q,full_matrices=False)[2].T
        q-=(q.min(0)+q.max(0))/2
        q*=255/abs(q).max()
        # Relax collisions locally, without changing the similarity scores.
        gap=7.8
        for _ in range(130):
            pairs=cKDTree(q).query_pairs(gap,output_type='ndarray')
            if not len(pairs):break
            i,j=pairs.T
            u=q[i]-q[j]
            norm=np.linalg.norm(u,axis=1,keepdims=True)
            delta=.34*u*(gap/np.maximum(norm,1e-9)-1)
            np.add.at(q,i,delta)
            np.add.at(q,j,-delta)
        q-=(q.min(0)+q.max(0))/2
        q*=45/abs(q).max()
        return q,groups
