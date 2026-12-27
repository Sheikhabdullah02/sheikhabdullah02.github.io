"""Makes public/models/brain-*.bin, the brain on the website. Only needed to change that model.

Shape:   Colin 27 average brain (MNI), see public/models/BRAIN-LICENSE.txt
Regions: CerebrA atlas (Manera et al., 2020, CC0), used only to tell cerebrum, cerebellum and brainstem apart

pip install numpy scipy nibabel scikit-image fast-simplification
cd /tmp && T=https://templateflow.s3.amazonaws.com
curl -o colin-t1.nii.gz $T/tpl-MNIColin27/tpl-MNIColin27_res-1_T1w.nii.gz
curl -o cerebra.nii.gz $T/tpl-MNI152NLin2009cSym/tpl-MNI152NLin2009cSym_res-1_atlas-CerebrA_dseg.nii.gz
python brain.py
"""
import gzip, struct, numpy as np, nibabel as nib
from scipy import ndimage as nd
from scipy.spatial import cKDTree
from skimage import measure, segmentation
import fast_simplification as fs
TH,FACES,MARGIN=2.7e6,160000,1.6   # brightness of the surface, first triangle count, margin in mm
t=nib.load('colin-t1.nii.gz').get_fdata().astype('f4'); 
L=np.asarray(nib.load('cerebra.nii.gz').dataobj).astype(int)[6:187,6:223,6:187]
hind=np.isin(L,[2,20,39,46,50,53,71,90,97,101,11,62]); fore=(L>0)&~hind
mk=np.zeros(L.shape,int); mk[nd.binary_erosion(fore,iterations=3)]=1; mk[nd.binary_erosion(hind,iterations=3)]=2
# What counts as brain: the labelled regions, closed over the white matter, plus a small margin.
def solid3(a,r):
    a=np.pad(a,12); a=nd.distance_transform_edt(~a)<=r; a=nd.distance_transform_edt(a)>r
    a=nd.binary_fill_holes(a)
    for ax in range(3):
        for i in range(a.shape[ax]):
            sl=[slice(None)]*3; sl[ax]=i; a[tuple(sl)]=nd.binary_fill_holes(a[tuple(sl)])
    return a[12:-12,12:-12,12:-12]
x=np.arange(181)[:,None,None]-90
region=solid3(fore&(x>0),4)|solid3(fore&(x<0),4)|solid3(np.isin(L,[11,62]),2)|solid3(hind&~np.isin(L,[11,62]),3)
out=nd.distance_transform_edt(~region)
lab=segmentation.watershed(-nd.gaussian_filter(t,.6),mk,mask=out<=MARGIN+2)
soft=np.clip(MARGIN+.8-out,0,1); v=t*soft
Z=1.6
def surf(mask,faces,cut=None,TH=TH):
    f=nd.gaussian_filter(mask.astype('f4'),.45)*v if cut is None else mask*v
    solid=f>TH; c,n=nd.label(solid); big=np.argmax(np.bincount(c.ravel())[1:])+1
    f=np.where(nd.binary_dilation(c==big,iterations=1),f,np.minimum(f,TH*.55))
    # close inner holes that nobody can see
    hole=nd.binary_fill_holes(c==big)&~(c==big); f=np.where(hole,TH*1.5,f)
    f=np.pad(f,3); u=nd.gaussian_filter(nd.zoom(f,Z,order=3),.75)
    p,q,_,_=measure.marching_cubes(u,TH); p=p*((np.array(f.shape)-1)/(np.array(u.shape)-1))-3
    # keep the largest shell
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    e=np.r_[q[:,:2],q[:,1:]]; _,cc=connected_components(coo_matrix((np.ones(len(e)),e.T),(len(p),)*2),False)
    keep=cc==np.argmax(np.bincount(cc)); ix=np.cumsum(keep)-1; q=ix[q[keep[q[:,0]]]]; p=p[keep]
    A=coo_matrix((np.ones(len(q)*6),(np.r_[q[:,0],q[:,1],q[:,2],q[:,1],q[:,2],q[:,0]],np.r_[q[:,1],q[:,2],q[:,0],q[:,0],q[:,1],q[:,2]])),(len(p),)*2).tocsr(); A.data[:]=1; d=np.asarray(A.sum(1)).ravel()[:,None]
    for i in range(6):
        for k in (.5,-.53): p=p+k*(A@p/d-p)
    def normals(p,q):
        n=np.zeros_like(p); fn=np.cross(p[q[:,1]]-p[q[:,0]],p[q[:,2]]-p[q[:,0]])
        for i in range(3): np.add.at(n,q[:,i],fn)
        return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
    n=normals(p,q)
    # out = pointing to lower intensity
    s=nd.map_coordinates(f,(p+3+n*1.5).T,order=1)-nd.map_coordinates(f,(p+3-n*1.5).T,order=1)
    if np.median(s)>0: q=q[:,::-1]; n=-n
    # openness: how much of the space around a point is empty, at two sizes
    occ=np.pad((v*mask>TH).astype('f4'),3); a=sum(w*nd.map_coordinates(nd.gaussian_filter(occ,r),(p+3+n*r*.8).T,order=1) for r,w in ((1.6,.5),(4.5,.5)))
    P,Q=fs.simplify(p.astype('f4'),q.astype('i4'),target_count=faces,agg=4)
    N0=normals(P,Q); dist,j=cKDTree(p).query(P,k=6)
    al=(n[j]*N0[:,None]).sum(2)>.2; w=al/(dist+.15); w[~al.any(1)]=1
    N=(n[j]*w[...,None]).sum(1); N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); O=(a[j]*w).sum(1)/w.sum(1)
    return P-[90,126,72],N,O,Q
