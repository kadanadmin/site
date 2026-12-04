FROM nginx:1.28-alpine

COPY nginx/nginx.conf /etc/nginx/conf.d/default.conf
COPY index.html estilos.css site.js /usr/share/nginx/html/
COPY clinica /usr/share/nginx/html/clinica
COPY barbearia /usr/share/nginx/html/barbearia
COPY marca /usr/share/nginx/html/marca

EXPOSE 80
