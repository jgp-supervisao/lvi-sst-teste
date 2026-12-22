# LV SST · SP-123 — versão online

| Arquivo | O que é |
|---|---|
| `index.html` | **Tela inicial**: login, menu lateral (Painel principal, Aplicar nova LV, Registro avulso, Análise de dados, LVIs, Observações, Admin) e o **Painel principal** (filtros, indicadores, mapa, inspeções recentes e OBS em aberto). No rodapé: Modo teste, Trocar minha senha e Usuários (admin). Sem internet, os dois botões continuam funcionando e o Painel volta quando a conexão voltar. O papel `consulta` vê só o Painel. |
| `lv.html` | A LV de pauta fixa. Ao concluir, gera o PDF como antes e envia a LV completa, as fotos e o PDF ao banco. |
| `avulso.html` | Inspeção aberta / OBS avulsa: cabeçalho e apontamentos livres. Ao finalizar, gera o PDF e envia ao banco. |
| `usuarios.html` | **Usuários** (só admin): cadastrar usuários, mudar nome/papel/ativo e **definir senha provisória** de qualquer um, sem depender de e-mail. Acesso pela tela de início › “Usuários (cadastro e senhas)”. |
| `nuvem.js` | Rascunhos na conta do usuário (Rev8): espelha os rascunhos do aparelho no Supabase e traz os feitos em outros aparelhos. |
| `consulta.html` | Só redireciona para a tela inicial (para links antigos continuarem funcionando). |
| `supabase/functions/gerenciar-usuarios` | Função de servidor usada pela página Usuários (já publicada no projeto pelo Claude). |
| `supabase/schema.sql` | Cria o banco: tabelas, permissões, funções e a pasta de fotos/PDFs. |

# Go-live · passo a passo

**Etapa A** prepara o banco e as páginas. **Etapa B** é um ensaio em modo teste. **Etapa C** é a virada para o uso real.

## Etapa A · Preparar

### A1. Banco no Supabase
> ✓ **Itens 1 e 3 já feitos pelo Claude em 26/11/2026** (projeto `fvmidzcpdtjzddmwwrox`): banco criado, alertas de segurança tratados e ensaio de gravação concluído sem deixar dados. As instruções abaixo ficam para referência, caso precise recriar o projeto.

1. No projeto do Supabase (região **South America (São Paulo)**), menu **SQL Editor › New query**: cole todo o `supabase/schema.sql` › **Run** › deve aparecer "Success".
   *Com o conector do Supabase ligado no Claude, este passo pode ser feito pelo Claude.*
2. *(Recomendado, não obrigatório)* **Authentication › Sign In / Providers**: desligue **"Allow new users to sign up"**. Mesmo com essa chave ligada, o banco já está protegido: todo usuário novo nasce **inativo** e não vê nada até um admin marcar `ativo` = ✓ em **Table Editor › perfis**.
3. **Project Settings › API Keys**: copie a **Project URL** e a chave **publishable** (ou **anon public**). Nunca use a chave `secret`/`service_role` nas páginas.

### A2. Usuários
1. **Authentication › Users › Add user › Create new user**: e-mail e senha, com **Auto Confirm User** marcado. Comece por você.
2. **Table Editor › perfis**: para cada usuário, ajuste:
   - `nome`: nome completo. É o que vai no campo Inspetor e no PDF.
   - `papel`:
     - `inspetor`: preenche e envia, vê tudo e edita as próprias inspeções, mesmo depois de enviadas. Não apaga nem muda a situação dos OBS.
     - `consulta`: só vê (ex.: DER, cliente).
     - `admin`: faz tudo, inclusive editar e apagar qualquer inspeção, mudar a situação dos OBS e apagar os testes. **Coloque você como `admin`.**
   - `ativo`: **marque ✓ para liberar o acesso** (todo usuário novo nasce inativo). Desmarque para bloquear alguém sem apagar o histórico.
3. Senha esquecida: **Authentication › Users › (usuário) › Send password recovery**, ou apague e crie de novo.

