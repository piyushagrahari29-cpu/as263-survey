import json,re,urllib.parse
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment,Border,Side
d=json.load(open('/tmp/rp/r.json'));R,A=d['R'],d['A']
AREA={a['area']:a for a in A}
def blist(s):
    out=[]
    for p in str(s).split(','):
        p=p.strip()
        if '–' in p: a,b=map(int,p.split('–')); out+=list(range(a,b+1))
        elif p: out.append(int(p))
    return out
def fmt(bs):
    if not bs: return ''
    runs=[];st=pr=bs[0]
    for b in bs[1:]:
        if b==pr+1: pr=b; continue
        runs.append((st,pr)); st=pr=b
    runs.append((st,pr))
    return ', '.join(str(a) if a==b else f'{a}–{b}' for a,b in runs)
# aggregate per (day, area)
days={}
for r in R:
    k=(r['d'],r['area']);x=days.setdefault(k,dict(d=r['d'],area=r['area'],region=r['region'],group=r['group'],n=0,f=0,m=0,first=(r['w'],r['o']),ll=r.get('ll'),llok=r.get('llok')))
    x['n']+=r['n'];x['f']+=r['f'];x['m']+=r['m'];x['first']=min(x['first'],(r['w'],r['o']))
# split booths of areas spread over several days, in day order, by share of sample
byarea={}
for x in days.values(): byarea.setdefault(x['area'],[]).append(x)
for area,xs in byarea.items():
    xs.sort(key=lambda x:x['d']);bs=blist(AREA[area]['booths'])
    if len(xs)==1 or len(bs)<2: 
        for x in xs: x['bs']=bs; x['shared']=len(xs)>1
        continue
    tot=sum(x['n'] for x in xs);i=0;cum=0
    for j,x in enumerate(xs):
        cum+=x['n'];end=len(bs) if j==len(xs)-1 else max(i+1,round(len(bs)*cum/tot))
        x['bs']=bs[i:end] if end>i else [bs[i-1]];x['finish']=end<=i;i=max(i,end);x['shared']=True
BV={x['b']:x for x in json.load(open('/tmp/rp/booths.json'))}
STRONG={'Safe','Favourable'}
W={'Safe':2.0,'Favourable':2.0,'Battleground':1.0,'Difficult':1.0}
def alloc(ws,total):
    t=sum(ws);raw=[total*w/t for w in ws];base=[int(r) for r in raw]
    for i in sorted(range(len(ws)),key=lambda i:raw[i]-base[i],reverse=True)[:total-sum(base)]: base[i]+=1
    return base
for x in days.values():
    gs=[(BV.get(b) or {}).get('grade') or 'Battleground' for b in x['bs']]
    x['bn']=alloc([W.get(g,1) for g in gs],x['n']) if x['bs'] else []
    x['gr']=gs
    x['strong']=[b for b,g in zip(x['bs'],gs) if g in STRONG]
    x['strong_n']=sum(n for b,n,g in zip(x['bs'],x['bn'],gs) if g in STRONG)
team={1:9}
hdr=PatternFill('solid',fgColor='1F3B57');hf=Font(bold=True,color='FFFFFF');bold=Font(bold=True)
thin=Side(style='thin',color='CCCCCC');bd=Border(top=thin,bottom=thin,left=thin,right=thin)
wb=Workbook();S=wb.active;S.title='Summary'
S.append(['Jandiala (AC 14, SC) Round 3: route plan by area']);S['A1'].font=Font(bold=True,size=14)
S.append(['Sample to collect in each village/area per day, with the booths to cover. Team: 9 surveyors on day 1, 15 from day 2. The supervisor assigns surveyors within each area on the day.'])
S.append(['Congress-strong booths (graded Safe or Favourable for INC in the booth vote-share sheet) get double the interviews of other booths in the same area and should be covered first. Area totals are unchanged. See the Booth-wise plan sheet.'])
S.append([])
S.append(['Day','Surveyors','Areas','Booths','Sample','Women','Men','Regions','Congress-strong booths','Interviews there'])
for c in S[5]: c.fill=hdr;c.font=hf
for dd in range(1,9):
    xs=[x for x in days.values() if x['d']==dd]
    S.append([dd,team.get(dd,15),len(xs),sum(len(x['bs']) for x in xs),sum(x['n'] for x in xs),sum(x['f'] for x in xs),sum(x['m'] for x in xs),', '.join(sorted({x['region'] for x in xs})),sum(len(x['strong']) for x in xs),sum(x['strong_n'] for x in xs)])
