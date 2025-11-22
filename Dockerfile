# Imagen base (Node 18 compatible con ESModules)
FROM node:18

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiar dependencias
COPY package*.json ./

# Instalar dependencias
RUN npm install

# Copiar el resto del proyecto
COPY . .

# Exponer el puerto de tu backend
EXPOSE 3001

# Comando de inicio
CMD ["node", "src/server.js"]
