# Estimativa de queda

Aplicativo móvel que estima uma possível queda usando dados do acelerômetro do
celular. Quando o movimento detectado se parece com uma queda, o app registra o
evento na tela, vibra o aparelho e dispara uma notificação local para chamar a
atenção de quem estiver usando ou acompanhando o dispositivo.

## O que o projeto faz

O projeto monitora continuamente os movimentos do aparelho e classifica o estado
atual em três situações principais:

- Leitura estável: o aparelho está parado ou em movimento normal.
- Movimento suspeito: o sensor indica uma possível fase de queda livre.
- Alerta de queda: o app detecta um padrão compatível com queda e impacto.

Além do painel principal, o app mantém um histórico dos últimos eventos
detectados, mostrando o horário, o pico de aceleração e o motivo do disparo.

## Por que faz

Quedas podem acontecer rapidamente e nem sempre são percebidas por outras
pessoas no momento. A proposta do app é demonstrar como sensores presentes em um
celular podem ser usados para identificar sinais físicos de uma queda e acionar
um alerta imediato.

O objetivo não é substituir um equipamento médico ou profissional, mas criar uma
estimativa funcional baseada em sensores, com uma resposta visual e sonora que
facilita a validação do comportamento.

## Como faz

O app usa o acelerômetro para ler os valores dos eixos `x`, `y` e `z`. A cada
leitura, ele calcula a magnitude total da aceleração:

```text
magnitude = sqrt(x^2 + y^2 + z^2)
```

Essa magnitude representa a força medida pelo sensor em relação à gravidade. Em
repouso, a leitura costuma ficar próxima de `1 g`. Durante uma possível queda
livre, a magnitude cai bastante por um curto período. Depois, se houver impacto,
a magnitude sobe rapidamente.

O detector usa esse padrão em duas etapas:

- Primeiro procura uma fase curta de baixa aceleração, indicando possível queda
  livre.
- Depois procura um pico forte de aceleração, indicando impacto.

Também existe um critério de impacto extremo direto. Ele serve para registrar
casos em que o aparelho sofre uma colisão forte mesmo sem uma fase de queda
livre claramente capturada pelo sensor.

## Critérios usados

- Queda livre: magnitude menor ou igual a `0.48 g`.
- Impacto após queda livre: magnitude maior ou igual a `2.65 g`.
- Impacto extremo direto: magnitude maior ou igual a `3.35 g`.
- Janela máxima entre queda livre e impacto: `900 ms`.
- Intervalo entre leituras do sensor: `120 ms`.
- Tempo de espera após um alerta: `4500 ms`.

O tempo de espera evita vários alertas repetidos para o mesmo evento, já que o
sensor pode continuar oscilando logo depois de um impacto.

## O que foi implementado

- Interface principal com estado atual do monitoramento.
- Leitura contínua do acelerômetro.
- Cálculo da magnitude total do movimento.
- Máquina de estados para identificar queda livre, impacto e espera após alerta.
- Alerta visual quando uma possível queda é detectada.
- Vibração do aparelho no momento do alerta.
- Notificação local com horário, pico de aceleração e motivo do disparo.
- Histórico dos últimos cinco eventos detectados.
- Botão para pausar e retomar o monitoramento.
- Botão para testar o alarme manualmente.

## Organização do código

- `App.js`: monta a interface, controla os estados da tela e conecta sensores,
  detector e alarme.
- `index.js`: registra o componente principal da aplicação.
- `src/fallDetector.js`: concentra a lógica de cálculo e detecção de queda.
- `src/notifications.js`: configura permissões e envia notificações locais.
- `src/styles.js`: reúne os estilos visuais da aplicação.

## Como rodar localmente

Para executar o projeto no computador, é preciso ter o Node.js instalado. Depois
disso, instale as dependências do projeto:

```bash
npm install
```

Em seguida, inicie o servidor de desenvolvimento:

```bash
npm run start
```

O terminal abrirá um painel com opções de execução. Para testar em um celular,
instale o aplicativo Expo Go no aparelho e leia o QR Code exibido no terminal ou
no navegador. O celular e o computador precisam estar na mesma rede.

Também é possível abrir diretamente em um emulador ou simulador:

```bash
npm run android
npm run ios
```

Para testar no navegador:

```bash
npm run web
```

Os recursos de sensor, vibração e notificação funcionam melhor em aparelho
físico. No navegador, algumas leituras podem não existir ou ter comportamento
limitado.

Se o celular não conseguir se conectar ao servidor local, rode:

```bash
npx expo start --tunnel
```

Esse comando cria uma conexão externa para facilitar o acesso pelo aparelho em
redes com bloqueios ou configurações mais restritas.

## Como testar

Use primeiro o botão "Testar alarme" para validar a vibração, a notificação e o
registro no histórico sem depender do sensor.

Para testar a detecção por movimento, segure o aparelho com firmeza, simule uma
breve perda de apoio e interrompa o movimento com cuidado. O teste deve ser
feito sem arremessar ou derrubar o celular, pois o objetivo é validar o padrão
de leitura do sensor sem danificar o dispositivo.
