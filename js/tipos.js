// Só duelam produtos do mesmo tipo. Vale também para produtos novos.
(()=>{const T=[
[/liquidificador/i,'Liquidificadores'],[/batedeira/i,'Batedeiras'],[/mixer/i,'Mixers'],[/multiprocessador|processador|triturador/i,'Processadores de alimentos'],[/espremedor/i,'Espremedores'],
[/chaleira/i,'Chaleiras'],[/sanduicheira/i,'Sanduicheiras'],[/panela.*press/i,'Panelas de pressão'],[/panela.*arroz/i,'Panelas de arroz']];
const MISTAS=['Liquidificadores e mixers','Chaleiras e sanduicheiras','Panelas elétricas','Casa e outros','Acessórios'];
PRODUTOS.forEach(p=>{if(!MISTAS.includes(p.categoria))return;
const m=/cabo|borrach|pe[çc]a|copo para|refil/i.test(p.nome)?null:T.find(t=>t[0].test(p.nome));p.tipo=m?m[1]:''})})();