### A2b. Senhas
- **Trocar a própria senha:** tela de início › “Trocar minha senha”.
- **Esqueci minha senha:** na tela de login. O Supabase manda um link por e-mail. **Atenção:** sem um servidor de e-mail próprio (SMTP), o Supabase só entrega e-mails para os membros da equipe do projeto (hoje, só você). Para os demais usuários, use a página **Usuários › Definir senha** até configurar o SMTP.
- **Para o link do e-mail abrir o site certo:** em **Authentication › URL Configuration**, ponha em *Site URL* o endereço do GitHub Pages (`https://SEU-USUARIO.github.io/lv-sst/`) e em *Redirect URLs* acrescente `https://SEU-USUARIO.github.io/lv-sst/**`.
- **SMTP (opcional, para o “Esqueci minha senha” funcionar para todos):** **Authentication › Emails › SMTP Settings**, com um serviço como Resend, Brevo ou o SMTP da empresa (host, porta, usuário, senha e remetente).

### A3. Configurar as páginas
> ✓ **Já feito**: os quatro arquivos deste pacote já estão com a URL e a chave publishable do projeto.

Nos **quatro** arquivos (`index.html`, `lv.html`, `avulso.html`, `consulta.html`), troque estas duas linhas pelos valores do passo A1.3:

```js
const SUPABASE_URL = "COLE_AQUI_A_URL_DO_PROJETO";
const SUPABASE_KEY = "COLE_AQUI_A_CHAVE_PUBLISHABLE_OU_ANON";
```

A chave publishable pode ficar visível: sem login ela não dá acesso a nada. Quem protege os dados são as regras do banco.

### A4. Publicar no GitHub Pages
1. GitHub › **New repository** (ex.: `lv-sst`) › **Public** › Create. No plano gratuito, o Pages exige repositório público: o código fica visível, mas os dados ficam no Supabase, protegidos por login.
2. **Add file › Upload files**: envie `index.html`, `lv.html`, `avulso.html`, `consulta.html`, `README.md` e a pasta `supabase` › **Commit changes**.
3. **Settings › Pages**: *Source* = **Deploy from a branch**, *Branch* = **main** / **(root)** › Save.
4. Em 1 ou 2 minutos, o endereço fica pronto: `https://SEU-USUARIO.github.io/lv-sst/`

Para atualizar depois: no repositório, abra o arquivo › ✏️ editar, ou faça o upload de novo › Commit.

## Etapa B · Ensaio em modo teste

1. Abra o endereço no celular, entre e use **Adicionar à tela de início**.
2. Na tela de início, ligue **Modo teste**. Aparece a faixa amarela "MODO TESTE".
3. Teste à vontade. Sugestão de roteiro:
   - [ ] LV completa com NC, CI e fotos › concluir › PDF com marca "TESTE" e código `#T001_…`
   - [ ] Desvio avulso com 2 apontamentos › finalizar
   - [ ] LV sem internet (modo avião) › concluir › religar a internet › conferir que foi enviada sozinha
   - [ ] Painel: filtros, "Ver OBS", fotos, PDF, CSV; mudar a situação de um desvio (admin)
   - [ ] Editar uma inspeção pelo Painel, de outro aparelho
   - [ ] Entrar com um usuário `inspetor` e um `consulta` e conferir o que cada um pode fazer
4. Quando terminar: **Painel › Apagar todos os testes** (só admin). Isso remove do banco todas as inspeções de teste, com OBS, fotos e PDFs. As reais não são afetadas.
5. Na tela de início, desligue o **Modo teste** e responda **OK** para apagar também os rascunhos e fotos de teste do aparelho. Faça isso em cada aparelho usado no teste.

**O que o modo teste garante**
- Código próprio: `#T001`, `#T002`…, com PDF marcado "TESTE".
- Os testes não consomem o número real nem a ordem do dia.
- Os testes ficam fora do Painel real, e as inspeções reais ficam fora do Painel de teste.
- No aparelho, os rascunhos de teste ficam separados dos reais.
- Depois de apagados, não sobra nada nas tabelas nem nos arquivos. Só os registros técnicos de acesso do próprio Supabase continuam lá, e eles expiram sozinhos.

## Etapa C · Virada para o uso real

1. Confirme que o **Modo teste está desligado** em todos os aparelhos: não pode aparecer a faixa amarela.
2. Cadastre os demais usuários (A2) e mande a cada um o endereço, o e-mail e a senha.
3. A primeira inspeção real recebe **#033** (as #001–#032 são as LVs antigas importadas). LV e OBS avulsa seguem a mesma sequência.
4. Nas primeiras semanas, confira no Painel se tudo chega, e de vez em quando exporte os CSV como cópia de segurança.

## Como funciona no dia a dia

