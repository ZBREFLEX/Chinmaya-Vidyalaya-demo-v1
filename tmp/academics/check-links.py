import json,concurrent.futures,urllib.request
from pathlib import Path
x=json.load(open('src/content/academics.json',encoding='utf8'))
def check(r):
 try:
  req=urllib.request.Request(r['url'],headers={'User-Agent':'Mozilla/5.0'})
  with urllib.request.urlopen(req,timeout=25) as response:
   body=response.read(200000).decode('utf8',errors='ignore');return {'url':r['url'],'status':response.status,'finalUrl':response.url,'contentType':response.headers.get('Content-Type'),'access':'requires sign-in or permission' if any(s in body for s in ['Sign in - Google Accounts','You need access','Request access']) or 'accounts.google' in response.url else 'responded; contents not independently verified'}
 except Exception as e:return {'url':r['url'],'error':str(e),'access':'unverified'}
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: rows=list(pool.map(check,x['resources']+[x['training']]))
Path('reference/academics/link-checks.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
print(json.dumps(rows,indent=2))
