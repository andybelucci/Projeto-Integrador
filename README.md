FACULDADE GRAN (https://faculdade.grancursosonline.com.br/ )
Projeto Disciplina Projeto Integrador

### Descrição

API RESTful para gerenciamento de Produtos, Fornecedores e suas associações (relação muitos-para-muitos).

### Tecnologias

- Node.js
- Express
- SQLite3
- Insomnia/Thunder Client para testes

### Como executar

1. `npm install`
2. `npm run dev`
3. Acesse: http://localhost:3000/

### Endpoints (Produtos)

- `POST /api/products`
- `PUT /api/products/:id`

- ### Endpoints (Fornecedores)

- `POST /api/suppliers`
- `PUT /api/suppliers`

Exemplo de payload para produto:

```json
{
  "name": "Notebook",
  "description": "Notebook 16GB RAM, SSD 512GB",
  "price": "R$ 3.999,90",
  "barcode": "7891234567890"
}
```

> Observação: o campo aceito para descrição é `description` (em inglês).
> O campo `price` aceita número ou string em formato brasileiro (`R$ 1.234,56`) e é retornado em formato brasileiro sem símbolo (`1.234,56`).

### Observação (Fornecedores)

> O campo `cnpj` aceita envio com máscara (`12.345.678/0001-90`) ou só números (`12345678000190`).
> Internamente é normalizado para 14 dígitos e retornado no formato padrão com máscara.
