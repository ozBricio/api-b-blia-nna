# Bíblia Apostólica - API (NAA)

API estática em JSON com o texto bíblico (NAA) + notas da Bíblia Apostólica extraídas do APK.

## Base
- Texto bíblico: **NAA (Nova Almeida Atualizada)** - 66 livros, 1.189 capítulos, 31.105 versículos
- Notas/dicionário: conteúdo Apostólica extraído do APK (pacote apostolica.zip)

## Endpoints (arquivos JSON)
- `api-github/status.json`
- `api-github/livros.json`
- `api-github/capitulo/{LIVRO}/{CAP}.json` (texto NAA + notas do capítulo)
- `api-github/texto/{LIVRO}/{CAP}.json` (só texto NAA)
- `api-github/notas/{LIVRO}.json` (todas as notas do livro)
- `api-github/dicionario.json`

## Códigos dos livros
`01O`..`39O` (Antigo Testamento) e `40N`..`66N` (Novo Testamento).
Exemplos: Gênesis=`01O`, Salmos=`19O`, Mateus=`40N`, João=`43N`, Atos=`44N`, Apocalipse=`66N`.

## Exemplos
- João 3: `api-github/capitulo/43N/3.json`
- Salmos 23: `api-github/capitulo/19O/23.json`
- Atos 1: `api-github/capitulo/44N/1.json`
- Apocalipse 1: `api-github/capitulo/66N/1.json`

## Uso (depois de publicar no GitHub)
Com GitHub Pages ou raw:
`https://ozBricio.github.io/api-b-blia-nna/api-github/capitulo/43N/3.json`
ou
`https://raw.githubusercontent.com/ozBricio/api-b-blia-nna/main/api-github/capitulo/43N/3.json`

