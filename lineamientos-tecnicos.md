# Lineamientos Técnicos - Sistema de Gestión de Reservas (SGR)

Este documento detalla los lineamientos técnicos y la arquitectura para el desarrollo de la aplicación interna de gestión de salas, diseñada para el cuerpo de recepcionistas.

## 1. Stack Tecnológico

La solución se basa en un ecosistema robusto de **TypeScript** de extremo a extremo para garantizar coherencia y seguridad de tipos.

* **Frontend:** Angular 21.
    * Uso de componentes independientes (standalone components).
    * Gestión de estado con Servicios y RxJS.
    * Librerías clave: `FullCalendar` (visualización), `Tailwind CSS` (estilos), `Angular Material` o `PrimeNG` (UI).
* **Backend:** NestJS (Node.js).
    * Arquitectura modular.
    * Uso de **TypeORM** o **Prisma** como ORM.
    * Validación de datos con `class-validator` y `class-transformer`.
* **Base de Datos:** PostgreSQL.
    * Ejecución nativa directa en el servidor (bare-metal).
* **Lenguaje:** TypeScript (TS) en ambas capas.

## 2. Arquitectura del Sistema

El sistema sigue una arquitectura cliente-servidor tradicional, optimizada para una red de área local (LAN):

* **Capa de Presentación (Frontend):** SPA (Single Page Application) construida en Angular. Se encarga exclusivamente de la interfaz de usuario, validaciones visuales y consumo de la API.
* **Capa de Lógica de Negocio (Backend):** API RESTful desarrollada en NestJS. Centraliza las reglas de negocio, la validación de disponibilidad de las salas y el registro de auditoría. Es la única capa con acceso a la base de datos.
* **Capa de Persistencia (Base de Datos):** Servidor relacional PostgreSQL corriendo de forma nativa. Garantiza la integridad referencial y maneja las transacciones concurrentes.

## 3. Arquitectura de Datos (Modelos Principales)

Se definen las siguientes entidades clave en la base de datos:

| Entidad | Campos Principales | Descripción |
| :--- | :--- | :--- |
| **Usuario** | `id`, `nombre`, `email`, `password_hash`, `rol` | Recepcionistas y Administradores. |
| **Sala** | `id`, `nombre`, `capacidad`, `descripcion`, `esta_activa` | Definición física de las salas. |
| **Reserva** | `id`, `sala_id`, `usuario_id`, `inicio`, `fin`, `estado` | Control de ocupación (Estados: Programada, En curso, Terminada, Cancelada). |
| **Auditoria** | `id`, `usuario_id`, `accion`, `reserva_id`, `timestamp`, `metadatos` | Registro histórico de cambios y reclamos. |

## 4. Lógica de Negocio y Seguridad Crítica

### A. Validación de Concurrencia (Solapamiento)
El sistema debe impedir reservas dobles. Antes de confirmar una reserva, el backend ejecutará una consulta transaccional para verificar la inexistencia de registros en el mismo intervalo de tiempo:
- `(Nueva_Inicio < Reserva_Existente_Fin) AND (Nueva_Fin > Reserva_Existente_Inicio)`

### B. Registro de Auditoría
Cada vez que una sala sea liberada anticipadamente o reclamada, se generará una entrada inmutable en la tabla de auditoría. Esto permite resolver disputas internas y analizar el uso de las salas.

### C. Seguridad y Acceso
- **Autenticación:** Basada en JSON Web Tokens (JWT) para asegurar todas las transacciones.
- **Autorización:** Guards en NestJS y Route Guards en Angular.
- **Red:** Acceso restringido a la LAN corporativa.

## 5. Infraestructura y Despliegue

La aplicación utiliza un enfoque híbrido de despliegue en un servidor local (Notebook/PC con Ubuntu Server):

### Base de Datos (Nativa)
* **PostgreSQL:** Instalado y configurado directamente sobre el sistema operativo (Ubuntu Server). Esto maximiza el rendimiento de I/O y facilita la administración directa de la base de datos sin capas de abstracción adicionales.

### Orquestación de la Aplicación (Docker Compose)
Los servicios de la aplicación correrán en contenedores, conectándose a la base de datos nativa del host (mediante la IP local o `host.docker.internal`):
1.  **Contenedor API:** Aplicación NestJS (Node 22 LTS).
2.  **Contenedor Web:** Nginx sirviendo el build estático de Angular y actuando como Proxy Inverso para derivar el tráfico hacia la API.

### Requisitos del Servidor (Notebook Recomendada)
- **RAM:** 4GB mínimo (8GB recomendado).
- **OS:** Ubuntu Server 24.04 LTS (sin entorno gráfico).
- **Configuración de Energía:** Desactivar suspensión al cerrar la tapa y activar encendido automático por AC.

---
*Documento generado para el equipo de desarrollo de Recepción.*