"""Search-engine parts of the /explained/ pages: clip markup, readable full text from the subtitles, exam facts,
links between the videos, and sitemap-videos.xml. Safe to run again after a new video is added."""
import re,json,html,os,glob
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));B='https://www.rrrshala.com'
P={
'cuba-america':dict(t='America Cuba Conflict 2026: क्यूबा से इतना क्यों चिढ़ता है अमेरिका? | RRRSHALA',k='cuba america war, america attack on cuba, cuba crisis 2026, cuba blackout, क्यूबा मिसाइल संकट क्या है, india cuba relations, क्यूबा अमेरिका विवाद, US Cuba conflict, क्यूबा मिसाइल संकट, Cuban Missile Crisis, Bread of India, हवाना हमला 2026, रणनीतिक स्वायत्तता, UPSC, RAS',
 f=['क्यूबा की राजधानी: हवाना। अमेरिका के फ्लोरिडा से दूरी करीब 150 किमी।','1959: फिदेल कास्त्रो की क्रांति, बतिस्ता सरकार का पतन।','1961: बे ऑफ पिग्स, अमेरिका समर्थित 1,400 से ज़्यादा लड़ाकों का नाकाम अभियान।','अक्टूबर 1962: क्यूबा मिसाइल संकट, 13 दिन। अमेरिका और सोवियत संघ के बीच।','1992: भारत ने 10,000 टन गेहूँ और 10,000 टन चावल भेजा, जिसे “भारत की रोटी” (Bread of India) कहा गया।','28 अक्टूबर 2026: संयुक्त राष्ट्र महासभा में क्यूबा पर आर्थिक रोक हटाने का प्रस्ताव पास, भारत ने पक्ष में वोट दिया।','28 दिसंबर 2026: हवाना के बंदरगाह पर अमेरिकी हमला।','कोबाल्ट भंडार में क्यूबा दुनिया में पाँचवें स्थान पर (USGS)।']),
'godawan-r7':dict(t='गोडावण R7 को किसने मारा? Great Indian Bustard की सच्ची कहानी | RRRSHALA',k='गोडावण, Godawan, Great Indian Bustard, राजस्थान का राज्य पक्षी, R7, जैसलमेर, RAS, RPSC, राजस्थान GK',
 f=['गोडावण (Great Indian Bustard) राजस्थान का राज्य पक्षी है।','IUCN स्थिति: अति संकटग्रस्त (Critically Endangered)।','वन्यजीव संरक्षण अधिनियम 1972 की अनुसूची 1 में शामिल।','प्रजनन केंद्र: सम और रामदेवरा, जैसलमेर।','थार में बिजली की लाइनों से टकराकर हर साल करीब 18 मौतें (वैज्ञानिक अनुमान)।','सुप्रीम कोर्ट, 19 दिसंबर 2025: राजस्थान में 250 किमी सबसे ज़रूरी लाइनें ज़मीन के नीचे डालने का निर्देश।']),
'aravali-100-meter':dict(t='अरावली का 100 मीटर नियम क्या है? आधा पहाड़ गायब कैसे हुआ | RRRSHALA',k='अरावली, Aravalli, 100 मीटर नियम, सुप्रीम कोर्ट, खनन, गुरु शिखर, RAS, RPSC, राजस्थान GK',
 f=['अरावली की लंबाई: करीब 692 किमी।','सबसे ऊँची चोटी: गुरु शिखर, 1,722 मीटर।','100 मीटर की परिभाषा मानी गई: 20 नवंबर 2025।','उस पर रोक: 29 दिसंबर 2025।','समिति की गिनती: 14,992 में से 844 पहाड़ियाँ (5.6%) ही 100 मीटर की शर्त पूरी करती हैं।','सुप्रीम कोर्ट में अगली सुनवाई: 12 जनवरी 2027।']),
'parisiman-sc-st':dict(t='परिसीमन 2026: राजस्थान में SC/ST सीटें घटेंगी या बढ़ेंगी? | RRRSHALA',k='परिसीमन 2026, Delimitation, SC ST सीटें, राजस्थान विधानसभा, अनुच्छेद 334, RAS Mains, RPSC',f=[]),
'collegium-transparency':dict(t='कॉलेजियम प्रणाली क्या है? नियुक्ति के कारण क्यों नहीं बताए जाते | RRRSHALA',k='कॉलेजियम प्रणाली, Collegium system, NJAC, न्यायाधीशों की नियुक्ति, सुप्रीम कोर्ट, RAS Mains, UPSC',f=[])}
sec=lambda x:sum(float(a)*m for a,m in zip(x.split(':'),(3600,60,1)))
D={}
for s in P:
    h=open(f'{R}/explained/{s}/index.html',encoding='utf8').read();D[s]=dict(h=h,hi=re.search(r'<h1 data-l="hi">(.*?)</h1>',h)[1],en=re.search(r'<h1 data-l="en">(.*?)</h1>',h)[1])
