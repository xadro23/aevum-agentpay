"""Read GitHub Pages build state with existing repository credential, no secret output."""
import json
import subprocess
import urllib.parse
import urllib.request
import urllib.error
p = urllib.parse.urlsplit(subprocess.check_output(['git', 'remote', 'get-url', 'origin'], text=True).strip())
assert p.hostname == 'github.com' and p.path.strip('/').removesuffix('.git') == 'xadro23/aevum-agentpay'
base = 'https://api.github.com/repos/xadro23/aevum-agentpay'
for path in ['/pages/builds/latest', '/actions/runs?per_page=3']:
    req = urllib.request.Request(base+path, headers={'Authorization':'Bearer '+str(p.password),'Accept':'application/vnd.github+json'})
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            data=json.load(response)
            if 'workflow_runs' in data:
                data=[{k:r.get(k) for k in ['id','name','status','conclusion','html_url','head_sha']} for r in data['workflow_runs']]
            else:
                data={k:data.get(k) for k in ['status','error','commit','url','created_at','updated_at']}
            print(json.dumps(data,indent=2))
    except urllib.error.HTTPError as error:
        print('GitHub status',error.code)
