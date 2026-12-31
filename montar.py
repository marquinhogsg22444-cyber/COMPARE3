# Depois de editar partes/topo.html ou partes/rodape.html, rode: python3 montar.py
import re,glob,os
for f in glob.glob('*.html'):
    t=open(f,encoding='utf-8').read(); pag=os.path.splitext(f)[0].replace('index','inicio')
    for tag,nome in (('header','topo'),('footer','rodape')):
        b=open(f'partes/{nome}.html',encoding='utf-8').read()
        if tag=='header': b=re.sub(r'<nav>.*?</nav>',lambda n:n[0].replace(f'data-r="{pag}"',f'data-r="{pag}" class="on"'),b,flags=re.S).replace(f'data-r="{pag}">{pag.capitalize()}</a>',f'data-r="{pag}" aria-current="page">{pag.capitalize()}</a>')
        t=re.sub(r'<%s.*?</%s>'%(tag,tag),lambda m:b,t,count=1,flags=re.S)
    open(f,'w',encoding='utf-8').write(t)
