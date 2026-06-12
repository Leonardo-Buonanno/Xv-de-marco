# Nova homepage - União Cultural XV de Março

Este workspace contém uma proposta de atualização visual completa para o site `xvdemarco.com.br`.

## O que foi modernizado

- Homepage responsiva em HTML, CSS e JavaScript sem dependência de tema WordPress antigo.
- Primeira tela com imagem real do clube, navegação fixa e CTAs para boleto e secretaria.
- Conteúdo reorganizado por intenção do usuário: Clube, Estrutura, Associados, Esportes, Eventos e Contato.
- Cards de serviços para 2ª via de boleto, regras de convidados, quiosques e restaurante.
- Resumo das regras principais de convidados com links para páginas internas locais.
- Localização, telefone, WhatsApp e e-mail em destaque.
- Imagens do próprio site baixadas para `assets/images`.
- Telas internas locais para associados, clube/esportes, eventos/notícias e vídeos.
- Vídeos baixados para `assets/videos`, evitando abertura de arquivos no site antigo.
- Sistema local de reserva de quiosques com quiosques 1 a 70, limite de 2 quiosques por sócio, até 5 convidados, horário de chegada e limpeza automática por janela.
- Painel local para publicar comunicados na área de eventos/notícias com título e corpo do texto.
- Animações e efeitos de interação: progresso de scroll, revelação ao rolar, parallax leve no hero, ripple em cliques, hover em cards e feedback visual em formulários/quiosques.
- Imagens tratadas em `assets/images/enhanced` com mais contraste, cor e arquivos menores. O conjunto usado pelo site foi reduzido em cerca de 57% em relação aos originais.

## Pontos técnicos encontrados no site atual

- O site atual roda em WordPress antigo com tema Flash, SiteOrigin e plugins legados.
- A página depende de HTTP; o acesso HTTPS falhou por problema de confiança SSL/TLS.
- A homepage usa carrossel antigo e cards repetindo a mesma imagem.
- Algumas chamadas continuam apontando para conteúdo datado, como campeonato society de 2019.
- Notícias aparecem sem resumo, o que reduz clareza e engajamento.

## Próximos passos recomendados para produção

- Publicar a nova versão em HTTPS com certificado válido.
- Revisar textos institucionais, diretoria, notícias e campeonatos antes de colocar no ar.
- Decidir se o novo site será estático, WordPress renovado ou outro CMS.
- Se continuar no WordPress, atualizar core, tema, plugins e PHP antes da migração.









