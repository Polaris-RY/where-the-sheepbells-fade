"""Offline smoke test: run with Python + Playwright and an installed Chrome."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='chrome', args=['--enable-unsafe-swiftshader', '--disable-gpu-shader-disk-cache'])
    page = browser.new_page(offline=True, viewport={'width': 1120, 'height': 690})
    page.set_default_timeout(8000)
    errors = []
    page.on('pageerror', lambda e: (errors.append(str(e)), print(e)))
    page.on('console',lambda m: print(m.text) if m.type=='error' else None)
    # Drive the actual game loop at fixed time steps. Draw a WebGL frame at each new area.
    page.add_init_script('''const raf = window.requestAnimationFrame.bind(window);
        window.requestAnimationFrame=cb=>cb.name==='frame'?window.gameFrame=cb:raf(cb);''')
    page.goto((root / '双击试玩.html').as_uri())
    page.wait_for_url('**/WebDemo/index.html')
    ev = page.evaluate
    def setup():
        assert not errors
        ev('''()=>{
          const draw=renderer.render.bind(renderer);renderer.render=()=>{};
          window.run=n=>{for(let i=0;i<n;i++)gameFrame(prev+50)};
          window.drawArea=()=>{run(1);draw(scene,cam);return [chapter,area,step,renderer.info.render.calls]};
          window.go=(x,z)=>{
            const destination={x,z};
            for(let n=0;n<600&&dist(player,destination)>.23;n++){
              const angle=dir(player,destination)-yaw;
              const dx=Math.sin(angle),dz=Math.cos(angle);
              for(const [code,on] of Object.entries({KeyA:dx<-.36,KeyD:dx>.36,KeyW:dz>.36,KeyS:dz<-.36})){
                if(on!==down(code))dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code}));
              }
              run(1);
            }
            for(const code of [...keys])dispatchEvent(new KeyboardEvent('keyup',{code}));
            if(dist(player,destination)>2.35)throw Error(`blocked: ${chapter}:${step} ${JSON.stringify(player)} -> ${x},${z}`);
          };
        }''')
    def key(k,frames=1):
        page.keyboard.down(k); ev(f'run({frames})'); page.keyboard.up(k); ev('run(1)')
    def walk(x,z): ev(f'go({x},{z})')
    def click(text): page.locator('#choices button').filter(has_text=text).first.click()
    def area(name):
        info=ev('drawArea()'); print(info);assert info[1]==name and info[3]>0 and not errors
    setup();area('valley'); key('f',3);ev('run(22)');assert ev('count()')==1
    key('Escape');assert ev('paused');page.select_option('#typeSize','1.23');page.check('#lite');page.click('#resume')
    assert ev('!renderer.shadowMap.enabled')
    walk(0,-5);key('f',32);ev('run(24)');assert ev('count()')==3
    walk(-5,-14);walk(-5,-18);walk(-8,-18);key('f',15);ev('run(20)');assert ev('count()')==4
    walk(12,-22);key('f',32);key('Space',20);assert ev('heardWind&&count()===5')
    walk(1.55,-24);walk(1.55,-27.7);ev('run(55)');key('e',85);area('port')
    for name in ('port','shop','caravan','oasis','camp','giza','home'):
        area(name)
        for _ in range(14):
            if ev('area')!=name or ev('complete'):break
            event=ev('objective()');kind=event['kind'];print(name,ev('step'),kind)
            if name=='port' and ev('step')==5:walk(0,-14);walk(0,-4)
            if name=='port' and ev('step')==6:walk(0,-4);walk(0,-21)
            if name=='shop' and event['z']==-30:walk(8,-24)
            if name=='caravan' and ev('step')==1:
                key('Tab');assert ev('reading');key('Tab');assert not ev('reading')
            walk(event['x'],event['z']);key('q' if kind in ('lost','stones') else 'e');assert ev('trial?.kind')==kind
            if kind=='dream':
                for text in ['羊群','孩童','金字塔']:click(text)
                key('e',26)
            if kind=='oil':key('w',610)
            if kind=='stones':
                page.keyboard.down('e');ev('run(4)');key('Escape');page.click('#resume');page.keyboard.up('e')
                assert ev("trial.kind==='stones'&&trial.amount===0")
                key('e',13);ev('run(20)')
            if kind=='lost':click('拾起')
            if kind=='sword':ev('run(64)')
            if kind=='clean':
                rect=page.locator('#art canvas').bounding_box();x=rect['x'];y=rect['y'];w=rect['width'];h=rect['height']
                for j in range(5):
                    page.mouse.move(x+16,y+h*(j+.5)/5);page.mouse.down();page.mouse.move(x+w-10,y+h*(j+.5)/5,steps=4);page.mouse.up()
                ev('run(2)')
            if kind=='build':page.locator('#choices button').last.click();page.locator('#choices button').first.click()
            if kind=='map':click('船票');click('地图')
            if kind=='hawks':
                key('a',6);page.keyboard.down('Space');key('e',99);page.keyboard.up('Space')
            if kind=='still':key('w',30);ev('run(81)')
            if kind=='breath':
                for _ in range(3):key('Space',32)
                key('Space',43);assert ev("trial.kind==='flight'");area('camp');ev('run(920)')
            if kind=='dig':key('e',55)
            assert ev('trial?.kind')=='talk',ev('trial?.kind');key('e')
            if name=='shop' and ev('step')==6:
                page.reload();setup();assert ev('step===6&&level.rack.visible&&!level.tea.visible')
                assert ev("$('typeSize').value==='1.23'&&!renderer.shadowMap.enabled")
                key('Escape');page.uncheck('#lite');page.click('#resume')
        assert ev('complete') or ev('area')!=name
    assert ev('complete&&menu.open&&chapter===5')
    page.click('#browse');page.locator('#list button').nth(1).click();area('port');assert ev('step===0')
    page.click('#chapters');page.locator('#list button').first.click();area('valley');assert ev('count()===0 && sheep.every(s=>s.root.visible&&s.root.parent===scene)')
    assert not errors
    browser.close();print('PASS: five chapters, reload, ending, replay and menu')
