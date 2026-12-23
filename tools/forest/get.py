import json,sys,os,subprocess,concurrent.futures as cf
H=['-A','asset-fetch/1.0']
def curl(u,o):
    if os.path.exists(o) and os.path.getsize(o)>0:return
    os.makedirs(os.path.dirname(o),exist_ok=True);subprocess.run(['curl','-sfL',*H,'--retry','3',u,'-o',o],check=True)
def files(a):
    f=f'files/{a}.json'
    curl(f'https://api.polyhaven.com/files/{a}',f);return json.load(open(f))
def model(a,res):
    g=files(a)['gltf'][res]['gltf'];jobs=[(g['url'],f'm/{a}/{a}.gltf')]+[(v['url'],f'm/{a}/{k}') for k,v in g['include'].items()]
    return jobs
def tex(a,res):
    d=files(a);j=[]
    for k in ('Diffuse','nor_gl','arm','Rough','AO','Displacement'):
        if k in d and res in d[k] and 'jpg' in d[k][res]:j.append((d[k][res]['jpg']['url'],f't/{a}_{k}_{res}.jpg'))
    return j
if __name__=='__main__':
    kind,res,*names=sys.argv[1:]
    if kind=='size':
        for a in names:
            g=files(a)['gltf'].get(res)
            print(a,round((g['gltf']['size']+sum(v['size'] for v in g['gltf']['include'].values()))/1e6,1),'MB bin',round(sum(v['size'] for k,v in g['gltf']['include'].items() if k.endswith('.bin'))/1e6,1))
    else:
        jobs=[j for a in names for j in (model if kind=='model' else tex)(a,res)]
        with cf.ThreadPoolExecutor(6) as e:list(e.map(lambda j:curl(*j),jobs))
        print(len(jobs),'files')