for s,p in P.items():
    d=f'{R}/explained/{s}/';h=D[s]['h'];U=f'{B}/explained/{s}/'
    h=re.sub(r'<!--seo-->.*?<!--/seo-->\n?','',h,flags=re.S)
    h=re.sub(r'<title>.*?</title>',f'<title>{p["t"]}</title>',h,count=1)
    ch=[(float(a),html.unescape(b)) for a,b in re.findall(r'data-t="([\d.]+)"><b>[^<]*</b><span>(.*?)</span>',h)]
    cu=[(sec(a),t.strip().replace('\n',' ')) for a,t in re.findall(r'(\d\d:\d\d:\d\d\.\d+) --> [^\n]*\n(.+?)(?:\n\n|\Z)',open(d+'hi.vtt',encoding='utf8').read(),re.S)]
    x='';full=[];tf=f'{R}/tools/explained_{s}.txt';TX=[c.strip().split('\n') for c in open(tf,encoding='utf8').read().strip().split('\n\n')] if os.path.exists(tf) else None
    if TX: assert len(TX)==len(ch),s
    for i,(a,n) in enumerate(ch):
        b=ch[i+1][0] if i+1<len(ch) else 1e9;L=[t for q,t in cu if a-.6<=q<b-.6]
        if TX: full+=TX[i];x+=f'<h3>{html.escape(n)}</h3>'+''.join(f'<p>{html.escape(q)}</p>' for q in TX[i]);continue
        L=[t if re.search(r'[।?!…,.:]$',t) else t+',' for t in L]
        if L and L[-1].endswith(','): L[-1]=L[-1][:-1]+'।'
        full+=L;para=[' '.join(L[j:j+7]) for j in range(0,len(L),7)]
        x+=f'<h3>{html.escape(n)}</h3>'+''.join(f'<p>{html.escape(q)}</p>' for q in para)
    ld=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',h,re.S)[1]);v=ld['@graph'][0] if '@graph' in ld else ld;v.pop('@context',None)
    dur=re.match(r'PT(\d+)M(\d+)S',v['duration']);T=int(dur[1])*60+int(dur[2])
    v.update(keywords=p['k'],transcript=' '.join(full),isFamilyFriendly=True,hasPart=[{'@type':'Clip','name':n,'startOffset':int(a),'endOffset':int(ch[i+1][0]) if i+1<len(ch) else T,'url':f'{U}?t={int(a)}'} for i,(a,n) in enumerate(ch)])
    g={'@context':'https://schema.org','@graph':[v,{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'RRRSHALA','item':B+'/'},{'@type':'ListItem','position':2,'name':'Explained','item':B+'/explained/'},{'@type':'ListItem','position':3,'name':D[s]['hi'],'item':U}]}]}
    h=re.sub(r'(<script type="application/ld\+json">).*?(</script>)',lambda m:m[1]+json.dumps(g,ensure_ascii=False).replace('</','<\\/')+m[2],h,count=1,flags=re.S)
    F='<h2>परीक्षा के लिए मुख्य तथ्य</h2><ul>'+''.join(f'<li>{q}</li>' for q in p['f'])+'</ul>' if p['f'] else ''
    O='<h2>और Explained वीडियो</h2><ul>'+''.join(f'<li><a href="/explained/{k}/">{D[k]["hi"]}</a></li>' for k in P if k!=s)+'</ul>'
    blk=f'<!--seo-->{F}<details><summary style="cursor:pointer;font-weight:700;font-size:18px;margin:22px 0 8px">पूरा वीडियो पढ़कर समझें</summary>{x}</details>{O}<script>(function(){{var t=parseInt(new URLSearchParams(location.search).get("t"),10),v=document.getElementById("v");if(t>0&&v){{var f=function(){{v.currentTime=t}};v.readyState>0?f():v.addEventListener("loadedmetadata",f,{{once:true}})}}}})();</script><!--/seo-->\n'
    a='<h2 data-l="en">Practise next';assert h.count(a)==1,s;h=h.replace(a,blk+a);open(d+'index.html','w',encoding='utf8').write(h);p['v']=v;print(s,len(ch),len(full),len(' '.join(full).split()))
e=lambda t:html.escape(t,quote=True)
m='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">\n'
for s,p in P.items():
    v=p['v'];q=re.match(r'PT(\d+)M(\d+)S',v['duration'])
    m+=f'  <url><loc>{B}/explained/{s}/</loc><video:video><video:thumbnail_loc>{e(v["thumbnailUrl"])}</video:thumbnail_loc><video:title>{e(v["name"])}</video:title><video:description>{e(v["description"])}</video:description><video:content_loc>{e(v["contentUrl"])}</video:content_loc><video:duration>{int(q[1])*60+int(q[2])}</video:duration><video:publication_date>{v["uploadDate"]}</video:publication_date></video:video></url>\n'
open(f'{R}/sitemap-videos.xml','w',encoding='utf8').write(m+'</urlset>\n')
r=open(f'{R}/robots.txt').read()
if 'sitemap-videos' not in r: open(f'{R}/robots.txt','w').write(r.rstrip()+f'\nSitemap: {B}/sitemap-videos.xml\n')
p=f'{R}/explained/index.html';s=open(p,encoding='utf8').read()
c={'@context':'https://schema.org','@type':'CollectionPage','name':'RRRSHALA Explained','url':B+'/explained/','inLanguage':'hi','mainEntity':{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'url':f'{B}/explained/{k}/','name':D[k]['hi']} for i,k in enumerate(P)]}}
s=re.sub(r'(<script type="application/ld\+json">).*?(</script>)',lambda m:m[1]+json.dumps(c,ensure_ascii=False)+m[2],s,count=1,flags=re.S)
s=re.sub(r'<title>.*?</title>','<title>Explained: राजस्थान और भारत के बड़े मुद्दे आसान हिंदी में | RAS, RPSC | RRRSHALA</title>',s,count=1)
s=s.replace('RRRSHALA की Explained सीरीज़: संपादकीय और समसामयिक विषयों का विस्तृत वीडियो विश्लेषण, RAS Mains के लिए।','क्यूबा–अमेरिका, गोडावण, अरावली, परिसीमन और कॉलेजियम जैसे बड़े मुद्दे कहानी की तरह, आसान हिंदी में। RAS, RPSC और राजस्थान GK की तैयारी के लिए मुफ़्त Explained वीडियो।')
open(p,'w',encoding='utf8').write(s)
