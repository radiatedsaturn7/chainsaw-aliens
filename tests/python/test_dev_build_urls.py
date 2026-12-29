import functools
import http.client
from http.server import ThreadingHTTPServer
from pathlib import Path
import sys
import tempfile
import threading
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / 'tools'))
from dev_server import DevHandler


class Handler(DevHandler):
    def do_POST(self):
        self._write_json(200, {'path': self.path})


class BuildUrlTests(unittest.TestCase):
    def test_versioned_assets_and_storage_share_the_original_server(self):
        with tempfile.TemporaryDirectory() as directory:
            Path(directory, 'index.html').write_text('current index')
            Path(directory, 'module.js').write_text('current module')
            server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Handler, directory=directory))
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                for method, path, expected in [
                    ('GET', '/__build/rob-cait-586/', b'current index'),
                    ('GET', '/__build/rob-cait-586/module.js?v=1', b'current module'),
                    ('POST', '/__build/rob-cait-586/__storage/file?folder=levels', b'{"path": "/__storage/file?folder=levels"}')
                ]:
                    connection = http.client.HTTPConnection(*server.server_address)
                    connection.request(method, path)
                    response = connection.getresponse()
                    self.assertEqual(response.status, 200)
                    self.assertEqual(response.read(), expected)
                    connection.close()
                connection = http.client.HTTPConnection(*server.server_address)
                connection.request('GET', '/__refresh')
                response = connection.getresponse()
                self.assertEqual(response.status, 200)
                self.assertIsNone(response.getheader('Clear-Site-Data'))
                self.assertIn(b'/__build/rob-cait-586/', response.read())
                connection.close()
            finally:
                server.shutdown()
                server.server_close()
                thread.join()


if __name__ == '__main__':
    unittest.main()
