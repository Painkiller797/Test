"""Builds the claude.ai preview page: python3 tools/preview.py index.html out.html
The preview viewer blocks other sites' iframes, so the button that loads the Google map is left out."""
import re, sys
h = open(sys.argv[1], encoding="utf-8").read()
h, n = re.subn(r'<button type="button" class="btn btn-small" id="map-load">.*?</button>', '<button type="button" id="map-load" hidden></button>', h, flags=re.S)
assert n == 1
h = h.replace("</title>", '</title>\n  <meta name="claude:search" content="Website for a holiday house rental near Rovinj, Croatia. Visitors browse photos, amenities, distances and reviews, check an availability calendar and prepare a booking enquiry. Scroll-animated page in teal, coral and cream, in four languages.">', 1)
# Keeps a half-filled enquiry form when a new preview version reloads the page.
HOT = r'''<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>'''
h = h.replace('</body>', HOT + '\n</body>', 1)
open(sys.argv[2], "w", encoding="utf-8").write(h)
