# Criador de Face FC 27

App que **mede o rosto de uma foto e diz o que marcar no criador de personagem do EA SPORTS FC 27**: rosto inicial, peças, cor de pele, corte, barba e quanto mexer em cada slider, na ordem das telas do jogo.

Roda inteiro no navegador. A foto não sai do aparelho, não há IA generativa e, com o projeto baixado, funciona sem internet.

**[Abrir o app](https://araujogbs.github.io/criador-de-face-fc27/)**

![Receita gerada a partir de um rosto](docs/receita.jpg)

| Cabelo e barba | Comparar com o jogo |
|---|---|
| ![Miniaturas de cabelo em ordem de semelhança](docs/cabelo.jpg) | ![Foto e jogo lado a lado e misturados](docs/comparar.jpg) |

> As imagens de exemplo usam rostos do próprio jogo no lugar de fotos de pessoas.

## Como usar

Pelo site, é só [abrir o app](https://araujogbs.github.io/criador-de-face-fc27/). Para rodar no seu computador, precisa do [Node.js](https://nodejs.org) 22 ou mais novo. Não há dependências para instalar.

- **Windows:** dê dois cliques em `Iniciar.bat`.
- **Qualquer sistema:** rode `npm start` e abra <http://localhost:5227>.

Depois:

1. Escolha uma foto de frente, com luz boa e boca fechada. Com 2 ou 3 fotos, o app tira a média do formato.
2. Siga a receita no jogo, marcando cada item.
3. Tire uma imagem da tela com o personagem de frente e abra na etapa 8. O app compara com a foto e lista o que falta mudar, do mais importante para o menos.

## Como funciona

1. **Medição.** O MediaPipe Face Mesh acha 478 pontos 3D no rosto. O app gira a cabeça para ficar de frente e coloca tudo na mesma escala (`medir.js`).
2. **Peças.** Cada parte (testa, maxilar, nariz, boca...) é comparada com a mesma parte dos 31 rostos do jogo, por posição e formato (`comparar.js`).
3. **Sliders.** O efeito de 12 sliders foi medido dentro do jogo. A diferença entre a foto e a peça vira "some 12" ou "tire 8", e o que fica abaixo do ruído da medição é ignorado (`receita.js`).
4. **Aparência.** Pele, olhos e cabelo são lidos em CIELAB. O corte é comparado por 8 medidas e a barba por uma malha de 88 pontos, contra as miniaturas do jogo (`aparencia.js`).

O levantamento das opções do criador e dos valores medidos está em [docs/CATALOGO.md](docs/CATALOGO.md).

## Limites

- Foto de frente não mostra volume. Peso, orelhas e pescoço ficam para ajustar no olho.
- Selfie de perto aumenta o nariz, e a luz da foto muda a cor da pele.
- A calibração usou poucos personagens montados. O resultado é um bom ponto de partida, não uma cópia exata.
- Só o criador masculino, em português, foi catalogado.

## Estrutura

```
servidor.js        servidor local, só atende 127.0.0.1
app/               página e módulos do app
app/dados/         medidas dos rostos, cabelos e barbas do jogo
app/img/           miniaturas do criador
app/lib/           MediaPipe, para funcionar sem internet
docs/              catálogo do criador e imagens
testes/            testes automáticos
```

Rode os testes com `npm test`. A cada envio para a `main`, o GitHub roda os testes e, se passarem, publica o site.

## Créditos

Feito por [Gabriel Araújo](https://github.com/araujogbs). Usa o [MediaPipe](https://github.com/google-ai-edge/mediapipe), do Google (Apache 2.0, em `app/lib/LICENSE`).

Projeto de fã, sem vínculo com a Electronic Arts. EA SPORTS FC e as imagens do jogo pertencem à Electronic Arts.
