"""Real HTTP tests for shared settings, cross-client commands and persistence."""
import copy, importlib.util, json, tempfile, threading, unittest
from pathlib import Path
from http.server import ThreadingHTTPServer
from urllib.request import Request, urlopen
from urllib.error import HTTPError

spec=importlib.util.spec_from_file_location('media_server',Path(__file__).resolve().parents[1]/'scripts/media_server.py')
media=importlib.util.module_from_spec(spec);spec.loader.exec_module(media)

class MediaServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory();media.STATE_FILE=Path(cls.temp.name)/'state.json'
        cls.server=ThreadingHTTPServer(('127.0.0.1',0),media.Handler)
        cls.base=f'http://127.0.0.1:{cls.server.server_port}'
        cls.thread=threading.Thread(target=cls.server.serve_forever,daemon=True);cls.thread.start()
    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown();cls.server.server_close();cls.temp.cleanup()
    def setUp(self):
        media.STATE=copy.deepcopy(media.DEFAULTS);media.VERSION=1;media.COMMANDS.clear();media.LAST_COMMAND=0;media.CLIENTS.clear()
    def request(self,path,data=None,headers=None):
        request=Request(self.base+path,data=None if data is None else json.dumps(data).encode(),headers={'Content-Type':'application/json',**(headers or {})})
        try:
            with urlopen(request,timeout=3) as response:return response.status,response.read()
        except HTTPError as error:
            with error:return error.code,error.read()
    def test_settings_reach_separate_clients_and_persist(self):
        code,_=self.request('/api/settings',{'doorsTime':'10:15','musicVolume':.23,'eventStart':'2026-12-13T12:00:00+00:00'})
        self.assertEqual(code,200)
        a=json.loads(self.request('/api/state?client=operator&screen=operator.html')[1])
        b=json.loads(self.request('/api/state?client=obs&screen=countdown.html')[1])
        self.assertEqual(a['settings'],b['settings']);self.assertEqual(b['settings']['doorsTime'],'10:15')
        self.assertEqual(len(b['clients']),2)
        self.assertEqual(json.loads(media.STATE_FILE.read_text())['musicVolume'],.23)
    def test_invalid_settings_do_not_change_state(self):
        for invalid in [{'eventStart':'tomorrow'},{'eventStart':'2026-12-13T11:00:00'},{'doorsTime':'25:00'},{'musicVolume':2},{'announcements':[]},{'facebookUrl':'javascript:alert(1)'}]:
            self.assertEqual(self.request('/api/settings',invalid)[0],400)
        self.assertEqual(media.STATE,media.DEFAULTS)
    def test_commands_are_ordered_and_bounded(self):
        for i in range(25):self.assertEqual(self.request('/api/command',{'action':'social'})[0],200)
        state=json.loads(self.request('/api/state')[1]);self.assertEqual(state['lastCommand'],25)
        self.assertEqual(len(state['commands']),20);self.assertEqual(state['commands'][0]['id'],6)
        self.assertEqual(self.request('/api/command',{'action':'delete-everything'})[0],400)
    def test_all_source_assets_are_served_and_private_files_are_not(self):
        for path in ['/operator.html','/assets/media-runtime.js','/christmas%20theme/countdown_slide.html','/assets/church-settings.js']:
            self.assertEqual(self.request(path)[0],200,path)
        for path in ['/.git/config','/bible-overlay/.env','/.kicc-media-state.json']:
            self.assertEqual(self.request(path)[0],404,path)
        self.assertEqual(self.request('/api/settings',{'doorsTime':'09:00'},{'Origin':'https://example.com'})[0],403)

if __name__=='__main__':unittest.main(verbosity=2)
