# 🚀 Guía de Despliegue en EC2

## Pasos para desplegar tu aplicación en EC2:

### 1. Conectar a tu EC2
```bash
ssh -i tu-llave.pem ec2-user@tu-ip-publica
```

### 2. Instalar Node.js
```bash
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs git
```

### 3. Clonar o subir tu proyecto
```bash
# Opción A: Desde Git
git clone tu-repositorio
cd tu-proyecto

# Opción B: Subir archivos con SCP desde tu PC
# En tu PC local (PowerShell):
scp -i tu-llave.pem -r C:\Users\Luis\lab1333 ec2-user@tu-ip:/home/ec2-user/
```

### 4. Configurar .env en EC2
```bash
cd lab1333
nano .env
```

Pega esto:
```env
DB_HOST=db13.cmccxrerrjcy.us-east-1.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin
DB_PASS=Tecsup123
DB_NAME=agenda_db
PORT=3000
```

### 5. Instalar dependencias
```bash
npm install
```

### 6. Iniciar la aplicación
```bash
# Temporal (para probar)
npm start

# Permanente (con PM2)
sudo npm install -g pm2
pm2 start index.js --name contactos-app
pm2 startup
pm2 save
```

### 7. Configurar Security Group de EC2
En AWS Console, asegúrate que tu EC2 tenga:
```
Inbound Rules:
✅ SSH | TCP | 22 | 0.0.0.0/0
✅ HTTP | TCP | 80 | 0.0.0.0/0
✅ Custom TCP | TCP | 3000 | 0.0.0.0/0
```

### 8. Acceder a tu aplicación
```
http://TU-IP-PUBLICA-EC2:3000
```

---

## 🔧 Alternativa: Nginx en puerto 80

```bash
sudo yum install -y nginx
sudo nano /etc/nginx/conf.d/contactos.conf
```

Contenido:
```nginx
server {
    listen 80;
    server_name _;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /uploads/ {
        proxy_pass http://localhost:3000/uploads/;
    }
}
```

```bash
sudo systemctl start nginx
sudo systemctl enable nginx
```

Acceso: `http://TU-IP-PUBLICA-EC2`
