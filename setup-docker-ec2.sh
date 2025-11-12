#!/bin/bash
# Script para desplegar con Docker en EC2

# 1. Instalar Docker
sudo yum update -y
sudo yum install -y docker
sudo service docker start
sudo usermod -a -G docker ec2-user

# 2. Instalar Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 3. Reiniciar sesión (o logout/login)
echo "⚠️  Cierra sesión y vuelve a conectarte para aplicar permisos de Docker"
echo "Luego ejecuta estos comandos:"
echo ""
echo "cd lab1333"
echo "docker-compose up -d app"
echo ""
echo "La app estará en: http://TU-IP-EC2:80"
