# SITAF Blockchain (Hyperledger Fabric)

Este repositorio contiene los *smart contracts* (Chaincode) escritos en TypeScript para gestionar la trazabilidad de los medicamentos (Módulo 2) en el proyecto SITAF.

## Requisitos Previos

Para ejecutar la red blockchain localmente y probar este chaincode, el entorno debe tener instalados los siguientes prerrequisitos de Hyperledger Fabric:

- **Docker** y **Docker Compose**
- **Go** (opcional, pero útil si se quiere compilar componentes adicionales de Fabric)
- **Node.js** (v18+)
- Tener configurado y descargado `fabric-samples` junto con los binarios de Fabric.

## Estructura
- `src/`: Contiene la lógica del contrato inteligente (ej. registro de lotes, dispensación y reporte de defectos).
- `package.json`: Dependencias de Node.js requeridas por el chaincode.

## Despliegue en la Red de Pruebas (Test-Network)

Para que el backend principal (Spring Boot) funcione correctamente, la red debe estar activa **con soporte para CouchDB** (esto permite hacer consultas avanzadas del historial).

1. Abre una terminal.
2. Navega al directorio de pruebas de la red de Fabric (comúnmente `fabric-samples/test-network`).
3. Limpia la red anterior e iníciala con una base de datos CouchDB y un canal:
   ```bash
   ./network.sh down
   ./network.sh up createChannel -c mychannel -s couchdb
   ```
4. Despliega este chaincode en la red:
   ```bash
   ./network.sh deployCC -ccn sitaf_chaincode -ccp <ruta-absoluta-a-este-directorio>/sitaf_chaincode -ccl typescript
   ```

## Integración con Spring Boot
Al iniciar la red mediante los comandos anteriores, Fabric generará certificados `.sk` (llaves privadas) en el directorio `fabric-samples/test-network/organizations/...`. 
**Muy Importante para tu compañero**: Si él o ella detiene (`down`) y levanta la red, los nombres de los archivos `.sk` **cambiarán**. Deben copiar el nuevo nombre del archivo `.sk` del administrador y actualizarlo en el archivo `application.yml` del proyecto `sitaf_backend` (Spring Boot), específicamente en la variable `fabric.client.keyPath`. De lo contrario, el backend fallará al conectarse a la Blockchain.

## Crear el Repositorio de GitHub
Dado que esto aún no es un repositorio de git, debes inicializarlo:
```bash
git init
git add .
git commit -m "Initial commit - SITAF Chaincode"
git branch -M main
git remote add origin <URL_DE_TU_NUEVO_REPOSITORIO>
git push -u origin main
```
