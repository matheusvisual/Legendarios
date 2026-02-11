# Legendarios

App da conversao: aplicativo web (PWA) para rodar offline em celulares e coletar os dados dos homens que aceitarão Jesus na montanha.

## Campos do formulário

1. Número do TOP
2. Data da conversão
3. Nome completo
4. Número do telefone
5. Data de nascimento
6. Se é casado e nome da esposa
7. Quantidade de filhos
8. Nome e idade de cada filho
9. Cidade e estado

## Fluxo de uso

1. Abra o `index.html` no navegador do celular (ou sirva por um servidor HTTP).
2. Preencha os dados e clique em **Salvar registro** (ou **Salvar localmente**).
3. Cada envio fica guardado no aparelho em uma lista de registros offline.
4. Quando quiser enviar, clique em **Transmitir dados**.
5. O app abrirá o e-mail padrão para `adm@valedoguara.com.br` com todos os registros salvos no corpo da mensagem.

> Observação: para transmitir por e-mail, o aparelho precisa ter cliente de e-mail instalado e conexão no momento do envio.

## Execução local para teste

```bash
python3 -m http.server 8080
```

Depois acesse `http://localhost:8080`.
