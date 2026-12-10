#!/usr/bin/env python3
"""Local-only KICC control server. Run from any directory; no dependencies."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, parse_qs, unquote
import argparse, json, threading, time, uuid

ROOT = Path(__file__).resolve().parent.parent
STATE_FILE = ROOT / '.kicc-media-state.json'
DEFAULTS = json.loads((ROOT/'assets/church-settings.js').read_text().split('window.KICC_DEFAULTS = ',1)[1].strip().rstrip(';'))
LOCK = threading.RLock()
STATE = dict(DEFAULTS)
VERSION = 1
INSTANCE = uuid.uuid4().hex
COMMANDS = []
LAST_COMMAND = 0
CLIENTS = {}

def clean(data):
    if not isinstance(data,dict): raise ValueError('Settings must be an object')
    result={}
    for key,fallback in DEFAULTS.items():
        if key not in data: continue
        value=data[key]
        if isinstance(fallback,str):
            if not isinstance(value,str) or not value.strip() or len(value)>500: raise ValueError('Invalid '+key)
            result[key]=value.strip()
        elif isinstance(fallback,bool):
            if not isinstance(value,bool): raise ValueError('Invalid '+key)
            result[key]=value
    import re, datetime, math
    for key in ['doorsTime','sundayTime']:
        if key in result and not re.fullmatch(r'([01]\d|2[0-3]):[0-5]\d',result[key]): raise ValueError('Use HH:MM for '+key)
    if 'eventStart' in result:
        value=result['eventStart']
        if not re.search(r'(Z|[+-]\d{2}:\d{2})$',value): raise ValueError('Event start requires a timezone offset')
        datetime.datetime.fromisoformat(value.replace('Z','+00:00'))
    if 'facebookUrl' in result and not result['facebookUrl'].startswith('https://'): raise ValueError('Facebook link must use HTTPS')
    for key,low,high in [('musicVolume',0,.5),('musicSpeed',.75,1.5)]:
        if key in data:
            value=data[key]
            if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value) or not low<=value<=high: raise ValueError('Invalid '+key)
            result[key]=value
    if 'announcements' in data:
        rows=data['announcements']
        if not isinstance(rows,list) or not 1<=len(rows)<=12: raise ValueError('Use 1 to 12 announcements')
        result['announcements']=[]
        for row in rows:
            if not isinstance(row,dict) or not all(isinstance(row.get(k),str) and row[k].strip() and len(row[k])<=limit for k,limit in [('title',80),('text',240)]): raise ValueError('Each announcement needs a title (80 characters) and message (240 characters)')
            result['announcements'].append({k:row[k].strip() for k in ['title','text']})
    return result

try:
    if STATE_FILE.exists(): STATE.update(clean(json.loads(STATE_FILE.read_text())))
except (ValueError,OSError) as error: print('Saved state could not be loaded:',error)

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs): super().__init__(*args,directory=str(ROOT),**kwargs)
    def log_message(self,*args): pass
    def json_response(self,data,status=200):
        body=json.dumps(data).encode();self.send_response(status)
        self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body)
    def allowed(self):
        port=self.server.server_port
        hosts={f'127.0.0.1:{port}',f'localhost:{port}'}
        return self.headers.get('Host') in hosts and self.headers.get('Origin',f'http://127.0.0.1:{port}') in {f'http://{host}' for host in hosts}
    def do_GET(self):
        if not self.allowed(): return self.json_response({'error':'Local access only'},403)
        parsed=urlparse(self.path)
        if parsed.path=='/api/state':
            with LOCK:
                query=parse_qs(parsed.query);client=query.get('client',[''])[0][:80]
                now=time.time()
                if client: CLIENTS[client]={'screen':query.get('screen',[''])[0][:150],'audio':query.get('audio',[''])[0][:100],'seen':now}
                active=[value for value in CLIENTS.values() if now-value['seen']<10]
                # Prune expired clients without retaining an unbounded history.
                for key in list(CLIENTS):
                    if now-CLIENTS[key]['seen']>=10: del CLIENTS[key]
                return self.json_response({'instance':INSTANCE,'settings':STATE,'version':VERSION,'commands':COMMANDS,'lastCommand':LAST_COMMAND,'clients':active})
        parts=Path(unquote(parsed.path)).parts
        if any(part.startswith('.') for part in parts if part not in ['/','.']): return self.json_response({'error':'Not served'},404)
        if parsed.path.endswith('/'): return self.json_response({'error':'Open /index.html'},404)
        super().do_GET()
    def do_POST(self):
        global STATE,VERSION,LAST_COMMAND
        if not self.allowed(): return self.json_response({'error':'Local access only'},403)
        if self.headers.get('Content-Type')!='application/json': return self.json_response({'error':'JSON required'},415)
        try:
            length=int(self.headers.get('Content-Length','0'))
            if not 0<length<=32768: raise ValueError('Request too large or empty')
            data=json.loads(self.rfile.read(length))
            with LOCK:
                if self.path=='/api/settings':
                    new={**STATE,**clean(data)}
                    temp=STATE_FILE.with_suffix('.tmp');temp.write_text(json.dumps(new,indent=2));temp.replace(STATE_FILE)
                    STATE=new;VERSION+=1
                elif self.path=='/api/command':
                    if not isinstance(data,dict) or data.get('action') not in ['social','announcement-next','announcement-prev','announcement-play','announcement-pause']: raise ValueError('Unknown command')
                    LAST_COMMAND+=1;COMMANDS.append({'id':LAST_COMMAND,'action':data['action']});del COMMANDS[:-20]
                else: return self.json_response({'error':'Not found'},404)
            self.json_response({'ok':True})
        except (ValueError,TypeError,OSError) as error: self.json_response({'error':str(error)},400)

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--port',type=int,default=4173);args=parser.parse_args()
    server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler)
    print(f'KICC Media Library: http://127.0.0.1:{args.port}/index.html\nOperator panel: http://127.0.0.1:{args.port}/operator.html',flush=True)
    try: server.serve_forever()
    except KeyboardInterrupt: server.server_close()
