# Zafrabad (AC 371): sets per-stop targets in routes.js from the booth electoral profile workbook.
# The 60 sampled booths do not change; only the targets do. Every target is "out of 10 interviews".
#   f/m   women/men              — 2027 draft roll
#   age   18–29 / 30–49 / 50+    — 2027 draft roll
#   v22   2022 Vidhan Sabha vote: [BJP+, SP+ (SBSP), BSP, Others] — booth shares of valid votes
#   v24   2024 Lok Sabha vote:    [BJP+, SP+, BSP, Others]
#   cf    mapping confidence of the old booth used, [2022, 2024]
# Each stop starts from its own booth's figures; the 60 stops are then scaled together so that their totals
# match the whole constituency (all 431 booths of the roll; AC_Summary for votes), not only the booths drawn.
# Usage: zafrabad_targets.py AC371_Zafrabad_Booth_Electoral_Profile.xlsx app/zafrabad/routes.js
import openpyxl,json,sys,math
X,RJ=sys.argv[1:3]
wb=openpyxl.load_workbook(X,data_only=True,read_only=True)
rows=list(wb['Booth_Profile'].iter_rows(values_only=True)); col={h:i for i,h in enumerate(rows[3])}
P={int(r[0]):r for r in rows[4:] if isinstance(r[0],(int,float))}
S={h[0]:h for h in wb['AC_Summary'].iter_rows(min_row=4,max_row=6,values_only=True)}
src=open(RJ,encoding='utf-8').read(); head,rest=src.split('window.ROUTES = ',1); body,tail=rest.split(';\nwindow.PANCHAYATS',1)
R=json.loads(body)
g=lambda r,k:r[col[k]] or 0
def lr(exp,n):                     # largest remainder: integers adding up to n
    o=[int(math.floor(e)) for e in exp]
    for j in sorted(range(len(exp)),key=lambda j:o[j]-exp[j])[:n-sum(o)]: o[j]+=1
    return o
def rake(E,cols):                  # rows add to 10, columns to the AC totals
    E=[e[:] for e in E]
    for _ in range(300):
        for j,c in enumerate(cols):
            t=sum(e[j] for e in E)
            for e in E: e[j]=e[j]*c/t if t else e[j]
        for e in E:
            t=sum(e)
            for j in range(len(e)): e[j]=e[j]*10/t
    return E
def roundc(E,cols):                # integer version with the same row and column totals
    G=[[int(v) for v in e] for e in E]
    while True:
        rd=[10-sum(r) for r in G]; cd=[c-sum(r[j] for r in G) for j,c in enumerate(cols)]
        if not any(rd): assert not any(cd); return G
        c=[(E[i][j]-G[i][j],i,j) for i in range(len(G)) if rd[i]>0 for j in range(len(cols)) if cd[j]>0]
        if c: _,i,j=max(c); G[i][j]+=1; continue
        i=next(i for i in range(len(G)) if rd[i]>0); j=next(j for j in range(len(cols)) if cd[j]>0)   # shift a unit via a third stop
        k,h=max(((k,h) for k in range(len(G)) if rd[k]==0 for h in range(len(cols)) if G[k][h]>0 and G[i][h]==G[i][h]),key=lambda t:E[t[0]][j]-G[t[0]][j]+G[t[0]][t[1]]-E[t[0]][t[1]])
        G[k][h]-=1;G[k][j]+=1;G[i][h]+=1
SRC={'g':lambda r:[g(r,'Male'),g(r,'Female')],
     'age':lambda r:[g(r,'Age 18–19')+g(r,'Age 20–29'),g(r,'Age 30–39')+g(r,'Age 40–49'),g(r,'Age 50–59')+g(r,'Age 60+')],
     'v22':lambda r:[g(r,f'{p} % 2022') for p in ('BJP+','SP+','BSP','Others')],
     'v24':lambda r:[g(r,f'{p} % 2024') for p in ('BJP+','SP+','BSP','Others')]}
roll=lambda f:[sum(f(r)[i] for r in P.values()) for i in range(len(f(next(iter(P.values())))))]
SHARE={'g':roll(SRC['g']),'age':roll(SRC['age']),'v22':[S['2022 Assembly'][i] for i in (9,10,11,12)],'v24':[S['2024 Lok Sabha (segment)'][i] for i in (9,10,11,12)]}
N=sum(x['n'] for x in R); T={}
for k,f in SRC.items():
    sh=[v/sum(SHARE[k]) for v in SHARE[k]]; T[k]=lr([N*v for v in sh],N)
    E=[]
    for x in R:
        b=f(P[int(x['booth'])]); E.append([10*v/sum(b) for v in b] if sum(b) else [10*v for v in sh])  # no result for the booth: AC shares
    for x,v in zip(R,roundc(rake(E,T[k]),T[k])):
        if k=='g': x['m'],x['f']=v
        else: x[k]=v
for x in R: r=P[int(x['booth'])]; x['cf']=[r[col['Map Confidence 2022']],r[col['Map Confidence 2024']]]
open(RJ,'w',encoding='utf-8').write(head+'window.ROUTES = '+json.dumps(R,ensure_ascii=False,separators=(',',':'))+';\nwindow.PANCHAYATS'+tail)
print('targets for',N,'interviews:',T,'| weak mapping:',[(x['stop'],x['cf']) for x in R if any(c not in ('High','Medium') for c in x['cf'])])