- **Login**: o inspetor entra uma vez. O aparelho lembra o acesso e o nome do inspetor é preenchido sozinho.
- **Sem sinal em campo**: a LV continua funcionando e salvando no aparelho, como antes. Ao concluir sem internet, a LV fica marcada como **"⚠ Ainda não enviada ao banco"** e é enviada sozinha quando a conexão voltar. Também dá para tocar em **Enviar ao banco** na faixa verde.
- **Proteção**: se a LV concluída ainda não foi enviada, a página avisa antes de "Nova LV" ou de sair.
- **Código da inspeção** (LV e avulsa): `#036_SP-123-LVI-SST-26.11.26-2_Pavimentação`
  - `#036`: número da aplicação, sequencial geral (LV e avulsa), começando em **#033**. Com internet, o banco sugere o próximo número e recusa números repetidos. Sem internet, a página sugere o próximo número pelo histórico do aparelho: confira antes de concluir.
  - `26.11.26`: data (AA.MM.DD).
  - `-2`, `-3`…: só a partir da 2ª inspeção do mesmo dia (a 1ª fica sem sufixo). Com internet, a ordem do dia também é sugerida pelo banco.
  - `_Pavimentação`: a frente/atividade, com espaços trocados por `_`.
  - Para mudar o número inicial, troque `32` na função `proxima_numero` do `schema.sql` e `NUMERO_INICIAL` no `lv.html` e no `avulso.html`.
- **Correção**: o autor pode corrigir a própria LV a qualquer momento, e o administrador pode corrigir qualquer uma. Só o **administrador** apaga.
  - **No aparelho onde a LV foi feita**: faixa verde › **Reabrir para correção**.
  - **De qualquer aparelho**: na tela inicial, caixa *Inspeções* do Painel › **Editar**. Vale para LV e para OBS avulsa. O botão aparece nas LVs do próprio usuário, e em todas para o admin. A LV abre no app com as fotos, em modo de correção. Ao concluir de novo, o registro é atualizado e o inspetor original é mantido. Itens que deixaram de ser NC saem da lista, e a situação das NCs que continuam é mantida.
  - **Apagar**: na caixa *Inspeções* › **Apagar**. Remove a LV, as NCs, as fotos e o PDF, sem volta.
- **CI** (correção imediata) entra na lista já como **Encerrada**. Respostas C e NA ficam só na LV completa.
- **Código do desvio**:
  - da LV = código da LV + grupo.item, ex.: `#036_SP-123-LVI-SST-26.11.26_Pavimentação-03.05`;
  - do avulso = código da inspeção + número do apontamento, ex.: `#037_SP-123-LVI-SST-26.11.26-2_Drenagem-A01`.
- **Desvio avulso depois de finalizado**: continua editável no aparelho. Qualquer alteração fica marcada como **"⚠ Alterações ainda não enviadas"** até você tocar em *Finalizar* de novo (gera o PDF e envia) ou em *Enviar ao banco*. Pode ser finalizado sem apontamentos, e aí o PDF registra que nenhum desvio foi identificado.
- **Tela de início**: avisa se há LV ou inspeção avulsa concluída neste aparelho que ainda não foi enviada ao banco.

## Novidades da Rev8

- **Menu lateral** no lugar dos botões do topo: Painel principal, Aplicar nova LV, Registro avulso, Análise de dados, LVIs, Observações e Admin. No computador, ele pode ser recolhido para mostrar só os ícones. No celular, abre pelo ☰, e o botão **+** no canto dá acesso rápido a Nova LV e Registro avulso. Cada perfil vê só o que pode usar.
- **Painel principal** enxuto: filtros, indicadores, mapa das inspeções, as 5 inspeções mais recentes e as 5 OBS em aberto, com "Ver todas". Gráficos, mapas de calor e recorrência foram para **Análise de dados**. A lista completa de LVIs (lote, CSV, Word, reinspeção, exclusão) fica em **LVIs**, e a de OBS (filtros, CSV, fluxo da executora) em **Observações**.
- **Rascunhos vinculados ao login**: o rascunho continua sendo salvo na hora no aparelho e, com internet, sobe com as fotos para a conta do usuário (tabela `rascunhos` e bucket privado `rascunhos`). Assim aparece em "Meus rascunhos" em qualquer aparelho em que ele entrar. A versão mais recente prevalece. Rascunho finalizado ou excluído sai do servidor. Os rascunhos que já estavam nos celulares sobem sozinhos na primeira abertura da Rev8.
- **Validade dos rascunhos: 5 dias** depois da última alteração (antes, 3).
- **Pergunta 10.2**: o texto passa a dizer "acionado automaticamente ao engatar a ré".
- Banco: `supabase/rev8.sql` (já aplicado no projeto). Registros avulsos #001 a #003 de 11/12/2026 apagados; a numeração dos registros avulsos recomeça em #001.

