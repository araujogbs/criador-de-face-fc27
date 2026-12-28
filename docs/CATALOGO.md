# Catálogo do criador do FC 27 (masculino, PT-BR)

Levantado direto no jogo em 26/12/2026. As imagens estão em `app/img`.

## Rostos prontos e peças
31 rostos: 9, 17, 23, 33, 43, 52, 57, 93, 99, 116, 134, 151, 170, 175, 202, 203, 226, 236, 241, 249, 260, 268, 294, 299, 304, 1001 a 1006.
As mesmas 31 numerações valem para Testa, Maxilar, Orelhas, Bochechas, Queixo, Pescoço, Olhos, Arco da sobrancelha, Nariz e Boca. Na grade, os rostos aparecem nesta ordem (a partir da linha 1, coluna 4): 23, 175, 170, 17, 260, 116, 249, 43, 52, 236, 93, 134, 33, 294, 9, 203, 241, 304, 57, 268, 99, 202, 226, 151, 299, 1001, 1002, 1003, 1004, 1005, 1006. `J` abre Combinar, que mistura duas peças. Dentes: Predefinidos + 6.

## Pele
| Opção | Quantidade |
|---|---|
| Tom de pele | barra contínua, claro → escuro |
| Cor da pele | 1 a 10 |
| Superfície da pele | Alinhar + 1 a 55 |
| Sardas | Nenhum + 18 |
| Pintas (2 espaços) | Nenhum + 12 |
| Cicatrizes | Nenhum + 38 |
| Maquiagem no rosto | Nenhum + 52 |
| Maquiagem nos lábios | Nenhum + 54 |

## Cor dos olhos (15)
Azul-claro, Azul médio, Azul, Verde-claro, Verde intenso, Verde, Avelã, Castanho-claro, Castanho, Castanho-escuro, Âmbar, Cinza-claro, Cinza, Violeta, Ouro.

## Cabelo
Cortes: 564 + Nenhum. Curto 256, Médio 141, Longo 128, Com acessórios 39. São 4 por linha; o app indica linha e coluna. O número foi lido só na 1ª coluna de parte das linhas.

Cor (35): Diamante puro, Loiro-claro, Loiro, Loiro com mechas, Loiro girassol, Ruivo laranja, Vermelho, Castanho avermelhado, Misto, Ruivo, Preto quente, Preto frio, Preto, Ouro-escuro, Castanho-escuro, Havana, Castanho médio, Castanho-claro, Ouro, Mel, Grafite, Prata, Cinza, Branco e 11 cores fantasia.

Barba e bigode: Nenhum + 52. Sobrancelhas: numeração salteada até 237. Formatos: Em formato de S, Ângulo suave, Ângulo pronunciado, Ponta caída, Reta, Arredondada. Arco: baixo, médio, alto. Qualquer número aceita qualquer formato e arco; a espessura vem do número. Das vistas no jogo, a mais grossa e preta é a 3 (a 2 é quase unida no meio).

## Modelar › Formato (sliders de 0 a 100)
O valor inicial muda conforme a peça escolhida; não é sempre 50.

**Esqueleto**
- Cabeça: Crânio, Coroa da cabeça, Parte de trás do crânio, Têmporas
- Testa: Parte superior, Parte inferior
- Arco da sobrancelha: Sobrancelhas, Centro das sobrancelhas, Parte externa superior
- Olhos: Olhos, Órbitas · Orelhas: Orelhas
- Nariz: Laterais do dorso, Centro do dorso, Parte superior do dorso, Nariz
- Bochechas: Bochechas · Boca: Boca, Parte superior externa
- Dentes: Caninos, Pontas dos caninos, Cúspides, Dentes superiores, Dentes inferiores
- Queixo: Queixo, Parte superior · Maxilar: Maxilar, Parte superior interna, Parte inferior interna

**Pele**
- Cabeça: Têmporas · Arco: Centro das sobrancelhas, Distância entre sobrancelhas
- Olhos (11): dobra da pálpebra, pálpebra inferior e pálpebra superior (central, externa, interna), cantos externo e interno
- Orelhas (5): externa superior, interna superior, interna inferior, Lóbulo, Tragus
- Nariz (9): seis partes das narinas e três da ponta · Bochechas (6)
- Boca (15): cantos, contornos, volume dos lábios superior e inferior, filtro labial, rugas dos cantos
- Queixo: Laterais, Cova · Maxilar: Maxilar

**Preenchimento**
Pescoço superior, Testa (laterais, centro), Olhos (pálpebras superior e inferior, bolsas), Orelhas (2), Nariz, Bochechas (6), Boca (laterais, lábio superior, lábio inferior), Queixo, Papada, Maxilar.

## Modelar › Peso e Definição
Peso e Gravidade usam uma área livre, sem número. Definição tem 27 áreas de 0 a 100, algumas com variações.

## Idade Visual
Área livre: para cima envelhece, para baixo rejuvenesce. Sem número. Rejuvenescer também engrossa os lábios. Para suavizar o vinco entre nariz e boca, use Modelar › Formato › Preenchimento › Bochechas › Parte interna inferior, em Menos.

## Efeito medido de cada slider (0 → 100)
Medida em relação ao tamanho do rosto. É o que o app usa para calcular quanto somar ou tirar.

| Slider | Mudança |
|---|---|
| Crânio, Fino ↔ Ampliar | 2,2% |
| Sobrancelhas, Baixo ↔ Cima | 1,3% |
| Olhos, Fino ↔ Ampliar | 2,1% |
| Olhos, Baixo ↔ Cima | 0,7% |
| Olhos, Maior ↔ Menor | 0,8% |
| Nariz, Fino ↔ Ampliar | 1,5% |
| Nariz, Baixo ↔ Cima | 0,8% |
| Boca, Fino ↔ Ampliar | 5,6% |
| Boca, Baixo ↔ Cima | 4,2% |
| Parte superior externa da boca, Baixo ↔ Cima | 1,2% |
| Queixo, Baixo ↔ Cima | 3,8% |
| Maxilar, Fino ↔ Ampliar | 3,6% |

## Como o app foi calibrado
Feito com duas pessoas montadas no jogo e capturas de tela com número conhecido. Com mais pessoas montadas, estes valores podem melhorar.

- **Câmera:** foto real e jogo deformam o rosto de jeitos diferentes. O desvio comum está em `camera`, dentro de `app/dados/rostos.json`, e é descontado de toda foto.
- **Cabelo:** oito medidas por miniatura (altura, linha da testa, largura, área, volume fora da cabeça, lateral, base, textura) em `app/dados/cabelos.json`. `ajuste` liga foto e miniatura.
- **Barba:** 88 pontos entre nariz e pescoço, mais o tipo de cada uma das 53 opções.
- **Ruído dos sliders:** de 6 a 20 pontos entre capturas do mesmo personagem. O app ignora diferença menor que isso.
- **Não medido:** peso, orelhas, pescoço, superfície da pele, sardas e cicatrizes.
