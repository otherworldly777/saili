"""Kaggle standings and links to scored public notebooks. No account required."""
import json, os, sys, time, math, re, datetime as dt
from pathlib import Path
import requests
from decimal import Decimal, InvalidOperation

ROOT = Path(__file__).resolve().parent
DEST = ROOT.parent / "docs" / "kaggle" / "snapshot.json"
BASE = "https://www.kaggle.com/api/i/"
session = requests.Session()
def now():
    return dt.datetime.now(dt.timezone.utc).isoformat(timespec='seconds').replace('+00:00','Z')
def parse(s):
    return dt.datetime.fromisoformat(s.replace("Z","+00:00"))
def fetch(service,params):
    for i in range(3):
        try:
            namespace='' if service.startswith('kernels.') else 'competitions.'
            r=session.post(BASE+namespace+service,json=params,timeout=(15,45))
            r.raise_for_status()
            return r.json()
        except (ValueError, requests.RequestException) as exc:
            if i==2 or getattr(getattr(exc,'response',None),'status_code',None) in (401,403):
                raise
            time.sleep(4*(i+1))

def competitions():
    cset={}
    token=None
    for _ in range(60):
        body={'pageSize':100}
        if token:body['pageToken']=token
        result=fetch("CompetitionService/ListCompetitions",body)
        for c in result["competitions"]:
            if (c.get('launched') and c.get('deadline') and parse(c['deadline'])>parse(now())
                and c.get('dateEnabled') and parse(c['dateEnabled'])<=parse(now())):
                cset[c['id']]=c
        n=result.get('nextPageToken')
        if not n:return list(cset.values())
        if token==n:raise ValueError('pagination stalled')
        token=n
        time.sleep(.6)
    raise ValueError("incomplete catalog")

def number(s):
    try:
        x=Decimal(str(s).replace(',',''))
        return x if x.is_finite() else None
    except InvalidOperation:return None

