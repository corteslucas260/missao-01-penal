# Missão 01 · Direito Penal

Caderno de treino para concursos policiais, com correção comentada, leitura em português do Brasil e revisões espaçadas.

## Como estudar

1. Escolha seu concurso no alto da página.
2. Em **Montar treino**, escolha o assunto, o formato, a dificuldade e a quantidade de questões.
3. Confirme a resposta para ver o comentário e a próxima data de revisão. Em **Provas originais**, abra o PDF da banca, leia o item indicado e marque a resposta no aplicativo.
4. Abra **Revisões** para recuperar erros ou rever acertos. No perfil, escolha o primeiro nome ou a forma de tratamento desejada.

O banco contém 2.639 questões, com 2.098 itens de certo ou errado e 541 questões de múltipla escolha. A seleção inclui 2.492 questões de Direito Penal e 147 de áreas relacionadas. Na seção de provas há 536 itens indexados em 37 cadernos. Alguns itens também têm uma versão adaptada no treino. Os gabaritos originais correspondem à época da prova e a legislação pode ter mudado.

## Progresso e privacidade

Este site público não pede senha. O progresso, o nome informado, os favoritos, os links individuais e as revisões ficam no armazenamento local do navegador. Quem usa o mesmo perfil do navegador pode vê-los. Limpar os dados do site apaga esses registros. Cada endereço de hospedagem tem o próprio histórico.

Todas as leituras usam o Cadu, inclusive as alternativas, as chamadas do Cabo L Silva e as correções. A narração automática, a leitura das alternativas e as chamadas podem ser ajustadas em **Voz do Cadu**. Preferências antigas de outro leitor são ignoradas, sem alterar o progresso.

As saudações personalizadas são sintetizadas no navegador, sem enviar o nome a um serviço externo. O modelo e os dados de pronúncia podem consumir até 48 MB no primeiro uso. Para nomes que o leitor não reconhece ou em caso de falha na saudação, há uma mensagem geral gravada com o próprio Cadu. A pronúncia de nomes pouco comuns pode variar. Se a leitura de uma questão falhar, o site permite tentar novamente sem trocar de voz.

## Execução

O projeto funciona sem compilação. Na pasta do projeto, execute `python3 -m http.server 8080` e abra [a página local](http://localhost:8080/). Para rodar os testes, use `node testes.mjs` com Node.js 22 ou superior. No GitHub Pages, o site é publicado a partir da raiz do ramo `gh-pages`.

- `index.html`, `app.mjs` e `style.css` formam a interface.
- `curso.mjs`, `base.mjs`, `tipos.mjs` e `treinos.mjs` compõem o banco. Os identificadores precisam permanecer estáveis para preservar a revisão de cada questão.
- `carreiras.mjs` e `cadernos.mjs` agrupam os planos e referências das bancas.
- `revisao.mjs` calcula o calendário de revisões.
- `audio/trechos.mjs` registra os intervalos de bytes dos áudios das 400 questões iniciais em blocos de 25 questões. As demais são sintetizadas pelo leitor. Os arquivos de pronúncia acompanham a versão atual dos enunciados.
- As atribuições e licenças estão nos arquivos de texto em `fonts`, `leitor`, `vozes.txt` e `lucide-LICENSE.txt`.