S.append(['Total','',len(byarea),'',sum(x['n'] for x in days.values()),sum(x['f'] for x in days.values()),sum(x['m'] for x in days.values()),''])
for c in S[S.max_row]: c.font=bold
for col,w in zip('ABCDEFGH',[8,11,8,8,9,8,8,30]): S.column_dimensions[col].width=w
S.column_dimensions['A'].width=10
cols=['Order','Region','Village / area','Panchayat group','Booths to visit','No. of booths','Sample','Women','Men','Congress-strong booths (go first)','Interviews in Congress-strong booths','Note','Map']
for dd in range(1,9):
    ws=wb.create_sheet(f'Day {dd}')
    xs=sorted([x for x in days.values() if x['d']==dd],key=lambda x:x['first'])
    ws.append([f'Day {dd}: {sum(x["n"] for x in xs)} interviews in {len(xs)} areas · {team.get(dd,15)} surveyors']);ws['A1'].font=Font(bold=True,size=13)
    ws.append(cols)
    for c in ws[2]: c.fill=hdr;c.font=hf;c.alignment=Alignment(wrap_text=True,vertical='center')
    for i,x in enumerate(xs,1):
        note=''
        if x['shared']:
            other=[y['d'] for y in byarea[x['area']] if y['d']!=dd]
            note=('Finish the remaining interviews of this booth. ' if x.get('finish') else '')+f"Rest of this area on day {', '.join(map(str,other))} (area total {sum(y['n'] for y in byarea[x['area']])})"
        q=f"{x['ll'][0]},{x['ll'][1]}" if x.get('llok') and x.get('ll') else x['area']+', Amritsar, Punjab'
        url='https://www.google.com/maps/search/?api=1&query='+urllib.parse.quote(q)
        ws.append([i,x['region'],x['area'],x['group'],fmt(x['bs']),len(x['bs']),x['n'],x['f'],x['m'],', '.join(map(str,x['strong'])) or '—',x['strong_n'] or '',note,'Open map'])
        c=ws.cell(row=ws.max_row,column=13);c.hyperlink=url;c.font=Font(color='1155CC',underline='single')
    ws.append(['','','Total','','',sum(len(x['bs']) for x in xs),sum(x['n'] for x in xs),sum(x['f'] for x in xs),sum(x['m'] for x in xs),sum(len(x['strong']) for x in xs),sum(x['strong_n'] for x in xs),'',''])
    for c in ws[ws.max_row]: c.font=bold
    for row in ws.iter_rows(min_row=2,max_row=ws.max_row):
        for c in row: c.border=bd; c.alignment=Alignment(wrap_text=True,vertical='top')
    for col,w in zip('ABCDEFGHIJKLM',[7,10,18,34,14,8,8,8,8,18,13,30,10]): ws.column_dimensions[col].width=w
    ws.freeze_panes='A3'
ws=wb.create_sheet('Booth-wise plan')
ws.append(['Day','Region','Village / area','Booth','Booth grading (INC)','INC 2022 %','AAP 2022 %','SAD 2022 %','Interviews at this booth'])
for c in ws[1]: c.fill=hdr;c.font=hf;c.alignment=Alignment(wrap_text=True)
gfill={'Safe':'C6EFCE','Favourable':'E2F0D9','Difficult':'FCE4D6'}
for x in sorted(days.values(),key=lambda x:(x['d'],x['first'])):
    for b,n,g in zip(x['bs'],x['bn'],x['gr']):
        v=BV.get(b,{})
        ws.append([x['d'],x['region'],x['area'],b,g,v.get('inc'),v.get('aap'),v.get('sad'),n])
        if g in gfill: ws.cell(row=ws.max_row,column=5).fill=PatternFill('solid',fgColor=gfill[g])
for col,w in zip('ABCDEFGHI',[6,10,20,8,14,9,9,9,11]): ws.column_dimensions[col].width=w
ws.freeze_panes='A2';ws.auto_filter.ref=ws.dimensions
# area targets sheet
ws=wb.create_sheet('Area targets')
ws.append(['Region','Area','Panchayat group','Booths','Electorate','Sample','Women','Men','Day(s)'])
for c in ws[1]: c.fill=hdr;c.font=hf
for a in A:
    xs=byarea.get(a['area'],[])
    ws.append([a['region'],a['area'],a['group'],a['booths'],a['elec'],a['n'],a['f'],a['m'],', '.join(str(x['d']) for x in sorted(xs,key=lambda x:x['d']))])
for col,w in zip('ABCDEFGHI',[10,20,45,10,10,8,8,8,8]): ws.column_dimensions[col].width=w
wb.save('/tmp/rp/Jandiala_R3_route_plan.xlsx')
# checks
print('total',sum(x['n'] for x in days.values()))
for area,xs in byarea.items():
    assert len({b for x in xs for b in x['bs']})==len(blist(AREA[area]['booths'])),area
    assert sum(x['n'] for x in xs)==AREA[area]['n'],area
    if len(xs)>1: print(area,[(x['d'],fmt(x['bs']),x['n']) for x in xs])
# ---- window.PLAN for the app: one row per day x area ----
plan=[]
for dd in range(1,9):
    xs=sorted([x for x in days.values() if x['d']==dd],key=lambda x:x['first'])
    for i,x in enumerate(xs,1):
        a=AREA[x['area']]
        olds=sorted({r['stop'] for r in R if r['d']==dd and r['area']==x['area']})
        note=''
        if x['shared']:
            other=[y['d'] for y in byarea[x['area']] if y['d']!=dd]
            note=('finish',other,sum(y['n'] for y in byarea[x['area']])) if x.get('finish') else ('rest',other,sum(y['n'] for y in byarea[x['area']]))
        plan.append(dict(stop=f"D{dd}-A{i:02d}",d=dd,o=i,area=x['area'],region=x['region'],group=x['group'],pa=a.get('pa',''),
          booths=fmt(x['bs']),bl=[[b,g,n] for b,g,n in zip(x['bs'],x['gr'],x['bn'])],n=x['n'],f=x['f'],m=x['m'],
          sn=x['strong_n'],olds=olds,note=note and {'k':note[0],'days':note[1],'tot':note[2]},ll=x.get('ll'),llok=bool(x.get('llok'))))
import re as _re
p='/home/user/as263-survey/app/jandiala/routes.js';js=open(p).read()
js=_re.sub(r'\n?// PLAN-START.*?// PLAN-END\n?','\n',js,flags=_re.S).rstrip()+'\n'
js+='// PLAN-START: area-wise plan (day x area, booths, Congress-strong booths weighted 2x). Built by tools/jandiala_route_xlsx.py\nwindow.PLAN='+json.dumps(plan,ensure_ascii=False,separators=(',',':'))+';\n// PLAN-END\n'
open(p,'w').write(js);print('plan rows',len(plan),sum(x['n'] for x in plan))