## Novidades da Rev7

- **“Outros?” com C:** ao marcar C em qualquer pergunta “Outros?”, abre o campo obrigatório “O que estava conforme” e a opção de anexar fotos. Sai no PDF e no Word como “Item conforme”, em verde. Não gera OBS.
- **“OBS avulsa” passou a se chamar “Registro avulso · SST”** em todas as telas (o código continua com a sigla AVU).
- **Registro avulso — OBS ou registro de ação:** em cada apontamento, “Recomendação de correção”, “Criticidade” e “Prazo” ficaram opcionais (“se for OBS”). Com recomendação, o apontamento é **OBS** (criticidade e prazo passam a ser obrigatórios e ele segue para a executora). Sem recomendação, é um **registro de ação em campo**: nasce com situação “Registro”, não entra em OBS em aberto, indicadores, gráficos nem recorrência. No painel, aparece em “Tipo → Registros de ação” e em “Ver OBS” da inspeção.
- **Reinspeção:** botão “🔁 Reinspecionar” em cada LVI do painel. Ao escolher na LVI nova um Local que já teve LVI, o app também oferece fazer como reinspeção.
  - O cabeçalho vem da LVI anterior (data, hora e GPS novos). As respostas anteriores aparecem em **cinza** e só contam depois de confirmadas (“Manter”, por pergunta, ou “Manter as respostas C/NA deste tema”). Nas NC e CI o texto anterior aparece como referência (“usar o texto anterior”) e as fotos precisam ser novas.
  - **Todas as OBS em aberto do mesmo local** (de LVIs e de registros avulsos) aparecem para verificar: ✅ Regularizada (encerra a OBS com a foto da verificação), ⚠️ Persiste ou 🔶 Parcial (a mesma OBS continua aberta, sem duplicar; pode ganhar nova criticidade e novo prazo). Texto e foto são obrigatórios.
  - A pergunta acompanha a verificação: Persiste/Parcial → NC “OBS mantida” (não cria OBS nova); Regularizada → C.
  - NC de novo num item cuja OBS já tinha sido encerrada → OBS nova marcada como **Reincidente**.
  - Na tela, no PDF e no Word, a verificação de cada OBS aparece **junto da respectiva pergunta**; só as OBS de registros avulsos (que não têm pergunta) ficam num quadro antes dos temas. No painel, a OBS mostra “🔎 Verificada em campo” e o histórico registra a verificação; a LVI mostra “🔁 Reinspeção da #…”.
- Banco: script `supabase/rev7.sql` (também no fim do `schema.sql`).

## Novidades da Rev6