R,Lf=(lab==1)&(x>0),(lab==1)&(x<0)
parts=[surf(R,int(FACES*.39),1),surf(Lf,int(FACES*.39),1),surf(lab==2,int(FACES*.22),TH=TH*1.12)]
for faces,out in ((80000,'brain-wide.bin'),(40000,'brain-phone.bin')):
    total=sum(len(part[3]) for part in parts); blob=[]
    planes=lambda a: np.ascontiguousarray(a).view('u1').reshape(len(a),-1).T.tobytes()
    for i in range(3):
        p,n,o,q=parts[i]
        P,Q=fs.simplify(p.astype('f4'),q.astype('i4'),target_count=int(faces*len(q)/total),agg=6)
        fn=np.cross(P[Q[:,1]]-P[Q[:,0]],P[Q[:,2]]-P[Q[:,0]]); g=np.zeros_like(P)
        for a in range(3): np.add.at(g,Q[:,a],fn)
        d,j=cKDTree(p).query(P,k=6); w=((n[j]*g[:,None]).sum(2)>0)/(d+.2); w[w.sum(1)==0]=1
        N=(n[j]*w[...,None]).sum(1); N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9; O=(o[j]*w).sum(1)/w.sum(1)
        # neighbours next to each other, so the numbers stay small
        c=((P[Q].mean(1)-P.min(0))/(np.ptp(P,axis=0).max())*1023).astype('u8'); key=np.zeros(len(c),'u8')
        for b in range(10):
            for a in range(3): key|=((c[:,a]>>np.uint64(b))&np.uint64(1))<<np.uint64(3*b+a)
        Q=Q[np.argsort(key)]; flat=Q.ravel(); u,first=np.unique(flat,return_index=True); order=u[np.argsort(first)]; new=np.zeros(len(P),int); new[order]=np.arange(len(order)); f=new[flat]
        P,N,O=P[order],N[order],O[order]; assert len(P)<65536
        high=np.maximum.accumulate(np.r_[-1,f[:-1]])+1; de=(high-f).astype('<u2')
        pos=np.round(P*200).astype('i4'); dp=np.diff(pos,axis=0,prepend=0).astype('<i2')
        blob+= [struct.pack('<II',len(P),len(f)),planes(dp),planes(np.round(N*127).astype('i1')),np.clip(O*255,0,255).astype('u1').tobytes(),planes(de)]
    b=gzip.compress(b''.join(blob),9,mtime=0); open(out,'wb').write(b); print(out,len(b))
