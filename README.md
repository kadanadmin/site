# Herpia

Portfólio dos dois sistemas: clínica e barbearia.

No ar em http://127.0.0.1:4173/ enquanto o servidor local estiver ligado. A demonstração de cada produto é uma chamada, não um arquivo para baixar.

No Ubuntu, o Docker fica instalado na hospedagem. Este site sobe com Nginx na porta 5001 (`docker compose up -d --build`). A clínica usa a 5000; o sistema seguinte usa a 5002. Nenhum deles escuta a porta 80.
