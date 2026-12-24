# what the page needs to know about a film: its length, the words that go with it and the papers that leave it. The film on the site starts 0.7 s later
import json,os,sys
HERE=os.path.dirname(os.path.abspath(__file__))
S=0.7
# pages that have no twin in the film: they come up from behind it, or dive behind it, at moments that ask for more paper. In the time of the site: (when, which, in, where, turn). Never more than three in the air at once
MORE={'desk':[(0.55,0,0,.3,-7),(1.15,0,0,.7,6),(29.3,0,0,.36,-5),(30.2,0,0,.62,7),(46.6,0,0,.3,-6),(47.5,0,0,.7,6)],
'sap':[(1.4,0,1,.3,6),(2.2,0,1,.68,-7),(3.1,0,1,.45,5),(38.7,1,0,.34,-6),(41.6,1,0,.66,6),(45.9,1,0,.3,-6),(46.7,1,0,.7,7)],
'bank':[(13.3,2,1,.3,-6),(14.0,2,1,.66,6),(14.8,2,1,.45,-5),(18.4,2,0,.32,-6),(33.9,3,0,.68,6),(45.6,3,0,.3,-7),(46.6,3,0,.62,6)],
'close':[(1.2,2,1,.32,6),(2.1,2,1,.66,-6),(10.6,0,0,.68,6),(18.2,3,0,.34,-6),(39.4,0,0,.3,-6),(40.3,3,0,.68,6),(41.4,1,0,.4,-5),(46.3,1,0,.32,-6)]}
LATER={'desk':{1:1.9}}   # a part whose words may stay away a little longer, so that the ones before can be read
for j in sys.argv[1:]:
    f,i=j.split(':'); d=json.load(open(f'{HERE}/out/{f}.json')); dur=d['dur']; m=lambda t: round(max(0,t-S),3)
    say=[{'t':m(c['t']),'n':c['n'],'h':c['title'],'s':c['text']} for c in d['chapters']]
    for n,t in LATER.get(f,{}).items(): say[n]['t']=t
    pap=[{'t':m(p['t']),'d':['invoice','journal','statement','reconciliation'].index(p['doc']),'i':int(p['dir']=='in'),'x':p['x'],'r':p['turn']} for p in d['papers']]+[{'t':a,'d':b,'i':c,'x':e,'r':r} for a,b,c,e,r in MORE.get(f,[])]; pap.sort(key=lambda p:p['t'])
    json.dump({'dur':round(dur,3),'say':say,'papers':pap},open(f'{HERE}/../../assets/films/v5/{i}.json','w'),ensure_ascii=False,separators=(',',':')); print(i,round(dur,2),len(say),len(pap))
