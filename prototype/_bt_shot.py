import sys, os
sys.path.insert(0, r"C:\Users\52616\AppData\Local\Doubao\User Data\Default\.doubao\agent_mode\workspace\.skills\html\scripts")
from shot import open_page

with open_page(r"I:\game\prototype\index.html", width=390, height=844) as pg:
    pg.evaluate("""() => {
      for(let i=0;i<40;i++){
        const b=document.querySelector('[data-act=tick]'); if(b) b.click();
        const o=document.querySelector('[data-act=opt]'); if(o) o.click();
      }
    }""")
    pg.wait_for_timeout(200)
    pg.click("[data-tab=dao]")
    pg.wait_for_timeout(200)
    try:
        pg.click("[data-act=arena]")
    except Exception as e:
        print("arena click fail", e)
    pg.wait_for_timeout(1200)
    pg.click("[data-act=btspeed]")
    pg.wait_for_timeout(12000)
    pg.screenshot(path=r"I:\game\prototype\shot_bt_end.png")
    print("done", pg.evaluate("document.getElementById('btC')?document.getElementById('btC').innerText.slice(0,300):'NOBT'"))
    print("errors:", pg.errors)