- **Numeração reiniciada:** a LVI de teste #038 e a OBS dela foram apagadas; a próxima LVI é a **#033**.
- **Apagar LVI com justificativa:** o inspetor apaga só as LVIs dele; o administrador, qualquer uma. A justificativa é obrigatória. As LVIs antigas (#001 a #032) não têm mais o botão Apagar.
- **Arquivo de LVIs excluídas (Admin → 🗑 LVIs excluídas):** cópia completa de cada LVI apagada, com as OBS e o histórico, quem apagou, quando e por quê. O PDF e as fotos continuam guardados.
- **Numeração ao apagar:** se a LVI apagada era a última, o número volta a ficar livre; se não era, o número fica reservado e não é reaproveitado.
- **Word (.docx):** ao concluir a LVI aparece “Baixar em Word”, com o mesmo conteúdo do PDF (cabeçalho, resultado, perguntas, OBS e fotos). No painel, cada LVI tem também o botão “Word”.
- **Voltar ao painel:** a janela de concluir a LVI tem “Voltar ao painel” em todas as etapas (antes de concluir, a LVI fica como rascunho).
- **Envio em lote (LVI):** em “Meus rascunhos de LV”, o botão “Concluir e enviar em lote” mostra as LVIs do inspetor, marca as completas e, de uma vez, numera, gera o PDF e transmite cada uma. No fim, dá para baixar os PDFs num .zip.
- **Baixar em lote (painel):** na caixa Inspeções, “⬇ Baixar em lote” permite marcar inspeções e baixar os PDFs (e o Word das LVIs) num único .zip.
- **Mapa das inspeções:** novo bloco no painel com um ponto por inspeção (cor pela conformidade; avulsas em azul), respeitando o período e os filtros.
- Banco: script `supabase/exclusao_v6.sql` (já aplicado; também no fim do `schema.sql`). Novo arquivo `word.js`.

## Novidades da v5

- **Km sem o “+”:** o inspetor digita só os números e o campo coloca o “+” sozinho antes dos 3 últimos dígitos (10600 → 010+600). O teclado do celular abre só com números.
- **Foto da galeria ou do computador:** nas perguntas da LV e nos apontamentos da OBS avulsa há duas opções: “Câmera” (tira a foto na hora) e “Galeria / arquivo” (escolhe uma ou várias fotos já salvas no celular ou no computador).
- **Revisão no topo:** o cabeçalho de todas as telas mostra a revisão do app (“Rev. 5”).
- **Novo logo JGP:** redesenhado em vetor (fica nítido em qualquer tela e no PDF), no lugar do “JGP” em texto.

## Novidades da v4

- **Encarregado / Responsável:** virou uma lista de seleção com todos os nomes cadastrados em ⚙ Admin → Listas do formulário, mais a opção “Outro (digitar o nome)”. Antes, o campo só mostrava o nome que combinava com o texto já preenchido. Vale para a LV e para a OBS avulsa.
- **Rascunho na tela inicial:** ao salvar um rascunho e voltar à tela inicial (pelo botão, pelo “Início” ou pelo voltar do celular), a lista “Meus rascunhos” já aparece atualizada.
- **Voltar depois de concluir:** depois de concluir uma OBS avulsa ou uma LV, o botão “Voltar ao painel” leva de fato à tela inicial (antes só fechava a janela e deixava a pessoa no formulário). Ao lado ficam “Registrar outra OBS avulsa” / “Aplicar outra LV”. Se a inspeção já está no banco, o aparelho é limpo para a próxima começar em branco; se ainda não foi enviada, o app avisa e ela continua guardada no aparelho.
- **Código próprio da OBS avulsa:** a OBS avulsa deixou de usar o código da LV. Agora tem sequência própria, começando em #001, com a sigla **AVU** no lugar de LVI e sem o sufixo de ordem do dia. Exemplo: `#001_SP-123-AVU-SST-26.11.27_Escavação`, com os apontamentos `…_Escavação-A01`, `-A02`.
- **LVs seguem a numeração delas** (próxima: #038), sem contar as avulsas. O sufixo -2, -3… da LV também passa a contar só as LVs do dia.
- **Banco:** já atualizado (script `supabase/numeracao_avulsa_v4.sql`, também no fim do `schema.sql`). A OBS avulsa que já existia (#038) virou `#001_SP-123-AVU-SST-26.11.26_Escavação`. O PDF dela, gerado antes, continua com o código antigo impresso.
- **Painel mais legível:** cada bloco (indicadores, gráficos, mapas de calor, recorrência, inspeções e OBS) ganhou um título de seção, borda e sombra mais marcadas, e uma faixa lateral no título de cada quadro.
- **Pergunta da APR atualizada:** “A APR foi realizada antes do início da atividade, contempla os riscos envolvidos na execução dos trabalhos no dia, foi apresentada aos trabalhadores e está devidamente assinada?”. As LVs já registradas guardam o texto antigo; na análise de recorrência, o texto antigo e o novo contam como a mesma pergunta.
- **Revisão das perguntas (modelo LVI-SET-002, 62 itens):**
  - 2.2: exemplos passam a ser operadores de máquinas e equipamentos, motoristas, trabalhadores em altura, eletricistas e sinaleiros.
  - 2.3 (nova): organização das atividades para garantir o posicionamento seguro dos trabalhadores, longe de zonas de risco e da movimentação de máquinas, veículos e cargas. O “Outros?” passou a 2.4.
  - 6.1: instalações elétricas provisórias, incluindo geradores, cabos e extensões, com dispositivos de proteção adequados e DR quando aplicável.
  - 9.3 (nova): kit de emergência ambiental e procedimento de atendimento a vazamentos, com cuidado para o trabalhador não se expor ao produto. O “Outros?” passou a 9.4.
  - 10.3: manobras de ré e carga e descarga de veículos e equipamentos em geral, não só junto à vibroacabadora.
  - 10.7: passa a abranger veículos, máquinas e equipamentos próprios e de terceiros, incluindo a correção das restrições apontadas na liberação.
  - Rascunhos e LVs abertas no modelo anterior são ajustados sozinhos (o “Outros?” vai para 2.4 e 9.4 com a resposta que tinha). Na recorrência, os textos antigos e novos de 2.2, 6.1, 10.3 e 10.7 contam como a mesma pergunta.

## Novidades da v3

- **Respostas já como NA:** a LV abre com todas as perguntas marcadas como NA, e o inspetor muda só o que se aplica. O botão “Marcar restantes como NA” saiu.
- **Nova LV direto:** “Aplicar nova LV” e “Registrar OBS avulsa” abrem direto uma inspeção nova. Uma LV em andamento vai para “Rascunhos salvos”; uma concluída ainda não enviada continua na tela até ser enviada.
- **Resultado da inspeção:** o bloco com C, CI, NC, NA e conformidade fica entre o cabeçalho e as perguntas, na tela e no PDF.
- **Resposta da executora:** ao responder uma OBS, a executora escolhe o motivo:
  - **Solicitação de encerramento:** o inspetor ou o administrador aceita (OBS encerrada) ou rejeita;
  - **Solicitação de prorrogação de prazo:** com o novo prazo proposto; aceita (o prazo muda) ou rejeitada (o prazo continua);
  - **Envio de informação para acompanhamento** e **Outro motivo:** ficam só no histórico.

  Ela pode tirar fotos na hora ou anexar arquivos. A tela mostra o prazo e se o envio está dentro ou fora dele em relação a hoje, e o histórico guarda essa informação.
- **Fluxo das OBS:**
  - **Inspetor e administrador:** podem encerrar uma OBS por conta própria, descrevendo o que verificaram e anexando fotos, ou mandar mensagens à executora.
  - **Histórico:** fica como um chat, com a executora de um lado e a supervisão do outro.
- **Meus rascunhos:**
  - a LV e a OBS avulsa têm “Salvar rascunho”;
  - os rascunhos aparecem na tela inicial, no topo das caixas Inspeções e OBS, só para quem começou o preenchimento e só no aparelho em que ele foi feito;
  - são eliminados automaticamente 3 dias depois da última alteração, com as fotos.
- **Sem assinaturas:** os campos de assinatura saíram do PDF.
- **Observação (OBS):** o termo “desvio” foi trocado por “Observação (OBS)” em todo o site.
- **Uso sem internet:** o arquivo `sw.js` guarda as páginas no aparelho. Depois de abrir o site uma vez com internet, ele abre e funciona sem sinal (com o último usuário que entrou), e as inspeções vão para o banco quando a conexão voltar. Suba o `sw.js` junto com as páginas.

## Análises do Painel

- **OBS por tema, por local e por frente/atividade:** contam todos os OBS do período, inclusive os da versão antiga, que continuam com a situação “Versão antiga”. No gráfico por tema, a cor separa os OBS em aberto dos encerrados/antigos.
- **Mapa de calor das últimas 2 semanas:** horizonte fixo (hoje e os 13 dias anteriores), por tema e por dia, independente do filtro de datas.
- **Mapa de calor de todo o histórico:** por tema e por semana, desde a primeira inspeção.
- **Análise de recorrência:** em todo o histórico, a mesma pergunta da LV com desvio em mais de uma inspeção. Mostra:
  - o percentual de OBS que repetem uma pergunta já apontada antes (em qualquer local e no mesmo local);
  - as perguntas recorrentes que voltaram nas últimas 2 semanas;
  - os OBS em que o inspetor escreveu que eram reincidentes;
  - a lista das 15 perguntas mais recorrentes, com uma faixa de semanas.

Os filtros de projeto, executora, local, inspetor e origem valem para todas as análises.

## Menu Administração (só administradores)

No topo da tela inicial, o botão **⚙ Admin** abre:
- **Simular a visão de outro perfil** (Inspetor, Consulta ou Executora de uma empresa): a tela passa a mostrar o que aquele perfil vê, com uma faixa roxa no topo. É só visual: as ações de gravar ficam desativadas. “Sair da simulação” volta à visão normal.
- **Modo teste** e **Apagar todos os testes** (o modo teste agora é só do administrador).
- **Listas do formulário**: inclua, desative ou apague opções de Frente/Atividade, Ponto de controle/Local (com lote e coordenada) e Encarregado/Responsável. O celular do inspetor recebe a lista nova quando abre a LV com internet e guarda uma cópia para usar sem sinal.
- **Usuários**: abre o cadastro.
- **Sugestões de alteração**: anote o que quer mudar (também pela faixa da simulação, em “Anotar sugestão”). “Copiar as pendentes” copia a lista para colar na conversa com o Claude.

“Trocar minha senha” e “Sair” ficam no botão com o seu nome, no canto superior direito, para todos os perfis.

## Perfil Executora e encerramento das observações

- **Cadastro:** em Usuários, papel **Executora** + nome da empresa, igual ao campo “Executora” das inspeções (ex.: Compec Galasso).
- **O que a executora vê:** só as inspeções e observações da própria empresa (os testes ficam de fora). Ela não aplica LV nem registra OBS avulsa.
- **Pedido de encerramento:** na observação Aberta ou Em atendimento, “Responder e solicitar encerramento”: escreve o que corrigiu, anexa fotos ou PDF (até 8) e envia. A situação passa a **Encerramento solicitado**.
- **Avaliação:** inspetor e administrador veem a faixa “pedidos de encerramento aguardando avaliação” no topo e o indicador no Painel. Em “Avaliar pedido”, escrevem a resposta (obrigatória) e:
  - **Aceitar e encerrar** → **Encerrada**;
  - **Rejeitar** → volta para **Aberta**, e a executora pode responder de novo.
- **Histórico:** todos os pedidos e respostas ficam guardados (tabela `nc_tratativas`), com autor, data e anexos. Aparecem em “Histórico da tratativa” e no CSV de OBS.
- Observações “Versão antiga” não recebem pedido de encerramento; o administrador pode mudar a situação delas para Aberta, se for o caso.

## Onde ficam os dados

- **Table Editor › lvs**: uma linha por inspeção, com o cabeçalho em colunas. A coluna `tipo` diz `LV` ou `IA` (inspeção avulsa), e o campo `respostas` traz as respostas da LV ou os apontamentos do avulso.
- **Table Editor › nao_conformidades**: uma linha por NC/CI da LV ou por apontamento do avulso. A visão `vw_nao_conformidades` junta cada uma com o cabeçalho, e a coluna `tipo_inspecao` diz a origem.
- **Storage › lv-arquivos**: uma pasta por inspeção, com as fotos (JPEG comprimido, cerca de 150 a 300 KB cada) e o PDF.
- O plano Free tem 500 MB de banco e 1 GB de arquivos. O banco ocupa pouco; o limite que pesa é o das fotos (aprox. 3 a 5 mil fotos). O Free também **pausa o projeto após 7 dias sem uso** (reativa com um clique no painel). Para uso contínuo na obra, considere o plano Pro.
- Backup: no Painel, botões **CSV** das caixas. Para baixar as fotos e PDFs, use **Storage › lv-arquivos** (download por pasta).

## Rev. 9 (em teste)
- Prazo das OBS conta a partir da emissão; cabeçalho com Emissão inicial e Revisão do documento (REV. n).
- Rascunhos: sincronização corrigida, faixa de situação e botão Atualizar; envio com novas tentativas.
- Perguntas "Outros" removidas (LVI-SET-003, 50 perguntas); temas todo NA recolhidos no PDF.
- Registro avulso: resultado logo após o cabeçalho, título "Registro avulso · SST", Word.
- Configurações (tema claro/escuro/automático, tamanho do texto) e Cadastros (locais, responsáveis, atividades; inspetor cadastra e edita, só o admin apaga).
- "OBS perto de mim" (500 m); painel com as 5 últimas inspeções enviadas.
- Foto ou documento (PDF) num único botão.
- Eixo da SP-123 (km 2 ao 46, eixo.js): escolha do km no mapa (kmpicker.js), km sugerido pelo GPS e pelo local, campo Sentido (Norte = km crescente, Sul = km decrescente), eixo e locais no Mapa das inspeções.
- Banco: supabase/rev9.sql e rev9b.sql (já aplicados).
- v3c: prazo em dias úteis (somar_dias_uteis no banco), até 3 fotos por OBS numa linha, temas da LVI selecionáveis, responsáveis com função/executora/e-mail (tabela listas_email), "Concluir e baixar PDF/Word".
