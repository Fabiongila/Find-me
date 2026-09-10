# Find-Me — Requisitos do MVP

## 1. Objetivo

Criar uma plataforma mobile que permita **registrar, procurar, divulgar e acompanhar casos de pessoas desaparecidas e pessoas encontradas**, facilitando o contato entre cidadãos e familiares através da própria plataforma.

O sistema terá dois fluxos principais:

```text
DESAPARECIMENTO
Usuário registra pessoa desaparecida
        ↓
Publicação imediata
        ↓
Pesquisa / divulgação / pistas
        ↓
Pessoa localizada
        ↓
Encerramento do caso
```

```text
PESSOA ENCONTRADA
Cidadão encontra alguém
        ↓
Registra a pessoa encontrada
        ↓
Publicação imediata
        ↓
Familiares procuram / identificam
        ↓
Pessoa identificada/reunida
        ↓
Encerramento
```

---

## 2. Utilizadores

No MVP teremos apenas dois níveis principais:

### Usuário

Pode:

* criar conta;
* registrar desaparecimentos;
* registrar pessoas encontradas;
* pesquisar ocorrências;
* enviar pistas;
* conversar através do chat;
* compartilhar ocorrências;
* denunciar ocorrências.

### Administrador

Pode:

* gerir usuários;
* analisar denúncias;
* remover/bloquear conteúdo;
* bloquear usuários abusivos;
* controlar ocorrências;
* consultar informações administrativas;
* realizar ações de segurança e auditoria.

**Não teremos moderadores humanos como etapa normal do processo no MVP.**

---

## 3. Registro de desaparecimento

Qualquer usuário poderá registrar uma pessoa desaparecida.

### Informações obrigatórias

* nome;
* idade;
* fotografia recente;
* data do desaparecimento;
* último local onde foi vista.

### Informações recomendadas

* sexo;
* características físicas;
* roupa utilizada;
* descrição;
* hora aproximada do desaparecimento;
* informações adicionais.

### Localização

Será **obrigatória** e deverá guardar:

* latitude;
* longitude;
* endereço;
* província;
* município;
* bairro.

A localização exata poderá ser armazenada sem necessariamente ser exposta publicamente.

---

## 4. Registro de pessoa encontrada

Quem **encontrou a pessoa** será responsável pelo registro.

### Obrigatório

* fotografia tirada no momento;
* idade aproximada;
* localização onde foi encontrada;
* data/hora.

### Se disponível

* nome;
* sexo;
* características;
* roupa;
* descrição;
* outras informações.

Se o nome não for conhecido:

> **"Pessoa não identificada"**

é válido.

A ocorrência deverá deixar claro que se trata de **uma pessoa encontrada**, não de um desaparecimento confirmado.

---

## 5. Publicação

As ocorrências serão **publicadas imediatamente após validações automáticas básicas**.

Não haverá uma fila esperando um moderador.

```text
Usuário
   ↓
Formulário
   ↓
Validação automática
   ↓
PUBLICADO
```

Isso é importante porque uma plataforma de desaparecidos precisa privilegiar **velocidade**.

---

## 6. Pesquisa

Os usuários poderão procurar ocorrências através de:

* nome;
* idade;
* sexo;
* província;
* município;
* bairro;
* data;
* tipo de ocorrência;
* estado.

Também haverá pesquisa livre.

---

## 7. Pistas e avistamentos

Um usuário poderá informar:

> "Vi esta pessoa."

Isso criará uma **pista/avistamento associada à ocorrência**.

Poderá conter:

* descrição;
* localização;
* data;
* hora;
* fotografia opcional;
* outras informações.

As pistas não substituirão nem alterarão automaticamente a ocorrência original.

---

## 8. Chat

O contato será feito através de **chat interno da plataforma**.

Assim, não precisamos publicar publicamente:

* telefone;
* email;
* endereço;
* outros dados privados.

Fluxo:

```text
Ocorrência
    ↓
"Tenho informações"
    ↓
Chat
    ↓
Responsável
```

Posteriormente poderemos permitir envio de:

* fotografias;
* localização;
* áudio;
* anexos.

---

## 9. Estados das ocorrências

### Desaparecimento

```text
ACTIVE
   ↓
LOCATED
   ↓
CLOSED
```

### Pessoa encontrada

```text
FOUND_ACTIVE
      ↓
IDENTIFIED
      ↓
REUNITED
      ↓
CLOSED
```

Também teremos:

```text
REJECTED
```

para ocorrências consideradas inválidas, fraudulentas, duplicadas ou inadequadas.

---

## 10. Segurança e privacidade

O MVP deverá **minimizar a coleta de dados sensíveis**.

Não precisamos armazenar, por exemplo:

* NIF;
* BI;
* passaporte;
* dados bancários;
* documentos pessoais;
* morada completa;
* informações médicas detalhadas.

A informação pública deverá ser limitada ao necessário para ajudar na localização.

Dados privados ficarão protegidos.

Também teremos:

* autenticação;
* autorização;
* controle de permissões;
* hash de palavras-passe;
* HTTPS;
* rate limiting;
* validação de uploads;
* logs/auditoria;
* mecanismos contra spam e abuso.

---

## 11. Falsas ocorrências e abuso

Não tentaremos impedir todos os falsos registros antes da publicação.

Em vez disso:

```text
Publicação
    ↓
Detecção automática
    +
Denúncias dos usuários
    ↓
Sistema identifica comportamento suspeito
    ↓
Admin intervém quando necessário
```

Também poderemos criar posteriormente um sistema de **reputação/confiança dos usuários**.

---

## 12. Menores de idade

Casos envolvendo menores terão **maior proteção de privacidade**.

Não devemos expor publicamente informações como:

* morada;
* escola;
* telefone;
* dados familiares;
* localização residencial exata.

O objetivo é ajudar a encontrar a criança sem criar um novo risco para ela.

---

## 13. Funcionalidades essenciais do MVP

Em termos práticos, o MVP fica reduzido a:

```text
┌──────────────────────────────────────┐
│             FIND-ME MVP              │
├──────────────────────────────────────┤
│                                      │
│  Cadastro / Login                    │
│                                      │
│  Registrar desaparecimento           │
│                                      │
│  Registrar pessoa encontrada         │
│                                      │
│  Localização obrigatória             │
│                                      │
│  Upload de fotografias               │
│                                      │
│  Pesquisa de ocorrências             │
│                                      │
│  Visualização de ocorrência          │
│                                      │
│  Envio de pistas / avistamentos      │
│                                      │
│  Chat                                 │
│                                      │
│  Compartilhamento                    │
│                                      │
│  Marcar como localizada/encontrada   │
│                                      │
│  Denúncias                            │
│                                      │
│  Administração básica                │
│                                      │
└──────────────────────────────────────┘
```

## O que fica fora do MVP

Para não tornar o primeiro produto excessivamente complexo, deixamos para fases posteriores:

* reconhecimento facial;
* matching automático entre pessoas encontradas e desaparecidas;
* IA avançada;
* integração com autoridades;
* sistema sofisticado de reputação;
* notificações geográficas avançadas;
* análise estatística avançada;
* integração com bases externas.

---

## Em uma frase

> **O Find-Me será uma plataforma de publicação imediata e colaboração cidadã, onde qualquer usuário pode registrar um desaparecimento, quem encontra uma pessoa pode registrá-la, os usuários podem pesquisar, fornecer pistas e comunicar-se por chat, enquanto mecanismos automáticos de segurança e administradores lidam com abusos sem criar uma fila de moderação.**
