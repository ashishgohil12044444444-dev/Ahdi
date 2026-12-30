import json,sys,time,urllib.request,urllib.error,re
def ask(model,msgs,to=170,**k):
    b=json.dumps(dict(model=model,messages=msgs,**k)).encode(); t=time.time()
    q=urllib.request.Request('https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',b,{'Content-Type':'application/json'})
    try: r=json.load(urllib.request.urlopen(q,timeout=to)); return r['choices'][0]['message'].get('content'),r.get('usage'),round(time.time()-t,1)
    except urllib.error.HTTPError as e: return None,re.sub(r'(AQ\.|AIza)[\w-]+','<key>',e.read().decode()[:600]).replace('\n',' '),e.code
    except Exception as e: return None,str(e)[:200],-1
if __name__=='__main__':
    from concurrent.futures import ThreadPoolExecutor as P
    M=sys.argv[1:]
    for m,r in zip(M,P(6).map(lambda m:ask(m,[{'role':'user','content':'एक शब्द में जवाब दो: आसमान का रंग?'}]),M)): print(m,'|',(r[0] or '').strip()[:40],'|',str(r[1])[:330],'|',r[2])
