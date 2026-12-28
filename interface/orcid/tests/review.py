"""Browser integration tests. Synthetic input, no service traffic."""
from pathlib import Path
import json
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ID = '0000-0000-0000-0001'  # synthetic checksum-valid string for the stub only
BASE = '/' + ID
WORK = dict(path=BASE+'/work/5', visibility='PUBLIC', title={'title': {'value': 'One'}},
            **{'put-code': 5, 'publication-date': {'year': {'value': '2010'}},
               'external-ids': {'external-id': [{'external-id-type': 'doi',
               'external-id-relationship': 'SELF', 'external-id-value': '10.0000/test'}]}})
DATA = {'path': BASE+'/works', 'group': [{'work-summary': [WORK]}]}

def file(name, content):
    return {'name': name, 'mimeType': 'application/octet-stream', 'buffer': content.encode()}

def test():
    with sync_playwright() as engine:
        browser = engine.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
        page = browser.new_page(viewport={'width': 375, 'height': 812})
        requests, errors = [], []
        page.on('pageerror', lambda e: errors.append(str(e)))
        def handle(route):
            requests.append(route.request)
            route.fulfill(json=DATA, headers={'Access-Control-Allow-Origin':'*'})
        page.route('https://**/*', handle)
        page.goto((ROOT/'Inquisitio.html').as_uri())
        bib = '''% sample
@book{k, title={O{n}e}, year=2010, doi={https://doi.org/10.0000/TEST}}
@book(k2, title="One", year={2010}, note={Placeholder}, doi={10.0000/other})
@book{k3, title={<img src=x onerror=alert(1)>}, year=2011}'''
        page.set_input_files('#bib',file('a.bib',bib))
        page.set_input_files('#works',file('works.json',json.dumps(DATA)))
        page.click('#run')
        page.wait_for_selector('#status:not(:empty)')
        assert page.locator('#report').is_visible(),page.inner_text('#status')
        assert not requests and not page.locator('img').count()
        assert page.evaluate('document.body.scrollWidth <= innerWidth')
        with page.expect_download() as event:
            page.click('#save')
        receipt = json.loads(event.value.path().read_bytes())
        rows=receipt['body']['results']
        assert [r['status'] for r in rows]==['Correspondence','Review','No match observed']
        assert 'Different DOI' in rows[1]['flags'] and 'Review source note' in rows[1]['flags']
        assert rows[0]['matches'][0]['basis']=='DOI'
        page.reload()
        page.set_input_files('#prior',file('receipt.json',json.dumps(receipt)))
        page.wait_for_selector('#restore')
        assert not requests
        page.select_option('#mode','prior')
        page.set_input_files('#bib',file('a.bib',bib))
        page.click('#run')
        page.wait_for_selector('#report')
        assert 'Same ORCID input bytes' in page.inner_text('#details')
        assert not requests
        page.select_option('#mode','live')
        WORK['title']['title']['value']='Revised'
        page.click('#run')
        page.wait_for_selector('#report')
        assert len(requests)==1 and requests[0].method=='GET'
        assert requests[0].url=='https://pub.orcid.org/v3.0'+BASE+'/works'
        assert 'Changed · 5' in page.inner_text('#details')
        assert 'DOI metadata differs' in page.text_content('#details')
        page.route('https://**/*',lambda r:r.fulfill(status=503,headers={'Access-Control-Allow-Origin':'*'}))
        page.click('#run')
        page.wait_for_function("document.querySelector('#status').textContent.includes('paused')")
        assert not page.locator('#report').is_visible()
        page.select_option('#mode','file')
        page.set_input_files('#works',file('export.bib','@book{e, title={One},year=2010}'))
        page.click('#run')
        page.wait_for_selector('#report')
        assert 'Title and year' in page.text_content('#details')
        receipt['body']['purpose']='changed'
        page.set_input_files('#prior',file('bad.json',json.dumps(receipt)))
        page.wait_for_function("document.querySelector('#status').textContent.includes('checksum')")
        assert not errors,errors
        browser.close()
        print('Browser checks passed')

if __name__=='__main__':
    test()
