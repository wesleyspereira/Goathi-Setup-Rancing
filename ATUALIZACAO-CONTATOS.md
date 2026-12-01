# Pedidos e contatos

Atualize os arquivos do projeto preservando seu .env e as configurações da Vercel. Publique o conteúdo completo de firestore.rules no Firebase antes de testar novos pedidos: telefone agora é obrigatório, e o campo email pode ser vazio. Publique site e painel.

Mudanças: cards compactos, status destacado, filtros mensais agrupados, contatos do cliente e layout adaptável. Todos os modais de compra têm telefone obrigatório com DDD (10 a 15 dígitos, incluindo código de país se informado) e email opcional. Os dados seguem no pedido e na mensagem do WhatsApp. Pedidos antigos não são alterados.

Validação: build do site e painel; teste de telefone vazio/inválido, normalização do número, email vazio/válido/inválido. Não foi realizado teste com seu Firebase de produção nem deploy.
