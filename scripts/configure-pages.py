"""Configure this repository's GitHub Pages using existing git credentials.
Never print credentials, remote URLs, or request headers.
"""
import json
import subprocess
import urllib.parse
import urllib.request
import urllib.error

REPO = 'xadro23/aevum-agentpay'
remote = subprocess.check_output(['git', 'remote', 'get-url', 'origin'], text=True).strip()
parsed = urllib.parse.urlsplit(remote)
assert parsed.hostname == 'github.com' and parsed.path.strip('/').removesuffix('.git') == REPO
assert parsed.password, 'Existing git credential unavailable'
base = 'https://api.github.com/repos/' + REPO + '/pages'

def request(method, body=None):
    req = urllib.request.Request(base, method=method,
        headers={'Authorization': 'Bearer ' + str(parsed.password),
                 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json'},
        data=None if body is None else json.dumps(body).encode())
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            return response.status, json.loads(response.read() or '{}')
    except urllib.error.HTTPError as error:
        return error.code, json.loads(error.read() or '{}')

status, result = request('GET')
if status == 404:
    status, result = request('POST', {'source': {'branch': 'main', 'path': '/docs'}, 'build_type': 'legacy'})
    print('Create Pages status:', status)
    if status not in (201, 202):
        print('GitHub error:', result.get('message', 'unknown'))
        raise SystemExit(1)
status, result = request('GET')
assert status == 200, 'Pages configuration readback failed'
assert result['source'] == {'branch': 'main', 'path': '/docs'}, 'Unexpected Pages source'
print(json.dumps({k: result.get(k) for k in ('html_url', 'status', 'source', 'build_type')}, indent=2))