def standings(c,data):
    rows=sorted((r for r in data['publicLeaderboard'] if r.get('rank',0)>0 and number(r.get('displayScore')) is not None),key=lambda r:r['rank'])
    if not rows or rows[0]['rank']!=1:raise ValueError('incomplete leaderboard')
    n=len(rows)
    if n < .92*c.get('totalTeams',0) and not c.get('simulation'):raise ValueError('truncated board')
    scores=[str(r['displayScore']) for r in rows]
    def val(i):return number(scores[i])
    direction=bool(c.get('evaluationAlgorithm',{}).get('isMax'))
    if val(0)!=val(-1):direction=val(0)>val(-1)
    b=dict(at=now(),n=n,first=scores[0],higher=direction,median=scores[(n-1)//2])
    if c.get('medalsAllowed'):
        silver=[i for i,r in enumerate(rows) if r.get('medal')=='SILVER']
        k=n//5 if n<250 else 50 if n<1000 else n//20
        if silver or k:
            i=max(silver) if silver else k-1
            ties=[j for j in range(n) if val(j)==val(i)]
            b.update(silver=scores[i],rank=rows[i]['rank'],basis='badge' if silver else 'estimate',
                     tied=len(ties),belowTie=max(ties)>i,edge=i+1,
                     target=scores[max(0,math.floor((i+1)*.8)-1)],targetRank=max(1,math.floor((i+1)*.8)))
            b['gold']=sum(1 for r in rows if r.get('medal')=='GOLD')
            b['silverCount']=len(silver)
    return b

UNIT_METRICS = {
    'balanced accuracy score', 'categorization accuracy', 'accuracy',
    'roc auc score', 'f-score (micro)', 'f-score (macro)',
}

def valid_code_score(a, value):
    # The code API can attach an unrelated score even with a matching competition ID.
    # Check the unrounded value. Custom metrics and simulations can legitimately exceed 1.
    if value is None:
        return False
    metric = (a.get('metric') or '').strip().casefold()
    if metric in UNIT_METRICS:
        return 0 <= value <= 1
    return True

def previous_notebooks(a, prior):
    old = prior.get('notebooks')
    if not old:
        return None
    top = [row for row in old.get('top', []) if valid_code_score(a, number(row.get('score')))]
    return {**old, 'top':top} if top else None

def ranked_notebooks(a, data):
    board=a['board']
    places=max(0,-number(board.get('silver',board['first'])).as_tuple().exponent)
    rows=[]
    seen=set()
    for k in data['kernels']:
        value=number(k.get('bestPublicScore'))
        path=k.get('scriptUrl','')
        if value is None or not k.get('hasLinkedSubmission') or not re.fullmatch(r'/code/[\w-]+/[\w.-]+',path):
            continue
        if path in seen or path.split('/')[-1] in ('.','..'):
            continue
        refs=[s.get('reference',{}).get('sourceId') for s in k.get('dataSources',[])
              if s.get('dataSourceUrl','').startswith('/competitions/')]
        if refs and (len(set(refs))!=1 or a['id'] not in refs):
            continue
        if not valid_code_score(a, value):
            print(f"::warning::Skipping out-of-range notebook score for {a['slug']}: {value}",flush=True)
            continue
        seen.add(path)
        rows.append({'score':format(value,'.%df'%places),'path':path,'title':k.get('title','')[:160] or path.split('/')[-1]})
    rows.sort(key=lambda x:number(x['score']),reverse=board['higher'])
    if not rows and data.get('kernels') and any(k.get('bestPublicScore') is not None for k in data['kernels']):
        raise ValueError('no verifiable linked code')
    return {'at':now(),'top':rows[:3]}

def notebooks(a):
    order='SCORE_DESCENDING' if a['board']['higher'] else 'SCORE_ASCENDING'
    body={'kernelFilterCriteria':{'listRequest':{'competitionId':a['id'],'sortBy':order,'pageSize':20,
           'group':'EVERYONE','page':1}},'detailFilterCriteria':{'deletedAccessBehavior':'RETURN_NOTHING',
           'unauthorizedAccessBehavior':'RETURN_NOTHING'}}
    return ranked_notebooks(a,fetch('kernels.KernelsService/ListKernels',body))

def meta(c):
    alg=c.get('evaluationAlgorithm') or {}
    kind='judged' if c.get('hackathon') else 'simulation' if c.get('simulation') else 'code' if c.get('onlyAllowKernelSubmissions') else 'file'
    return dict(id=c['id'],slug=c['competitionName'],title=c['title'].strip(),brief=c.get('briefDescription',''),
        medals=c.get('medalsAllowed',False),segment=c.get('competitionHostSegmentId'),host=c.get('hostName','Kaggle'),
        kind=kind,start=c.get('dateEnabled'),entry=c.get('prohibitNewEntrantsExplicitDeadline'),merge=c.get('teamMergerExplicitDeadline'),end=c['deadline'],
        metric=alg.get('name','').strip(),public=c.get('leaderboardPercentage') if alg and not c.get('simulation') else None,
        daily=c.get('maxDailySubmissions'),final=c.get('numScoredSubmissions') if alg else None,teams=c.get('totalTeams',0),
        teamSize=c.get('maxTeamSize'),verified=bool(c.get('requiresIdentityVerification')),cpu=c.get('maxCpuRuntimeMinutes'),gpu=c.get('maxGpuRuntimeMinutes'),
        prize=c.get('reward',{}),tags=[i['name'] for i in c.get('categories',[])][:6])
def main():
    previous=json.loads(DEST.read_text('utf8')) if DEST.exists() else {'items':[]}
    old={c['id']:c for c in previous['items']}
    catalog=competitions()
    expected={i for i,c in old.items() if c['medals'] and parse(c['end'])>parse(now())}
    if len(catalog)<3 or not expected.issubset({c['id'] for c in catalog}):raise ValueError("incomplete competition directory")
    out=[];failed=[];ok=0
    for c in sorted(catalog,key=lambda c:(not c.get('medalsAllowed',False),c['id'])):
        a=meta(c)
        assert re.fullmatch('[A-Za-z0-9_.-]+',a['slug']) and a['slug'] not in ('.','..')
        prior=old.get(a['id'],{})
        if a['kind']!='judged' and c.get('hasLeaderboard') and c.get('totalTeams'):
            try:
                b=standings(c,fetch('LeaderboardService/GetLeaderboard',{'competitionId':a['id']}))
                if a['medals'] and 'silver' in b:ok+=1
                a['board']=b
            except (ValueError,requests.RequestException,KeyError,TypeError) as exc:
                failed.append(a['slug'])
                print('::warning::'+a['slug']+' '+type(exc).__name__+' '+str(exc)[:110],flush=True)
                if prior.get('board') and prior.get('medals')==a['medals']:a['board']=prior['board']
                a['stale']=True
            time.sleep(.6)
            if a.get('board'):
                try:
                    a['notebooks']=notebooks(a)
                except (ValueError,requests.RequestException,KeyError,TypeError) as exc:
                    print('::warning::Code '+a['slug']+' '+type(exc).__name__,flush=True)
                    fallback=previous_notebooks(a,prior)
                    if fallback:a['notebooks']=fallback
                    a['codeStale']=True
                time.sleep(.6)
        if a['medals'] and a.get('board',{}).get('silver'):
            hist=prior.get('history',[])
            b=a['board']
            today=(parse(b['at'])+dt.timedelta(hours=8)).date().isoformat()
            a['history']=([i for i in hist if i[0]!=today]+[[today,b['first'],b['silver'],b['rank'],b['n']]])[-30:]
        out.append(a)
        print(a['slug'],a['medals'],a.get('board',{}),flush=True)
    if not ok and any(i['medals'] for i in out):raise ValueError("no new medal scores; preserving previous snapshot")
    if len({i['slug'] for i in out})!=len(out):raise ValueError("duplicate slug")
    data={'updated':now(),'items':out,'failed':failed}
    tmp=DEST.with_suffix('.tmp')
    tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    tmp.replace(DEST)
if __name__=='__main__': main()
