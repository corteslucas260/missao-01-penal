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

O leitor usa vozes sintéticas. O primeiro uso de um modelo local pode baixar cerca de 48 MB. Também é possível selecionar a voz do dispositivo. A voz do sistema pode usar serviços de fala do fornecedor.

## Execução

O projeto funciona sem compilação. Na pasta do projeto, execute `python3 -m http.server 8080` e abra [a página local](http://localhost:8080/). Para rodar os testes, use `node testes.mjs` com Node.js 22 ou superior. No GitHub Pages, selecione a raiz do ramo `main`.

- `index.html`, `app.mjs` e `style.css` formam a interface.
- `curso.mjs`, `base.mjs`, `tipos.mjs` e `treinos.mjs` compõem o banco. Os identificadores precisam permanecer estáveis para preservar a revisão de cada questão.
- `carreiras.mjs` e `cadernos.mjs` agrupam os planos e referências das bancas.
- `revisao.mjs` calcula o calendário de revisões.
- `audio/trechos.mjs` registra os intervalos de bytes dos áudios das 400 questões iniciais em blocos de 25 questões. As demais são sintetizadas pelo leitor. Os arquivos de pronúncia acompanham a versão atual dos enunciados.
- As atribuições e licenças estão nos arquivos de texto em `fonts`, `leitor`, `vozes.txt` e `lucide-LICENSE.txt`.

