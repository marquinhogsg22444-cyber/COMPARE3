// FICHAS: edite só este arquivo. Vale para qualquer anúncio cujo nome combine com "modelo",
// inclusive os produtos que chegarem depois. Pesquisadas em 26/12/2026: confira antes de publicar.
const CAMPOS={ // linhas que aparecem sempre, por categoria
'Celulares':['Tela','Processador','Câmera','Bateria','Armazenamento','Memória RAM','Proteção','Peso'],
'Tablets':['Tela','Armazenamento','Memória RAM','Bateria','Peso'],
'Fones':['Formato','Cancelamento de ruído','Bateria','Proteção'],
'Caixas de som':['Potência','Bateria','Proteção'],
'Air fryers':['Capacidade','Potência','Voltagem'],
'Cafeteiras':['Capacidade','Potência','Voltagem'],
'Liquidificadores e mixers':['Capacidade','Potência','Voltagem'],
'Panelas elétricas':['Capacidade','Potência','Voltagem'],
'Chaleiras e sanduicheiras':['Capacidade','Potência','Voltagem'],
'Chuveiros':['Potência','Voltagem']};
const MODELOS=[
{nome:'iPhone 15',modelo:/iPhone 15(?! ?(Pro|Plus))\b/i,dados:{'Tela':'6,1 pol. OLED','Processador':'A16 Bionic','Câmera':'48 MP','Proteção':'IP68','Peso':'171 g'},
fontes:[['Apple','https://images.apple.com/iphone-15/specs'],['Vodafone','https://deviceguides.vodafone.co.uk/apple/iphone-15-ios-27/specifications']]},
{nome:'iPhone 16',modelo:/iPhone 16(?!e| ?(Pro|Plus))\b/i,dados:{'Tela':'6,1 pol. OLED','Processador':'A18','Câmera':'48 MP + 12 MP','Memória RAM':'8 GB','Proteção':'IP68','Peso':'170 g'},
fontes:[['Mobiles.co.uk','https://www.mobiles.co.uk/blog/iphone-16e-vs-iphone-16/']]},
{nome:'iPhone 16e',modelo:/iPhone 16e\b/i,dados:{'Tela':'6,1 pol. OLED','Processador':'A18','Câmera':'48 MP','Memória RAM':'8 GB','Proteção':'IP68','Peso':'167 g'},
fontes:[['Apple','https://www.apple.com/iphone-16e/specs'],['O2','https://o2.co.uk/help/phones-sims-and-devices/apple/iphone-16e-ios-18/specifications']]},
{nome:'Galaxy A57',modelo:/Galaxy.?A57\b/i,dados:{'Tela':'6,7 pol. Super AMOLED+ 120 Hz','Processador':'Exynos 1680','Bateria':'5000 mAh','Proteção':'IP68','Peso':'179 g'},
fontes:[['Oficina da Net','https://www.oficinadanet.com.br/smartphones/comparacao-samsung-galaxy-a57,samsung-galaxy-a17-5g']]},
{nome:'Galaxy A17',modelo:/Galaxy A17\b/i,dados:{'Tela':'6,7 pol. AMOLED 90 Hz','Câmera':'50 MP','Bateria':'5000 mAh','Proteção':'IP54','Peso':'190 g (4G) ou 192 g (5G)'},
fontes:[['Rei do Celular','https://reidocelular.com.br/celular/samsung-galaxy-a17'],['Tec Dica','https://tecdica.com.br/celulares/samsung-galaxy-a17-5g/']]}];
// Modelos antigos (para "Vale a pena trocar?"). Pesquisados em 26/12/2026.
const ap=(nome,modelo,tela,chip,peso,url)=>({nome,modelo,dados:{'Tela':tela,'Processador':chip,'Câmera':'12 MP + 12 MP','Proteção':'IP68',...(peso&&{'Peso':peso})},fontes:[['Fonte',url]]});
MODELOS.push(
ap('iPhone 11',/iPhone 11(?! ?(Pro))\b/i,'6,1 pol. LCD','A13 Bionic',null,'https://www.tomsguide.com/face-off/iphone-14-vs-iphone-11'),
ap('iPhone 12',/iPhone 12(?! ?(Pro|mini))\b/i,'6,1 pol. OLED','A14 Bionic',null,'https://www.digitaltrends.com/phones/iphone-12-vs-iphone-11/'),
ap('iPhone 13',/iPhone 13(?! ?(Pro|mini))\b/i,'6,1 pol. OLED','A15 Bionic','174 g','https://9to5mac.com/2022/10/17/iphone-13-vs-iphone-14-which-should-you-buy/'),
ap('iPhone 14',/iPhone 14(?! ?(Pro|Plus))\b/i,'6,1 pol. OLED','A15 Bionic','172 g','https://9to5mac.com/2022/10/17/iphone-13-vs-iphone-14-which-should-you-buy/'),
{nome:'Galaxy A14 4G',modelo:/Galaxy A14\b(?!.*5G)/i,dados:{'Tela':'6,6 pol. LCD','Câmera':'50 MP','Bateria':'5000 mAh','Proteção':'Sem certificação','Peso':'201 g'},fontes:[['Tecnoblog','https://tecnoblog.net/produtos/samsung-galaxy-a14-4g/']]},
{nome:'Galaxy A54 5G',modelo:/Galaxy A54\b/i,dados:{'Tela':'6,4 pol. Super AMOLED 120 Hz','Bateria':'5000 mAh','Proteção':'IP67','Peso':'202 g'},fontes:[['GameOverdrive','https://gameoverdrive.com.br/compara/celulares/samsung-galaxy-a54-5g/'],['Oficina da Net','https://www.oficinadanet.com.br/smartphones/samsung-galaxy-a54-5G']]});
